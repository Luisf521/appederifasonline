const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Compra = require('../models/Compra');
const Rifa = require('../models/Rifa');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Validaciones para crear compra
const crearCompraValidations = [
  body('rifaId').isMongoId().withMessage('ID de rifa inválido'),
  body('numeros').isArray({ min: 1 }).withMessage('Debes seleccionar al menos un número'),
  body('metodoPago').isIn(['nequi', 'daviplata', 'tarjeta_debito', 'tarjeta_credito', 'transferencia'])
    .withMessage('Método de pago inválido')
];

// POST /api/compras - Crear nueva compra
router.post('/', auth, crearCompraValidations, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { rifaId, numeros, metodoPago, referenciaPago, datosFacturacion } = req.body;

    // Verificar que la rifa existe y está activa
    const rifa = await Rifa.findById(rifaId).session(session);
    if (!rifa) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Rifa no encontrada' });
    }

    if (rifa.estado !== 'activa') {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Esta rifa no está disponible para compra' });
    }

    // Verificar que los números están disponibles
    const numerosIndisponibles = [];
    for (const num of numeros) {
      const numeroData = rifa.numeros.find(n => n.numero === num);
      if (!numeroData || numeroData.estado === 'vendido') {
        numerosIndisponibles.push(num);
      }
    }

    if (numerosIndisponibles.length > 0) {
      await session.abortTransaction();
      return res.status(400).json({ 
        message: 'Algunos números ya no están disponibles',
        numerosIndisponibles
      });
    }

    // Verificar que no es el creador quien compra
    if (rifa.creador.toString() === req.usuario._id.toString()) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'No puedes comprar números de tu propia rifa' });
    }

    // Calcular total
    const cantidadNumeros = numeros.length;
    const subtotal = cantidadNumeros * rifa.precioNumero;

    // Marcar números como vendidos
    for (const num of numeros) {
      const numeroIndex = rifa.numeros.findIndex(n => n.numero === num);
      if (numeroIndex !== -1) {
        rifa.numeros[numeroIndex].estado = 'vendido';
        rifa.numeros[numeroIndex].comprador = req.usuario._id;
        rifa.numeros[numeroIndex].fechaVenta = new Date();
      }
    }

    // Actualizar estadísticas de la rifa
    rifa.ventasTotales += cantidadNumeros;
    rifa.ingresosTotales += subtotal;

    // Crear la compra
    const compra = new Compra({
      rifa: rifaId,
      comprador: req.usuario._id,
      numeros,
      cantidadNumeros,
      subtotal,
      metodoPago,
      referenciaPago: referenciaPago || '',
      estadoPago: 'aprobado', // Simulado, en producción se verificaría con la pasarela
      precioUnitario: rifa.precioNumero,
      datosFacturacion: {
        nombre: datosFacturacion?.nombre || req.usuario.nombre,
        telefono: datosFacturacion?.telefono || req.usuario.telefono || '',
        direccion: datosFacturacion?.direccion || req.usuario.direccion || ''
      }
    });

    await rifa.save({ session });
    await compra.save({ session });

    await session.commitTransaction();

    // Poblar datos para la respuesta
    await compra.populate('rifa', 'nombre loteria fechaSorteo imagen');
    await compra.populate('comprador', 'nombre email');

    res.status(201).json({
      message: 'Compra realizada exitosamente',
      compra
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Error en compra:', error);
    res.status(500).json({ message: 'Error al procesar compra', error: error.message });
  } finally {
    session.endSession();
  }
});

// GET /api/compras - Listar compras del usuario
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, estado } = req.query;
    
    const query = { comprador: req.usuario._id };
    if (estado) query.estado = estado;

    const total = await Compra.countDocuments(query);
    const compras = await Compra.find(query)
      .populate('rifa', 'nombre imagen loteria fechaSorteo precioNumero estado')
      .sort('-fechaCompra')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      compras,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener compras', error: error.message });
  }
});

// GET /api/compras/:id - Obtener una compra específica
router.get('/:id', auth, async (req, res) => {
  try {
    const compra = await Compra.findById(req.params.id)
      .populate('rifa')
      .populate('comprador', 'nombre email telefono');

    if (!compra) {
      return res.status(404).json({ message: 'Compra no encontrada' });
    }

    // Verificar que el usuario es el comprador o es admin/creador
    if (compra.comprador._id.toString() !== req.usuario._id.toString() && 
        req.usuario.rol !== 'superadmin') {
      // Verificar si es el creador de la rifa
      if (compra.rifa.creador.toString() !== req.usuario._id.toString()) {
        return res.status(403).json({ message: 'No tienes permiso para ver esta compra' });
      }
    }

    res.json({ compra });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener compra', error: error.message });
  }
});

// GET /api/compras/rifa/:rifaId - Obtener compras de una rifa específica
router.get('/rifa/:rifaId', auth, async (req, res) => {
  try {
    const rifa = await Rifa.findById(req.params.rifaId);
    if (!rifa) {
      return res.status(404).json({ message: 'Rifa no encontrada' });
    }

    // Solo el creador o superadmin puede ver todas las compras
    if (rifa.creador.toString() !== req.usuario._id.toString() && req.usuario.rol !== 'superadmin') {
      return res.status(403).json({ message: 'No tienes permiso para ver las compras de esta rifa' });
    }

    const compras = await Compra.find({ rifa: req.params.rifaId })
      .populate('comprador', 'nombre email telefono')
      .sort('-fechaCompra');

    res.json({ compras });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener compras', error: error.message });
  }
});

// GET /api/compras/mis-tiquetes - Obtener tiquetes del usuario
router.get('/usuario/tiquetes', auth, async (req, res) => {
  try {
    const compras = await Compra.find({ 
      comprador: req.usuario._id,
      estadoPago: 'aprobado'
    })
      .populate('rifa', 'nombre imagen loteria fechaSorteo precioNumero estado')
      .sort('-fechaCompra');

    res.json({ compras });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener tiquetes', error: error.message });
  }
});

// POST /api/compras/verificar-pago - Verificar estado de pago
router.post('/verificar-pago', auth, async (req, res) => {
  try {
    const { referencia } = req.body;
    
    // Simulación de verificación de pago
    // En producción, esto se conectaría con la pasarela de pago
    
    res.json({ 
      verificado: true,
      referencia,
      mensaje: 'Pago verificado exitosamente'
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al verificar pago', error: error.message });
  }
});

// GET /api/compras/stats - Estadísticas de compras del usuario
router.get('/stats/mis-estadisticas', auth, async (req, res) => {
  try {
    const compras = await Compra.find({ 
      comprador: req.usuario._id,
      estadoPago: 'aprobado'
    });

    const totalGastado = compras.reduce((sum, c) => sum + c.subtotal, 0);
    const totalNumeros = compras.reduce((sum, c) => sum + c.cantidadNumeros, 0);
    const rifasParticipadas = [...new Set(compras.map(c => c.rifa.toString()))].length;
    const rifasGanadas = compras.filter(c => c.esGanador).length;

    res.json({
      totalGastado,
      totalNumeros,
      rifasParticipadas,
      rifasGanadas,
      totalCompras: compras.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

module.exports = router;
