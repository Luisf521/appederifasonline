const express = require('express');
const mongoose = require('mongoose');
const Usuario = require('../models/Usuario');
const Rifa = require('../models/Rifa');
const Compra = require('../models/Compra');
const { auth, esSuperadmin } = require('../middleware/auth');

const router = express.Router();

const notificacionSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  tipo: { 
    type: String, 
    enum: ['nueva_rifa', 'compra', 'ganador', 'sorteo', 'recordatorio', 'sistema'],
    required: true 
  },
  titulo: { type: String, required: true },
  mensaje: { type: String, required: true },
  leida: { type: Boolean, default: false },
  datos: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now }
});

const Notificacion = mongoose.models.Notificacion || mongoose.model('Notificacion', notificacionSchema);

const Configuracion = mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  notificaciones: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    nuevosUsuarios: { type: Boolean, default: true },
    nuevasRifas: { type: Boolean, default: true },
    ventas: { type: Boolean, default: true },
    reportes: { type: Boolean, default: false }
  },
  analitica: {
    tracking: { type: Boolean, default: true },
    cookies: { type: Boolean, default: true },
    googleAnalytics: { type: Boolean, default: false },
    tiempoReal: { type: Boolean, default: true }
  },
  smtp: {
    host: { type: String, default: '' },
    port: { type: Number, default: 587 },
    usuario: { type: String, default: '' },
    password: { type: String, default: '' },
    ssl: { type: Boolean, default: true }
  },
  updatedAt: { type: Date, default: Date.now }
});

const ConfiguracionModel = mongoose.models.Configuracion || mongoose.model('Configuracion', Configuracion);

router.get('/mis-notificaciones', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, leida } = req.query;
    
    const query = { usuario: req.usuario._id };
    if (leida !== undefined) query.leida = leida === 'true';

    const total = await Notificacion.countDocuments(query);
    const notificaciones = await Notificacion.find(query)
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const sinLeer = await Notificacion.countDocuments({ usuario: req.usuario._id, leida: false });

    res.json({
      notificaciones,
      sinLeer,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener notificaciones', error: error.message });
  }
});

router.put('/notificaciones/:id/leer', auth, async (req, res) => {
  try {
    const notificacion = await Notificacion.findOneAndUpdate(
      { _id: req.params.id, usuario: req.usuario._id },
      { leida: true },
      { new: true }
    );

    if (!notificacion) {
      return res.status(404).json({ message: 'Notificación no encontrada' });
    }

    res.json({ notificacion });
  } catch (error) {
    res.status(500).json({ message: 'Error al marcar notificación', error: error.message });
  }
});

router.put('/notificaciones/marcar-todas-leidas', auth, async (req, res) => {
  try {
    await Notificacion.updateMany(
      { usuario: req.usuario._id, leida: false },
      { leida: true }
    );

    res.json({ message: 'Todas las notificaciones marcadas como leídas' });
  } catch (error) {
    res.status(500).json({ message: 'Error al marcar notificaciones', error: error.message });
  }
});

router.get('/configuracion', auth, async (req, res) => {
  try {
    let config = await ConfiguracionModel.findOne({ usuario: req.usuario._id });
    
    if (!config) {
      config = new ConfiguracionModel({ usuario: req.usuario._id });
      await config.save();
    }

    res.json({ configuracion: config });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener configuración', error: error.message });
  }
});

router.put('/configuracion', auth, async (req, res) => {
  try {
    const updates = req.body;
    updates.updatedAt = new Date();

    const config = await ConfiguracionModel.findOneAndUpdate(
      { usuario: req.usuario._id },
      updates,
      { new: true, upsert: true }
    );

    res.json({ message: 'Configuración guardada', configuracion: config });
  } catch (error) {
    res.status(500).json({ message: 'Error al guardar configuración', error: error.message });
  }
});

router.post('/test-smtp', auth, async (req, res) => {
  try {
    const { host, port, usuario, password, ssl } = req.body;

    if (!host || !usuario) {
      return res.status(400).json({ success: false, message: 'Host y usuario son requeridos' });
    }

    res.json({ 
      success: true, 
      message: 'Configuración SMTP válida (simulación - en producción verificar conexión real)' 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al probar conexión SMTP' });
  }
});

router.post('/enviar-test-email', auth, async (req, res) => {
  try {
    const { host, port, usuario, password, ssl } = req.body;

    if (!host || !usuario || !password) {
      return res.status(400).json({ success: false, message: 'Todos los campos son requeridos' });
    }

    res.json({ 
      success: true, 
      message: `Email de prueba enviado a ${usuario} (simulación)` 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al enviar email de prueba' });
  }
});

router.post('/crear-notificacion', auth, esSuperadmin, async (req, res) => {
  try {
    const { usuarioId, tipo, titulo, mensaje, datos } = req.body;

    const notificacion = new Notificacion({
      usuario: usuarioId,
      tipo,
      titulo,
      mensaje,
      datos: datos || {}
    });

    await notificacion.save();

    res.status(201).json({ notificacion });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear notificación', error: error.message });
  }
});

module.exports = router;
