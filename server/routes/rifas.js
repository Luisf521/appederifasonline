const express = require('express');
const { body, validationResult } = require('express-validator');
const Rifa = require('../models/Rifa');
const { auth, esSuperadmin, esCreadorOAdmin } = require('../middleware/auth');

const router = express.Router();

// Validaciones para crear rifa
const crearRifaValidations = [
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido'),
  body('precioNumero').isNumeric().withMessage('El precio debe ser un número'),
  body('numeroFinal').isNumeric().withMessage('El número final es requerido'),
  body('fechaSorteo').isISO8601().withMessage('Fecha de sorteo inválida'),
  body('loteria').trim().notEmpty().withMessage('La lotería es requerida')
];

// GET /api/rifas - Listar rifas públicas
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      estado, 
      busqueda, 
      ordenar = '-fechaCreacion',
      creador
    } = req.query;

    const query = {};
    
    // Solo mostrar rifas aprobadas para usuarios no autenticados
    if (estado) {
      query.estado = estado;
    } else {
      query.estado = 'activa';
    }
    
    if (creador) query.creador = creador;

    let rifas;
    let total;

    // Búsqueda por nombre, lotería o creador
    if (busqueda) {
      // Buscar usuarios que coincidan con el nombre del creador
      const Usuario = require('../models/Usuario');
      const creadoresCoincidentes = await Usuario.find({
        nombre: { $regex: busqueda, $options: 'i' }
      }).select('_id');

      const creadorIds = creadoresCoincidentes.map(c => c._id);

      query.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { loteria: { $regex: busqueda, $options: 'i' } },
        { creador: { $in: creadorIds } }
      ];

      total = await Rifa.countDocuments(query);
      rifas = await Rifa.find(query)
        .populate('creador', 'nombre fotoPerfil')
        .select('-numeros')
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .sort(ordenar);
    } else {
      total = await Rifa.countDocuments(query);
      rifas = await Rifa.find(query)
        .populate('creador', 'nombre fotoPerfil')
        .select('-numeros')
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .sort(ordenar);
    }

    // Convertir a objetos y agregar campos virtuales
    rifas = rifas.map(r => {
      const obj = r.toObject();
      obj.numerosDisponibles = r.numerosDisponibles;
      return obj;
    });

    res.json({
      rifas,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener rifas', error: error.message });
  }
});

// GET /api/rifas/destacadas - Rifas destacadas
router.get('/destacadas', async (req, res) => {
  try {
    const { busqueda } = req.query;
    const query = { estado: 'activa', destacada: true };
    
    if (busqueda) {
      query.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { loteria: { $regex: busqueda, $options: 'i' } }
      ];
    }
    
    let rifas = await Rifa.find(query)
      .populate('creador', 'nombre fotoPerfil')
      .select('-numeros')
      .sort('-fechaCreacion')
      .limit(8);

    rifas = rifas.map(r => {
      const obj = r.toObject();
      obj.numerosDisponibles = r.numerosDisponibles;
      return obj;
    });

    res.json({ rifas });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener rifas destacadas', error: error.message });
  }
});

// GET /api/rifas/mas-vendidas - Rifas más vendidas
router.get('/mas-vendidas', async (req, res) => {
  try {
    const { busqueda } = req.query;
    const query = { estado: 'activa' };
    
    if (busqueda) {
      query.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { loteria: { $regex: busqueda, $options: 'i' } }
      ];
    }
    
    let rifas = await Rifa.find(query)
      .populate('creador', 'nombre fotoPerfil')
      .select('-numeros')
      .sort('-ventasTotales')
      .limit(8);

    rifas = rifas.map(r => {
      const obj = r.toObject();
      obj.numerosDisponibles = r.numerosDisponibles;
      return obj;
    });

    res.json({ rifas });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener rifas populares', error: error.message });
  }
});

