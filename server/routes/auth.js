const express = require('express');
const { body, validationResult } = require('express-validator');
const Usuario = require('../models/Usuario');
const { generarToken, auth } = require('../middleware/auth');

const router = express.Router();

// Validaciones
const registroValidations = [
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido'),
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('rol').optional().isIn(['comprador', 'creador']).withMessage('Rol inválido')
];

const loginValidations = [
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').notEmpty().withMessage('La contraseña es requerida')
];

// POST /api/auth/registro - Registrar usuario
router.post('/registro', registroValidations, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { nombre, email, password, telefono, rol } = req.body;

    // Verificar si el usuario ya existe
    const usuarioExistente = await Usuario.findOne({ email });
    if (usuarioExistente) {
      return res.status(400).json({ message: 'El email ya está registrado' });
    }

    // Crear nuevo usuario
    const usuario = new Usuario({
      nombre,
      email,
      password,
      telefono: telefono || '',
      rol: rol || 'comprador'
    });

    await usuario.save();

    // Generar token
    const token = generarToken(usuario._id);

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      usuario: usuario.toJSON(),
      token
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ message: 'Error al registrar usuario', error: error.message });
  }
});

// POST /api/auth/login - Iniciar sesión
router.post('/login', loginValidations, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Buscar usuario
    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    // Verificar estado
    if (usuario.estado === 'bloqueado') {
      return res.status(403).json({ message: 'Usuario bloqueado. Contacte al administrador.' });
    }

    // Verificar contraseña
    const esValido = await usuario.compararPassword(password);
    if (!esValido) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    // Actualizar último acceso
    usuario.ultimoAcceso = new Date();
    await usuario.save();

    // Generar token
    const token = generarToken(usuario._id);

    res.json({
      message: 'Login exitoso',
      usuario: usuario.toJSON(),
      token
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error al iniciar sesión', error: error.message });
  }
});

// POST /api/auth/recuperar-password - Solicitar recuperación
router.post('/recuperar-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email es requerido' });
    }

    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      return res.json({ message: 'Si el email existe, recibirás un enlace de recuperación' });
    }

    const crypto = require('crypto');
    const token = crypto.randomBytes(32).toString('hex');
    const expiracion = new Date(Date.now() + 3600000);

    usuario.resetToken = token;
    usuario.resetTokenExpiracion = expiracion;
    await usuario.save();

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

    console.log(`🔑 Token de recuperación para ${email}: ${token}`);
    console.log(`📧 Enlace de recuperación: ${resetUrl}`);

    res.json({ 
      message: 'Enlace de recuperación generado',
      debugUrl: resetUrl,
      simulated: true
    });
  } catch (error) {
    console.error('Error en recuperación:', error);
    res.status(500).json({ message: 'Error al procesar solicitud', error: error.message });
  }
});

// POST /api/auth/reset-password - Restablecer contraseña con token
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: 'Token y nueva contraseña son requeridos' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const usuario = await Usuario.findOne({
      resetToken: token,
      resetTokenExpiracion: { $gt: new Date() }
    });

    if (!usuario) {
      return res.status(400).json({ message: 'Token inválido o expirado' });
    }

    usuario.password = password;
    usuario.resetToken = undefined;
    usuario.resetTokenExpiracion = undefined;
    await usuario.save();

    res.json({ message: 'Contraseña restablecida exitosamente' });
  } catch (error) {
    console.error('Error en reset:', error);
    res.status(500).json({ message: 'Error al restablecer contraseña', error: error.message });
  }
});

// GET /api/auth/verificar-token - Verificar token de recuperación
router.get('/verificar-token/:token', async (req, res) => {
  try {
    const usuario = await Usuario.findOne({
      resetToken: req.params.token,
      resetTokenExpiracion: { $gt: new Date() }
    });

    if (!usuario) {
      return res.status(400).json({ valid: false, message: 'Token inválido o expirado' });
    }

    res.json({ valid: true, message: 'Token válido' });
  } catch (error) {
    res.status(500).json({ message: 'Error verificando token' });
  }
});

// GET /api/auth/perfil - Obtener perfil del usuario autenticado
router.get('/perfil', auth, async (req, res) => {
  try {
    res.json({ usuario: req.usuario.toJSON() });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener perfil', error: error.message });
  }
});

// PUT /api/auth/perfil - Actualizar perfil
router.put('/perfil', auth, async (req, res) => {
  try {
    const { nombre, telefono, direccion, fotoPerfil, imagenPortada } = req.body;

    const usuario = req.usuario;
    
    if (nombre) usuario.nombre = nombre;
    if (telefono !== undefined) usuario.telefono = telefono;
    if (direccion !== undefined) usuario.direccion = direccion;
    if (fotoPerfil !== undefined) usuario.fotoPerfil = fotoPerfil;
    if (imagenPortada !== undefined) usuario.imagenPortada = imagenPortada;

    await usuario.save();

    res.json({
      message: 'Perfil actualizado exitosamente',
      usuario: usuario.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar perfil', error: error.message });
  }
});

// POST /api/auth/cambiar-password - Cambiar contraseña
router.post('/cambiar-password', auth, async (req, res) => {
  try {
    const { passwordActual, passwordNuevo } = req.body;

    if (!passwordActual || !passwordNuevo) {
      return res.status(400).json({ message: 'Contraseñas requeridas' });
    }

    if (passwordNuevo.length < 6) {
      return res.status(400).json({ message: 'La nueva contraseña debe tener al menos 6 caracteres' });
    }

    const esValido = await req.usuario.compararPassword(passwordActual);
    if (!esValido) {
      return res.status(401).json({ message: 'Contraseña actual incorrecta' });
    }

    req.usuario.password = passwordNuevo;
    await req.usuario.save();

    res.json({ message: 'Contraseña cambiada exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al cambiar contraseña', error: error.message });
  }
});

module.exports = router;
