// routes/pedidos.js
const express = require('express');
const router  = express.Router();
const db      = require('../db');
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);

/* ─────────────────────────────────────────
   POST /api/pedidos
───────────────────────────────────────── */
router.post('/', async (req, res) => {
  const conn = await db.getConnection();
  try {
    const {
      stripe_payment_intent_id,
      id_usuario,
      id_direccion,
      direccion_nueva,
      items,
      metodo_pago = 'card',
    } = req.body;

    if (!stripe_payment_intent_id || !id_usuario || !items?.length) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    const intent = await stripe.paymentIntents.retrieve(stripe_payment_intent_id);
    if (intent.status !== 'succeeded') {
      return res.status(400).json({ error: `Pago no confirmado. Estado: ${intent.status}` });
    }

    const [existing] = await conn.query(
      'SELECT id_pago FROM PAGO WHERE stripe_payment_intent_id = ?',
      [stripe_payment_intent_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Este pago ya fue registrado' });
    }

    await conn.beginTransaction();

    let finalIdDireccion = id_direccion;

    if (!finalIdDireccion && direccion_nueva) {
      const { calle, ciudad, estado, codigo_postal, pais } = direccion_nueva;
      const [dirResult] = await conn.query(
        'INSERT INTO DIRECCION (id_usuario, calle, ciudad, estado, codigo_postal, pais) VALUES (?,?,?,?,?,?)',
        [id_usuario, calle, ciudad, estado, codigo_postal, pais || 'México']
      );
      finalIdDireccion = dirResult.insertId;
    }

    if (!finalIdDireccion) {
      await conn.rollback();
      return res.status(400).json({ error: 'Se requiere una dirección de envío' });
    }

    const total = items.reduce((sum, i) => sum + i.cantidad * i.precio_unitario, 0);

    const [pedidoResult] = await conn.query(`
      INSERT INTO PEDIDO (id_usuario, id_direccion, estado, total)
      VALUES (?, ?, 'pagado', ?)
    `, [id_usuario, finalIdDireccion, total]);
    const id_pedido = pedidoResult.insertId;

    for (const item of items) {
      const subtotal = item.cantidad * item.precio_unitario;
      await conn.query(`
        INSERT INTO DETALLE_PEDIDO (id_pedido, id_variante, cantidad, precio_unitario, subtotal)
        VALUES (?, ?, ?, ?, ?)
      `, [id_pedido, item.id_variante, item.cantidad, item.precio_unitario, subtotal]);

      await conn.query(`
        UPDATE PRODUCTO_VARIANTE
        SET stock = stock - ?
        WHERE id_variante = ? AND stock >= ?
      `, [item.cantidad, item.id_variante, item.cantidad]);
    }

    await conn.query(`
      INSERT INTO PAGO (id_pedido, stripe_payment_intent_id, stripe_charge_id, metodo_pago, estado_pago, monto)
      VALUES (?, ?, ?, ?, 'pagado', ?)
    `, [id_pedido, stripe_payment_intent_id, intent.latest_charge || null, metodo_pago, total]);

    await conn.query(`
      INSERT INTO ENVIO (id_pedido, tipo_envio, costo_envio, estado_envio)
      VALUES (?, 'estándar', 0.00, 'pendiente')
    `, [id_pedido]);

    await conn.commit();
    res.status(201).json({ mensaje: 'Pedido guardado correctamente', id_pedido });

  } catch (error) {
    await conn.rollback();
    console.error('Error POST /pedidos:', error.message);
    res.status(500).json({ error: 'Error al guardar el pedido' });
  } finally {
    conn.release();
  }
});

/* ─────────────────────────────────────────
   GET /api/pedidos
───────────────────────────────────────── */
router.get('/', async (req, res) => {
  try {
    const { estado, id_usuario } = req.query;
    let sql = `
      SELECT
        p.id_pedido, p.fecha_pedido, p.estado, p.total,
        u.nombre AS cliente, u.email, u.telefono,
        d.calle, d.ciudad, d.estado AS estado_dir, d.codigo_postal, d.pais,
        e.estado_envio, e.numero_guia,
        pg.stripe_payment_intent_id
      FROM PEDIDO p
      INNER JOIN USUARIO u ON p.id_usuario = u.id_usuario
      INNER JOIN DIRECCION d ON p.id_direccion = d.id_direccion
      LEFT JOIN ENVIO e ON p.id_pedido = e.id_pedido
      LEFT JOIN PAGO pg ON p.id_pedido = pg.id_pedido
      WHERE 1=1
    `;
    const params = [];
    if (estado)     { sql += ' AND p.estado = ?';     params.push(estado); }
    if (id_usuario) { sql += ' AND p.id_usuario = ?'; params.push(id_usuario); }
    sql += ' ORDER BY p.fecha_pedido DESC';

    const [pedidos] = await db.query(sql, params);
    for (const pedido of pedidos) {
      const [items] = await db.query(`
        SELECT dp.cantidad, dp.precio_unitario, dp.subtotal,
               pv.talla, pv.color, pr.nombre AS producto
        FROM DETALLE_PEDIDO dp
        INNER JOIN PRODUCTO_VARIANTE pv ON dp.id_variante = pv.id_variante
        INNER JOIN PRODUCTO pr ON pv.id_producto = pr.id_producto
        WHERE dp.id_pedido = ?
      `, [pedido.id_pedido]);
      pedido.items = items;
    }
    res.json(pedidos);
  } catch (error) {
    console.error('Error GET /pedidos:', error.message);
    res.status(500).json({ error: 'Error al obtener pedidos' });
  }
});

/* ─────────────────────────────────────────
   GET /api/pedidos/usuario/:id_usuario
───────────────────────────────────────── */
router.get('/usuario/:id_usuario', async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const [pedidos] = await db.query(`
      SELECT p.id_pedido, p.fecha_pedido, p.estado, p.total,
             e.estado_envio, e.numero_guia, e.fecha_entrega
      FROM PEDIDO p
      LEFT JOIN ENVIO e ON p.id_pedido = e.id_pedido
      WHERE p.id_usuario = ?
      ORDER BY p.fecha_pedido DESC
    `, [id_usuario]);

    for (const pedido of pedidos) {
      const [items] = await db.query(`
        SELECT dp.cantidad, dp.precio_unitario, dp.subtotal,
               pv.talla, pv.color, pr.nombre AS producto
        FROM DETALLE_PEDIDO dp
        INNER JOIN PRODUCTO_VARIANTE pv ON dp.id_variante = pv.id_variante
        INNER JOIN PRODUCTO pr ON pv.id_producto = pr.id_producto
        WHERE dp.id_pedido = ?
      `, [pedido.id_pedido]);
      pedido.items = items;
    }
    res.json(pedidos);
  } catch (error) {
    console.error('Error GET /pedidos/usuario/:id_usuario:', error.message);
    res.status(500).json({ error: 'Error al obtener historial de pedidos' });
  }
});