// GET /api/rifas/proximas - Rifas próximas a sortear
router.get('/proximas', async (req, res) => {
  try {
    const { busqueda } = req.query;
    const ahora = new Date();
    const proximasSemana = new Date(ahora.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    const query = { 
      estado: 'activa',
      fechaSorteo: { $gte: ahora, $lte: proximasSemana }
    };
    
    if (busqueda) {
      query.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { loteria: { $regex: busqueda, $options: 'i' } }
      ];
    }
    
    let rifas = await Rifa.find(query)
      .populate('creador', 'nombre fotoPerfil')
      .select('-numeros')
      .sort('fechaSorteo')
      .limit(8);

    rifas = rifas.map(r => {
      const obj = r.toObject();
      obj.numerosDisponibles = r.numerosDisponibles;
      return obj;
    });

    res.json({ rifas });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener rifas próximas', error: error.message });
  }
});

// GET /api/rifas/recientes - Rifas recientes
router.get('/recientes', async (req, res) => {
  try {
    const { busqueda } = req.query;
    const query = { estado: 'activa' };
    
    if (busqueda) {
      query.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { loteria: { $regex: busqueda, $options: 'i' } }
      ];
    }
    
    let rifas = await Rifa.find(query)
      .populate('creador', 'nombre fotoPerfil')
      .select('-numeros')
      .sort('-fechaCreacion')
      .limit(8);

    rifas = rifas.map(r => {
      const obj = r.toObject();
      obj.numerosDisponibles = r.numerosDisponibles;
      return obj;
    });

    res.json({ rifas });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener rifas recientes', error: error.message });
  }
});

// GET /api/rifas/:id - Obtener una rifa específica
router.get('/:id', async (req, res) => {
  try {
    const rifa = await Rifa.findById(req.params.id)
      .populate('creador', 'nombre fotoPerfil telefono');

    if (!rifa) {
      return res.status(404).json({ message: 'Rifa no encontrada' });
    }

    // No mostrar números disponibles a usuarios no autenticados
    if (!req.header('Authorization')) {
      const rifaPublica = rifa.toObject();
      rifaPublica.numeros = rifaPublica.numeros.map(n => ({
        numero: n.numero,
        estado: n.estado
      }));
      return res.json({ rifa: rifaPublica });
    }

    res.json({ rifa });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener rifa', error: error.message });
  }
});

// POST /api/rifas - Crear nueva rifa
router.post('/', auth, esCreadorOAdmin, crearRifaValidations, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { 
      nombre, 
      descripcion, 
      imagen, 
      precioNumero, 
      numeroInicial, 
      numeroFinal, 
      fechaSorteo, 
      loteria,
      estado 
    } = req.body;

    // Generar array de números
    const numeros = [];
    const inicio = numeroInicial || 0;
    for (let i = inicio; i <= numeroFinal; i++) {
      numeros.push({
        numero: i,
        estado: 'disponible',
        comprador: null,
        fechaVenta: null
      });
    }

    const rifa = new Rifa({
      nombre,
      descripcion: descripcion || '',
      imagen: imagen || '',
      precioNumero,
      numeroInicial: inicio,
      numeroFinal,
      numeros,
      fechaSorteo,
      loteria,
      creador: req.usuario._id,
      estado: estado || (req.usuario.rol === 'superadmin' ? 'activa' : 'pendiente')
    });

    await rifa.save();

    res.status(201).json({
      message: 'Rifa creada exitosamente',
      rifa
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear rifa', error: error.message });
  }
});

