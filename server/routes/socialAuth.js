const express = require('express');
const crypto = require('crypto');
const Usuario = require('../models/Usuario');
const { generarToken } = require('../middleware/auth');

const router = express.Router();

router.post('/google', async (req, res) => {
  try {
    const { idToken, nombre, email, fotoPerfil } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email es requerido' });
    }

    let usuario = await Usuario.findOne({ email });

    if (!usuario) {
      usuario = new Usuario({
        nombre: nombre || email.split('@')[0],
        email,
        password: crypto.randomBytes(32).toString('hex'),
        fotoPerfil: fotoPerfil || '',
        rol: 'comprador',
        estado: 'activo',
        fechaRegistro: new Date()
      });
      await usuario.save();
    }

    if (usuario.estado === 'bloqueado') {
      return res.status(403).json({ message: 'Usuario bloqueado. Contacte al administrador.' });
    }

    usuario.ultimoAcceso = new Date();
    await usuario.save();

    const token = generarToken(usuario._id);

    res.json({
      message: 'Login con Google exitoso',
      usuario: usuario.toJSON(),
      token
    });
  } catch (error) {
    console.error('Error en login con Google:', error);
    res.status(500).json({ message: 'Error en autenticación con Google', error: error.message });
  }
});

router.post('/facebook', async (req, res) => {
  try {
    const { accessToken, id, nombre, email, fotoPerfil } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email es requerido' });
    }

    let usuario = await Usuario.findOne({ email });

    if (!usuario) {
      usuario = new Usuario({
        nombre: nombre || `Usuario_${id}`,
        email,
        password: crypto.randomBytes(32).toString('hex'),
        fotoPerfil: fotoPerfil || '',
        rol: 'comprador',
        estado: 'activo',
        fechaRegistro: new Date()
      });
      await usuario.save();
    }

    if (usuario.estado === 'bloqueado') {
      return res.status(403).json({ message: 'Usuario bloqueado. Contacte al administrador.' });
    }

    usuario.ultimoAcceso = new Date();
    await usuario.save();

    const token = generarToken(usuario._id);

    res.json({
      message: 'Login con Facebook exitoso',
      usuario: usuario.toJSON(),
      token
    });
  } catch (error) {
    console.error('Error en login con Facebook:', error);
    res.status(500).json({ message: 'Error en autenticación con Facebook', error: error.message });
  }
});

router.post('/validar-token', async (req, res) => {
  try {
    const { provider, accessToken } = req.body;

    if (!provider || !accessToken) {
      return res.status(400).json({ valid: false, message: 'Token requerido' });
    }

    res.json({ valid: true, message: 'Token válido (simulación)' });
  } catch (error) {
    res.status(500).json({ valid: false, message: 'Error validando token' });
  }
});

module.exports = router;