/* ─────────────────────────────────────────
   GET /api/pedidos/:id
───────────────────────────────────────── */
router.get('/:id', async (req, res) => {
  try {
    const [pedidoRows] = await db.query(`
      SELECT p.*, u.nombre AS cliente, u.email, u.telefono,
             d.calle, d.ciudad, d.estado AS estado_dir, d.codigo_postal, d.pais,
             e.tipo_envio, e.costo_envio, e.numero_guia, e.fecha_entrega, e.estado_envio,
             pg.metodo_pago, pg.estado_pago, pg.stripe_payment_intent_id
      FROM PEDIDO p
      INNER JOIN USUARIO u ON p.id_usuario = u.id_usuario
      INNER JOIN DIRECCION d ON p.id_direccion = d.id_direccion
      LEFT JOIN ENVIO e ON p.id_pedido = e.id_pedido
      LEFT JOIN PAGO pg ON p.id_pedido = pg.id_pedido
      WHERE p.id_pedido = ?
    `, [req.params.id]);

    if (pedidoRows.length === 0) return res.status(404).json({ error: 'Pedido no encontrado' });

    const [items] = await db.query(`
      SELECT dp.id_detalle_pedido, dp.cantidad, dp.precio_unitario, dp.subtotal,
             pv.talla, pv.color, pr.nombre AS producto
      FROM DETALLE_PEDIDO dp
      INNER JOIN PRODUCTO_VARIANTE pv ON dp.id_variante = pv.id_variante
      INNER JOIN PRODUCTO pr ON pv.id_producto = pr.id_producto
      WHERE dp.id_pedido = ?
    `, [req.params.id]);

    res.json({ ...pedidoRows[0], items });
  } catch (error) {
    console.error('Error GET /pedidos/:id:', error.message);
    res.status(500).json({ error: 'Error al obtener el pedido' });
  }
});

/* ─────────────────────────────────────────
   PATCH /api/pedidos/:id/estado
───────────────────────────────────────── */
router.patch('/:id/estado', async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { id } = req.params;
    const { estado, numero_guia } = req.body;

    const estadosValidos = ['pendiente', 'pagado', 'enviado', 'cancelado'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({ error: `Estado inválido. Válidos: ${estadosValidos.join(', ')}` });
    }

    await conn.beginTransaction();
    await conn.query('UPDATE PEDIDO SET estado = ? WHERE id_pedido = ?', [estado, id]);

    if (estado === 'enviado') {
      const q = numero_guia
        ? 'UPDATE ENVIO SET estado_envio = ?, numero_guia = ? WHERE id_pedido = ?'
        : 'UPDATE ENVIO SET estado_envio = ? WHERE id_pedido = ?';
      const p = numero_guia ? ['enviado', numero_guia, id] : ['enviado', id];
      await conn.query(q, p);
    }

    if (estado === 'cancelado') {
      const [items] = await conn.query('SELECT id_variante, cantidad FROM DETALLE_PEDIDO WHERE id_pedido = ?', [id]);
      for (const item of items) {
        await conn.query('UPDATE PRODUCTO_VARIANTE SET stock = stock + ? WHERE id_variante = ?', [item.cantidad, item.id_variante]);
      }
    }

    await conn.commit();
    res.json({ mensaje: 'Estado actualizado correctamente', id_pedido: id, estado });
  } catch (error) {
    await conn.rollback();
    console.error('Error PATCH /pedidos/:id/estado:', error.message);
    res.status(500).json({ error: 'Error al actualizar el estado' });
  } finally {
    conn.release();
  }
});

module.exports = router;