// PUT /api/rifas/:id - Actualizar rifa
router.put('/:id', auth, esCreadorOAdmin, async (req, res) => {
  try {
    const rifa = await Rifa.findById(req.params.id);
    
    if (!rifa) {
      return res.status(404).json({ message: 'Rifa no encontrada' });
    }

    // Verificar permisos
    if (rifa.creador.toString() !== req.usuario._id.toString() && req.usuario.rol !== 'superadmin') {
      return res.status(403).json({ message: 'No tienes permiso para editar esta rifa' });
    }

    const { nombre, descripcion, imagen, precioNumero, fechaSorteo, loteria, estado } = req.body;

    if (nombre) rifa.nombre = nombre;
    if (descripcion !== undefined) rifa.descripcion = descripcion;
    if (imagen !== undefined) rifa.imagen = imagen;
    if (precioNumero) rifa.precioNumero = precioNumero;
    if (fechaSorteo) rifa.fechaSorteo = fechaSorteo;
    if (loteria) rifa.loteria = loteria;
    if (req.usuario.rol === 'superadmin' && estado) rifa.estado = estado;

    await rifa.save();

    res.json({
      message: 'Rifa actualizada exitosamente',
      rifa
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar rifa', error: error.message });
  }
});

// DELETE /api/rifas/:id - Eliminar rifa
router.delete('/:id', auth, esCreadorOAdmin, async (req, res) => {
  try {
    const rifa = await Rifa.findById(req.params.id);
    
    if (!rifa) {
      return res.status(404).json({ message: 'Rifa no encontrada' });
    }

    // Verificar permisos
    if (rifa.creador.toString() !== req.usuario._id.toString() && req.usuario.rol !== 'superadmin') {
      return res.status(403).json({ message: 'No tienes permiso para eliminar esta rifa' });
    }

    await Rifa.findByIdAndDelete(req.params.id);

    res.json({ message: 'Rifa eliminada exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar rifa', error: error.message });
  }
});

// PUT /api/rifas/:id/aprobar - Aprobar rifa (Superadmin)
router.put('/:id/aprobar', auth, esSuperadmin, async (req, res) => {
  try {
    const rifa = await Rifa.findById(req.params.id);
    if (!rifa) {
      return res.status(404).json({ message: 'Rifa no encontrada' });
    }

    rifa.estado = 'activa';
    await rifa.save();

    res.json({ message: 'Rifa aprobada exitosamente', rifa });
  } catch (error) {
    res.status(500).json({ message: 'Error al aprobar rifa', error: error.message });
  }
});

// PUT /api/rifas/:id/rechazar - Rechazar rifa (Superadmin)
router.put('/:id/rechazar', auth, esSuperadmin, async (req, res) => {
  try {
    const rifa = await Rifa.findById(req.params.id);
    if (!rifa) {
      return res.status(404).json({ message: 'Rifa no encontrada' });
    }

    rifa.estado = 'rechazada';
    await rifa.save();

    res.json({ message: 'Rifa rechazada', rifa });
  } catch (error) {
    res.status(500).json({ message: 'Error al rechazar rifa', error: error.message });
  }
});

// GET /api/rifas/mis-rifas - Rifas del creador autenticado
router.get('/creador/mis-rifas', auth, esCreadorOAdmin, async (req, res) => {
  try {
    const rifas = await Rifa.find({ creador: req.usuario._id })
      .sort('-fechaCreacion');

    res.json({ rifas });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener rifas', error: error.message });
  }
});

// PUT /api/rifas/:id/sortear - Sortear rifa
router.put('/:id/sortear', auth, esCreadorOAdmin, async (req, res) => {
  try {
    const { ganados } = req.body;
    const rifa = await Rifa.findById(req.params.id);
    
    if (!rifa) {
      return res.status(404).json({ message: 'Rifa no encontrada' });
    }

    if (rifa.creador.toString() !== req.usuario._id.toString() && req.usuario.rol !== 'superadmin') {
      return res.status(403).json({ message: 'No tienes permiso para sortear esta rifa' });
    }

    rifa.estado = 'jugada';
    rifa.ganados = ganados || [];
    await rifa.save();

    res.json({ message: 'Rifa sorteada exitosamente', rifa });
  } catch (error) {
    res.status(500).json({ message: 'Error al sortear rifa', error: error.message });
  }
});

module.exports = router;
