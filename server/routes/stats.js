const express = require('express');
const Usuario = require('../models/Usuario');
const Rifa = require('../models/Rifa');
const Compra = require('../models/Compra');
const { auth, esSuperadmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/stats/dashboard - Estadísticas generales (Superadmin)
router.get('/dashboard', auth, esSuperadmin, async (req, res) => {
  try {
    // Contar usuarios por rol
    const usuariosTotales = await Usuario.countDocuments();
    const compradores = await Usuario.countDocuments({ rol: 'comprador' });
    const creadores = await Usuario.countDocuments({ rol: 'creador' });
    const superadmins = await Usuario.countDocuments({ rol: 'superadmin' });
    const usuariosBloqueados = await Usuario.countDocuments({ estado: 'bloqueado' });

    // Contar rifas por estado
    const rifasTotales = await Rifa.countDocuments();
    const rifasActivas = await Rifa.countDocuments({ estado: 'activa' });
    const rifasPendientes = await Rifa.countDocuments({ estado: 'pendiente' });
    const rifasJugadas = await Rifa.countDocuments({ estado: 'jugada' });

    // Estadísticas de compras
    const comprasTotales = await Compra.countDocuments({ estadoPago: 'aprobado' });
    const compras = await Compra.find({ estadoPago: 'aprobado' });
    const ventasTotales = compras.reduce((sum, c) => sum + c.subtotal, 0);
    const numerosVendidosTotales = compras.reduce((sum, c) => sum + c.cantidadNumeros, 0);

    // Rifas más vendidas
    const rifasPopulares = await Rifa.find({ estado: { $in: ['activa', 'jugada'] } })
      .sort('-ventasTotales')
      .limit(5)
      .select('nombre ventasTotales ingresosTotales');

    // Últimos usuarios registrados
    const ultimosUsuarios = await Usuario.find()
      .select('nombre email rol fechaRegistro')
      .sort('-fechaRegistro')
      .limit(5);

    // Últimas rifas creadas
    const ultimasRifas = await Rifa.find()
      .populate('creador', 'nombre')
      .select('nombre estado fechaCreacion ventasTotales')
      .sort('-fechaCreacion')
      .limit(5);

    res.json({
      usuarios: {
        totales: usuariosTotales,
        compradores,
        creadores,
        superadmins,
        bloqueados: usuariosBloqueados
      },
      rifas: {
        totales: rifasTotales,
        activas: rifasActivas,
        pendientes: rifasPendientes,
        jugadas: rifasJugadas
      },
      ventas: {
        comprasTotales,
        ventasTotales,
        numerosVendidosTotales
      },
      rifasPopulares,
      ultimosUsuarios,
      ultimasRifas
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

// GET /api/stats/rifa/:id - Estadísticas de una rifa específica
router.get('/rifa/:id', auth, async (req, res) => {
  try {
    const rifa = await Rifa.findById(req.params.id);
    if (!rifa) {
      return res.status(404).json({ message: 'Rifa no encontrada' });
    }

    // Verificar permisos
    if (rifa.creador.toString() !== req.usuario._id.toString() && req.usuario.rol !== 'superadmin') {
      return res.status(403).json({ message: 'No tienes permiso para ver estas estadísticas' });
    }

    const compras = await Compra.find({ rifa: req.params.id, estadoPago: 'aprobado' });
    
    // Agrupar compras por comprador
    const compradores = {};
    compras.forEach(compra => {
      const compradorId = compra.comprador.toString();
      if (!compradores[compradorId]) {
        compradores[compradorId] = {
          comprador: compra.comprador,
          numeros: [],
          totalGastado: 0
        };
      }
      compradores[compradorId].numeros.push(...compra.numeros);
      compradores[compradorId].totalGastado += compra.subtotal;
    });

    // Obtener detalles de compradores
    const compradorIds = Object.keys(compradores);
    const usuarios = await Usuario.find({ _id: { $in: compradorIds } })
      .select('nombre email telefono');

    const compradoresDetallados = usuarios.map(u => ({
      usuario: u,
      numeros: compradores[u._id.toString()].numeros,
      cantidadNumeros: compradores[u._id.toString()].numeros.length,
      totalGastado: compradores[u._id.toString()].totalGastado
    }));

    res.json({
      rifa: {
        _id: rifa._id,
        nombre: rifa.nombre,
        estado: rifa.estado,
        precioNumero: rifa.precioNumero,
        numeroInicial: rifa.numeroInicial,
        numeroFinal: rifa.numeroFinal,
        ventasTotales: rifa.ventasTotales,
        ingresosTotales: rifa.ingresosTotales,
        progresoVentas: rifa.progresoVentas,
        numerosDisponibles: rifa.numerosDisponibles,
        numerosVendidos: rifa.numerosVendidos
      },
      totalCompras: compras.length,
      compradores: compradoresDetallados,
      fechaSorteo: rifa.fechaSorteo,
      loteria: rifa.loteria
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

// GET /api/stats/creador - Estadísticas para el creador
router.get('/creador', auth, async (req, res) => {
  try {
    if (req.usuario.rol !== 'creador' && req.usuario.rol !== 'superadmin') {
      return res.status(403).json({ message: 'No tienes permisos de creador' });
    }

    const rifas = await Rifa.find({ creador: req.usuario._id }).sort('-fechaCreacion');
    const rifaIds = rifas.map(r => r._id);
    
    const compras = await Compra.find({ 
      rifa: { $in: rifaIds },
      estadoPago: 'aprobado'
    });

    const ventasTotales = compras.reduce((sum, c) => sum + c.subtotal, 0);
    const numerosVendidos = compras.reduce((sum, c) => sum + c.cantidadNumeros, 0);
    
    // Calcular números disponibles totales
    const totalNumerosDisponibles = rifas.reduce((sum, rifa) => {
      const disponibles = rifa.numeros.filter(n => n.estado === 'disponible').length;
      return sum + disponibles;
    }, 0);
    
    // Calcular números totales de todas las rifas
    const totalNumeros = rifas.reduce((sum, rifa) => {
      return sum + (rifa.numeroFinal - rifa.numeroInicial + 1);
    }, 0);

    // Estadísticas por rifa con más información
    const statsPorRifa = rifas.map(rifa => {
      const rifaCompras = compras.filter(c => c.rifa.toString() === rifa._id.toString());
      return {
        _id: rifa._id,
        nombre: rifa.nombre,
        imagen: rifa.imagen,
        estado: rifa.estado,
        loteria: rifa.loteria,
        numeroInicial: rifa.numeroInicial,
        numeroFinal: rifa.numeroFinal,
        precioNumero: rifa.precioNumero,
        ventasTotales: rifa.ventasTotales,
        ingresosTotales: rifa.ingresosTotales,
        progresoVentas: rifa.progresoVentas,
        numerosVendidos: rifa.numerosVendidos,
        numerosDisponibles: rifa.numerosDisponibles,
        totalNumeros: rifa.numeroFinal - rifa.numeroInicial + 1,
        fechaCreacion: rifa.fechaCreacion,
        fechaSorteo: rifa.fechaSorteo,
        createdAt: rifa.createdAt,
        cantidadCompradores: rifaCompras.length
      };
    });

    res.json({
      totalRifas: rifas.length,
      rifasActivas: rifas.filter(r => r.estado === 'activa').length,
      rifasPendientes: rifas.filter(r => r.estado === 'pendiente').length,
      rifasJugadas: rifas.filter(r => r.estado === 'jugada').length,
      rifasAprobadas: rifas.filter(r => r.estado === 'aprobada').length,
      ventasTotales,
      numerosVendidos,
      numerosDisponibles: totalNumerosDisponibles,
      totalNumeros,
      totalCompras: compras.length,
      rifas: statsPorRifa
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

module.exports = router;
