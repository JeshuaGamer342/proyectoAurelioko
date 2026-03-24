const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET dirección del usuario
router.get('/usuario/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM DIRECCION WHERE id_usuario = ? LIMIT 1', [req.params.id]);
    res.json(rows[0] || null);
  } catch (err) { res.status(500).json({ message: 'Error al obtener dirección' }); }
});

// POST crear dirección
router.post('/', async (req, res) => {
  try {
    const { id_usuario, calle, ciudad, estado, codigo_postal, pais } = req.body;
    const [r] = await db.query(
      'INSERT INTO DIRECCION (id_usuario, calle, ciudad, estado, codigo_postal, pais) VALUES (?,?,?,?,?,?)',
      [id_usuario, calle, ciudad, estado, codigo_postal, pais || 'México']
    );
    const [rows] = await db.query('SELECT * FROM DIRECCION WHERE id_direccion = ?', [r.insertId]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Error al crear dirección' }); }
});

// PUT actualizar dirección
router.put('/:id', async (req, res) => {
  try {
    const { calle, ciudad, estado, codigo_postal, pais } = req.body;
    await db.query(
      'UPDATE DIRECCION SET calle=?, ciudad=?, estado=?, codigo_postal=?, pais=? WHERE id_direccion=?',
      [calle, ciudad, estado, codigo_postal, pais || 'México', req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM DIRECCION WHERE id_direccion = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: 'Error al actualizar dirección' }); }
});

module.exports = router;