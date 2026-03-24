// routes/productos.js — CRUD completo para admin + GET para tienda
const express = require('express');
const router  = express.Router();
const db      = require('../db');

/* ─────────────────────────────────────────
   GET /api/productos
   Devuelve todos los productos con variantes y categoría
   Query params opcionales:
     - categoria (id_categoria)
     - talla
     - color
     - precioMin
     - precioMax
     - todos (incluye inactivos — para admin)
───────────────────────────────────────── */
router.get('/', async (req, res) => {
  try {
    const { categoria, talla, color, precioMin, precioMax, todos } = req.query;

    let sql = `
    SELECT
      p.id_producto,
      p.id_tipo,
      p.imagen,
      p.nombre,
      p.descripcion,
      p.precio,
      p.activo,
      c.nombre AS categoria,
      c.id_categoria,
      t.nombre AS tipo
    FROM PRODUCTO p
    INNER JOIN CATEGORIA c ON p.id_categoria = c.id_categoria
    LEFT JOIN tipo_producto t ON p.id_tipo = t.id_tipo
    WHERE 1=1
  `;
    const params = [];

    // Panel admin manda ?todos=1 para ver también inactivos
    if (!todos) {
      sql += ' AND p.activo = TRUE';
    }
    if (categoria) {
      sql += ' AND p.id_categoria = ?';
      params.push(categoria);
    }
    if (precioMin) {
      sql += ' AND p.precio >= ?';
      params.push(precioMin);
    }
    if (precioMax) {
      sql += ' AND p.precio <= ?';
      params.push(precioMax);
    }

    sql += ' ORDER BY p.id_producto ASC';

    const [productos] = await db.query(sql, params);

    if (productos.length === 0) return res.json([]);

    // Variantes en una sola query
    const ids = productos.map(p => p.id_producto);
    let varSql = `
      SELECT id_variante, id_producto, talla, color, stock
      FROM PRODUCTO_VARIANTE
      WHERE id_producto IN (${ids.map(() => '?').join(',')})
    `;
    const varParams = [...ids];

    if (talla) { varSql += ' AND talla = ?'; varParams.push(talla); }
    if (color) { varSql += ' AND color = ?'; varParams.push(color); }

    const [variantes] = await db.query(varSql, varParams);

    const variantesPorProducto = {};
    variantes.forEach(v => {
      if (!variantesPorProducto[v.id_producto]) variantesPorProducto[v.id_producto] = [];
      variantesPorProducto[v.id_producto].push({
        id_variante: v.id_variante,
        talla: v.talla,
        color: v.color,
        stock: v.stock,
      });
    });

    let resultado = productos.map(p => ({
      ...p,
      variantes: variantesPorProducto[p.id_producto] || [],
    }));

    if (talla || color) {
      resultado = resultado.filter(p => p.variantes.length > 0);
    }

    res.json(resultado);
  } catch (error) {
    console.error('Error GET /productos:', error.message);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

/* ─────────────────────────────────────────
   GET /api/productos/:id
   Detalle de un producto con variantes
───────────────────────────────────────── */
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        p.id_producto, 
        p.id_tipo, 
        p.imagen,
        p.nombre, 
        p.descripcion, 
        p.precio, 
        p.activo,
        c.nombre AS categoria, 
        c.id_categoria
      FROM PRODUCTO p
      INNER JOIN CATEGORIA c ON p.id_categoria = c.id_categoria
      WHERE p.id_producto = ?
    `, [req.params.id]);

    if (rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });

    const [variantes] = await db.query(
      'SELECT id_variante, talla, color, stock FROM PRODUCTO_VARIANTE WHERE id_producto = ?',
      [req.params.id]
    );

    res.json({ ...rows[0], variantes });
  } catch (error) {
    console.error('Error GET /productos/:id:', error.message);
    res.status(500).json({ error: 'Error al obtener el producto' });
  }
});

/* ─────────────────────────────────────────
   POST /api/productos
   Crea producto + variantes opcionales
───────────────────────────────────────── */
router.post('/', async (req, res) => {
  const conn = await db.getConnection();
  try {
  const { id_categoria, id_tipo, nombre, descripcion, precio, imagen, variantes = [] } = req.body;

    if (!id_categoria || !id_tipo || !nombre || !precio) {
      return res.status(400).json({ error: 'Faltan campos requeridos: id_categoria, id_tipo, nombre, precio' });
    }

    await conn.beginTransaction();

    const [result] = await conn.query(`
      INSERT INTO PRODUCTO (id_categoria, id_tipo, nombre, descripcion, precio, imagen, activo)
      VALUES (?, ?, ?, ?, ?, ?, TRUE)
    `, [id_categoria, id_tipo, nombre.trim(), descripcion?.trim() || null, precio, imagen || null]);

    const id_producto = result.insertId;

    if (variantes.length > 0) {
      const varValues = variantes.map(v => [
        id_producto,
        v.talla?.trim() || null,
        v.color?.trim() || null,
        v.stock || 0
      ]);
      await conn.query(
        'INSERT INTO PRODUCTO_VARIANTE (id_producto, talla, color, stock) VALUES ?',
        [varValues]
      );
    }

    await conn.commit();
    res.status(201).json({ mensaje: 'Producto creado correctamente', id_producto });
  } catch (error) {
    await conn.rollback();
    console.error('Error POST /productos:', error.message);
    res.status(500).json({ error: 'Error al crear el producto' });
  } finally {
    conn.release();
  }
});
/* ─────────────────────────────────────────
   PUT /api/productos/:id
   Edita campos del producto (dinámico)
   Body: { nombre?, descripcion?, precio?, id_categoria?, activo? }
───────────────────────────────────────── */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, id_categoria, id_tipo, activo, imagen } = req.body;


    const campos = [];
    const valores = [];

    if (nombre !== undefined)      { campos.push('nombre = ?');       valores.push(nombre.trim()); }
    if (descripcion !== undefined) { campos.push('descripcion = ?');  valores.push(descripcion?.trim() || null); }
    if (precio !== undefined)      { campos.push('precio = ?');       valores.push(precio); }
    if (id_categoria !== undefined){ campos.push('id_categoria = ?'); valores.push(id_categoria); }
    if (id_tipo !== undefined)     { campos.push('id_tipo = ?');      valores.push(id_tipo); }
    if (activo !== undefined)      { campos.push('activo = ?');       valores.push(activo); }
    if (imagen !== undefined) { campos.push('imagen = ?'); valores.push(imagen); }

    if (campos.length === 0) {
      return res.status(400).json({ error: 'No se enviaron campos para actualizar' });
    }

    valores.push(id);
    await db.query(`UPDATE PRODUCTO SET ${campos.join(', ')} WHERE id_producto = ?`, valores);

    res.json({ mensaje: 'Producto actualizado correctamente' });
  } catch (error) {
    console.error('Error PUT /productos/:id:', error.message);
    res.status(500).json({ error: 'Error al actualizar el producto' });
  }
});

/* ─────────────────────────────────────────
   DELETE /api/productos/:id
   Soft delete: marca como inactivo
───────────────────────────────────────── */
router.delete('/:id', async (req, res) => {
  try {
    await db.query('UPDATE PRODUCTO SET activo = FALSE WHERE id_producto = ?', [req.params.id]);
    res.json({ mensaje: 'Producto desactivado correctamente' });
  } catch (error) {
    console.error('Error DELETE /productos/:id:', error.message);
    res.status(500).json({ error: 'Error al desactivar el producto' });
  }
});

/* ─────────────────────────────────────────
   VARIANTES - CRUD + Ajuste de stock
───────────────────────────────────────── */

// POST /api/productos/:id/variantes
router.post('/:id/variantes', async (req, res) => {
  try {
    const { talla, color, stock = 0 } = req.body;
    const { id } = req.params;

    const [result] = await db.query(`
      INSERT INTO PRODUCTO_VARIANTE (id_producto, talla, color, stock)
      VALUES (?, ?, ?, ?)
    `, [id, talla?.trim() || null, color?.trim() || null, stock]);

    res.status(201).json({ mensaje: 'Variante agregada', id_variante: result.insertId });
  } catch (error) {
    console.error('Error POST /productos/:id/variantes:', error.message);
    res.status(500).json({ error: 'Error al agregar variante' });
  }
});

// PUT /api/productos/variantes/:id_variante
router.put('/variantes/:id_variante', async (req, res) => {
  try {
    const { id_variante } = req.params;
    const { talla, color, stock } = req.body;

    const campos = [];
    const valores = [];

    if (talla !== undefined) { campos.push('talla = ?'); valores.push(talla?.trim()); }
    if (color !== undefined) { campos.push('color = ?'); valores.push(color?.trim()); }
    if (stock !== undefined) { campos.push('stock = ?'); valores.push(stock); }

    if (campos.length === 0) {
      return res.status(400).json({ error: 'No se enviaron campos para actualizar' });
    }

    valores.push(id_variante);
    await db.query(`UPDATE PRODUCTO_VARIANTE SET ${campos.join(', ')} WHERE id_variante = ?`, valores);

    res.json({ mensaje: 'Variante actualizada correctamente' });
  } catch (error) {
    console.error('Error PUT /productos/variantes/:id_variante:', error.message);
    res.status(500).json({ error: 'Error al actualizar variante' });
  }
});

// DELETE /api/productos/variantes/:id_variante
router.delete('/variantes/:id_variante', async (req, res) => {
  try {
    await db.query('DELETE FROM PRODUCTO_VARIANTE WHERE id_variante = ?', [req.params.id_variante]);
    res.json({ mensaje: 'Variante eliminada correctamente' });
  } catch (error) {
    console.error('Error DELETE /productos/variantes/:id_variante:', error.message);
    res.status(500).json({ error: 'Error al eliminar variante' });
  }
});

// PATCH /api/productos/variantes/:id_variante/stock
router.patch('/variantes/:id_variante/stock', async (req, res) => {
  try {
    const { id_variante } = req.params;
    const { stock, ajuste } = req.body;

    if (stock === undefined && ajuste === undefined) {
      return res.status(400).json({ error: 'Debes enviar stock (absoluto) o ajuste (relativo)' });
    }

    let query, params;

    if (stock !== undefined) {
      if (stock < 0) return res.status(400).json({ error: 'El stock no puede ser negativo' });
      query = 'UPDATE PRODUCTO_VARIANTE SET stock = ? WHERE id_variante = ?';
      params = [stock, id_variante];
    } else {
      query = 'UPDATE PRODUCTO_VARIANTE SET stock = GREATEST(0, stock + ?) WHERE id_variante = ?';
      params = [ajuste, id_variante];
    }

    await db.query(query, params);

    const [rows] = await db.query(
      'SELECT stock FROM PRODUCTO_VARIANTE WHERE id_variante = ?',
      [id_variante]
    );

    res.json({ mensaje: 'Stock actualizado', stock: rows[0]?.stock });
  } catch (error) {
    console.error('Error PATCH /variantes/:id_variante/stock:', error.message);
    res.status(500).json({ error: 'Error al actualizar stock' });
  }
});

/* ─────────────────────────────────────────
   GET /api/productos/categorias/todas
   Lista todas las categorías
───────────────────────────────────────── */
router.get('/categorias/todas', async (req, res) => {
  try {
    const [categorias] = await db.query('SELECT id_categoria, nombre FROM CATEGORIA ORDER BY nombre');
    res.json(categorias);
  } catch (error) {
    console.error('Error GET /categorias/todas:', error.message);
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
});


// GET /api/productos/tipos/todos
router.get('/tipos/todos', async (req, res) => {
  try {
    const [tipos] = await db.query('SELECT id_tipo, nombre FROM tipo_producto ORDER BY nombre');
    res.json(tipos);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener tipos' });
  }
});

module.exports = router;