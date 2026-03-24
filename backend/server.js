const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs'); 
const nodemailer = require('nodemailer');
const cors = require('cors');
const jwt = require('jsonwebtoken'); 
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Importa los routers (asegúrate de que las rutas sean correctas)
const pedidosRouter   = require('./routes/pedidos');
const productosRouter = require('./routes/productos');
const pagosRouter = require('./routes/pagos');




// Monta las rutas
app.use('/api/pedidos',   pedidosRouter);
app.use('/api/productos', productosRouter);
app.use('/api/pagos', pagosRouter);
app.use('/api/direcciones', require('./routes/direcciones'));
app.use('/api/upload', require('./routes/upload'));

// --- 1. CONEXIÓN A LA BASE DE DATOS ---
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

// --- 2. CONFIGURACIÓN DE CORREO (NODEMAILER) ---
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { 
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_PASS 
    }
});

// --- 3. RUTAS DE AUTENTICACIÓN ---

// REGISTRO DE USUARIO
app.post('/api/register', async (req, res) => {
    const { nombre, email, telefono, contrasena } = req.body;
    
    if (contrasena.length < 8) {
        return res.status(400).json({ message: "La contraseña debe tener al menos 8 caracteres" });
    }

    try {
        const hashedPassword = await bcrypt.hash(contrasena, 10);
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiration = new Date(Date.now() + 15 * 60000);
        
        const sql = `INSERT INTO USUARIO (nombre, email, telefono, contrasena, otp_ultimo_codigo, otp_expiracion) VALUES (?, ?, ?, ?, ?, ?)`;
        
        db.query(sql, [nombre, email.trim(), telefono, hashedPassword, otpCode, otpExpiration], (err) => {
            if (err) return res.status(500).json({ message: "Error: El correo ya existe o fallo en BD" });
            
            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: email.trim(),
                subject: 'Activa tu cuenta - YÁAX',
                html: `<div style="text-align:center; font-family: sans-serif;">
                        <h2>Código de activación:</h2>
                        <h1 style="letter-spacing: 5px; color: #1e3a8a;">${otpCode}</h1>
                       </div>`
            });
            res.status(201).json({ message: "Usuario creado", email: email.trim() });
        });
    } catch (e) { res.status(500).json({ message: "Error interno" }); }
});

// VERIFICAR OTP DE REGISTRO
app.post('/api/verify-otp', (req, res) => {
    const { email, otp } = req.body;
    const sql = "SELECT otp_ultimo_codigo, otp_expiracion FROM USUARIO WHERE email = ?";
    
    db.query(sql, [email.trim()], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ message: "Usuario no encontrado" });
        
        const user = results[0];
        const esValido = user.otp_ultimo_codigo === otp && new Date(user.otp_expiracion) > new Date();

        if (esValido) {
            db.query("UPDATE USUARIO SET otp_habilitado = 1, otp_ultimo_codigo = NULL WHERE email = ?", [email.trim()], (upErr) => {
                if (upErr) return res.status(500).json({ message: "Error al activar cuenta" });
                res.json({ message: "Cuenta activada correctamente" });
            });
        } else { res.status(400).json({ message: "Código inválido o expirado" }); }
    });
});

// LOGIN
app.post('/api/login', (req, res) => {
    const { email, contrasena } = req.body;
    const sql = "SELECT * FROM USUARIO WHERE email = ?";
    
    db.query(sql, [email.trim()], async (err, results) => {
        if (err || results.length === 0) return res.status(401).json({ message: "Usuario no registrado" });
        
        const user = results[0];
        const match = await bcrypt.compare(contrasena, user.contrasena);
        
        if (!match) return res.status(401).json({ message: "Contraseña incorrecta" });
        if (!user.otp_habilitado) return res.status(403).json({ message: "Cuenta no verificada", email: user.email });
        
        const token = jwt.sign({ id: user.id_usuario }, process.env.JWT_SECRET || 'secret', { expiresIn: '24h' });
        
        res.json({ 
            token, 
            user: { id_usuario: user.id_usuario, nombre: user.nombre, email: user.email, rol: user.rol } 
        });
    });
});

// --- 4. RUTAS DE RECUPERACIÓN DE CONTRASEÑA ---

// PASO 1: Solicitar Código de Recuperación
app.post('/api/forgot-password', (req, res) => {
    const email = req.body.email ? req.body.email.trim() : "";
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const exp = new Date(Date.now() + 15 * 60000);

    const sql = "UPDATE USUARIO SET otp_ultimo_codigo = ?, otp_expiracion = ? WHERE email = ?";
    
    db.query(sql, [otp, exp, email], (err, result) => {
        if (err || result.affectedRows === 0) return res.status(404).json({ message: "Email no encontrado" });

        transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Restablecer Contraseña - YÁAX',
            html: `<div style="text-align:center; font-family: Arial;">
                    <h2>Código de recuperación:</h2>
                    <h1 style="letter-spacing: 10px; color: #1e3a8a; background: #f4f7ff; padding: 15px;">${otp}</h1>
                    <p>Este código expira en 15 minutos.</p>
                   </div>`
        }, (mErr) => {
            if (mErr) return res.status(500).json({ message: "Error al enviar email" });
            res.json({ message: "Código enviado" });
        });
    });
});

// PASO 2: Validar OTP antes de permitir el cambio (Sincronizado con tus 6 cuadritos)
app.post('/api/validate-otp-reset', (req, res) => {
    const { email, codigo } = req.body;
    const sql = "SELECT otp_ultimo_codigo, otp_expiracion FROM USUARIO WHERE email = ?";
    
    db.query(sql, [email.trim()], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ message: "Usuario no encontrado" });
        
        const user = results[0];
        const esValido = user.otp_ultimo_codigo === codigo && new Date(user.otp_expiracion) > new Date();

        if (esValido) {
            res.json({ message: "Código correcto" });
        } else {
            res.status(400).json({ message: "Código incorrecto o expirado" });
        }
    });
});

// PASO 3: Reset Final de Contraseña
app.post('/api/reset-password', async (req, res) => {
    const { email, nuevaContrasena, codigo } = req.body;

    if (nuevaContrasena.length < 8) {
        return res.status(400).json({ message: "La contraseña debe tener al menos 8 caracteres" });
    }

    const sql = "SELECT otp_ultimo_codigo, otp_expiracion FROM USUARIO WHERE email = ?";
    
    db.query(sql, [email.trim()], async (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ message: "Usuario no encontrado" });
        
        const user = results[0];
        const esValido = user.otp_ultimo_codigo === codigo && new Date(user.otp_expiracion) > new Date();

        if (esValido) {
            const hash = await bcrypt.hash(nuevaContrasena, 10);
            db.query("UPDATE USUARIO SET contrasena = ?, otp_ultimo_codigo = NULL WHERE email = ?", [hash, email.trim()], (upErr) => {
                if (upErr) return res.status(500).json({ message: "Error al actualizar clave" });
                res.json({ message: "Contraseña actualizada con éxito" });
            });
        } else { 
            res.status(400).json({ message: "El código es inválido para esta operación" }); 
        }
    });
});




// --- LANZAMIENTO ---
const PORT = 4000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});