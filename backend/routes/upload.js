const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Ajusta esta ruta a donde está tu src/assets/
    cb(null, path.join(__dirname, '../../frontend/src/assets'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `producto_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    if (allowed.includes(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error('Solo JPG, PNG o WEBP'));
  },
});

router.post('/imagen', upload.single('imagen'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Sin imagen' });
  res.json({ filename: req.file.filename });
});

module.exports = router;