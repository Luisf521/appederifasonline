const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const JWT_SECRET = process.env.JWT_SECRET || 'app2rifas-secret-key-2024';

// Middleware para verificar token JWT
const auth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return res.status(401).json({ message: 'No se proporcionó token de autenticación' });
    }

    const token = authHeader.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Token inválido' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const usuario = await Usuario.findById(decoded.usuarioId);

    if (!usuario) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    if (usuario.estado === 'bloqueado') {
      return res.status(403).json({ message: 'Usuario bloqueado' });
    }

    req.usuario = usuario;
    req.token = token;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Token inválido' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expirado' });
    }
    res.status(500).json({ message: 'Error de autenticación', error: error.message });
  }
};

// Middleware para verificar rol específico
const verificarRol = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({ 
        message: 'No tienes permisos para realizar esta acción',
        rolesRequeridos: roles,
        rolActual: req.usuario.rol
      });
    }
    next();
  };
};

// Middleware para verificar si es superadmin
const esSuperadmin = (req, res, next) => {
  if (req.usuario.rol !== 'superadmin') {
    return res.status(403).json({ message: 'Se requiere permisos de administrador' });
  }
  next();
};

// Middleware para verificar si es creador o superadmin
const esCreadorOAdmin = (req, res, next) => {
  if (req.usuario.rol !== 'creador' && req.usuario.rol !== 'superadmin') {
    return res.status(403).json({ message: 'Se requiere permisos de creador' });
  }
  next();
};

// Generar token JWT
const generarToken = (usuarioId) => {
  return jwt.sign({ usuarioId }, JWT_SECRET, { expiresIn: '7d' });
};

module.exports = {
  auth,
  verificarRol,
  esSuperadmin,
  esCreadorOAdmin,
  generarToken,
  JWT_SECRET
};
