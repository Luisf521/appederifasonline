const express = require('express');
const Usuario = require('../models/Usuario');
const Rifa = require('../models/Rifa');
const Compra = require('../models/Compra');
const { auth, esSuperadmin } = require('../middleware/auth');

const router = express.Router();

router.get('/usuarios', auth, esSuperadmin, async (req, res) => {
  try {
    const usuarios = await Usuario.find()
      .select('nombre email telefono direccion rol estado fechaRegistro ultimoAcceso')
      .sort('-fechaRegistro');

    const csv = [
      ['Nombre', 'Email', 'Teléfono', 'Dirección', 'Rol', 'Estado', 'Fecha Registro', 'Último Acceso'].join(','),
      ...usuarios.map(u => [
        `"${u.nombre}"`,
        `"${u.email}"`,
        `"${u.telefono || ''}"`,
        `"${u.direccion || ''}"`,
        u.rol,
        u.estado,
        new Date(u.fechaRegistro).toISOString(),
        u.ultimoAcceso ? new Date(u.ultimoAcceso).toISOString() : ''
      ].join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=usuarios.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar usuarios' });
  }
});

router.get('/rifas', auth, esSuperadmin, async (req, res) => {
  try {
    const rifas = await Rifa.find()
      .populate('creador', 'nombre email')
      .select('nombre descripcion precioNumero numeroInicial numeroFinal loteria estado ventasTotales ingresosTotales fechaSorteo fechaCreacion')
      .sort('-fechaCreacion');

    const csv = [
      ['Nombre', 'Descripción', 'Precio', 'Rango', 'Lotería', 'Estado', 'Vendidos', 'Ingresos', 'Fecha Sorteo', 'Creador', 'Fecha Creación'].join(','),
      ...rifas.map(r => [
        `"${r.nombre}"`,
        `"${(r.descripcion || '').replace(/"/g, '""')}"`,
        r.precioNumero,
        `${r.numeroInicial}-${r.numeroFinal}`,
        `"${r.loteria}"`,
        r.estado,
        r.ventasTotales,
        r.ingresosTotales,
        new Date(r.fechaSorteo).toISOString(),
        `"${r.creador?.nombre || 'N/A'}"`,
        new Date(r.fechaCreacion).toISOString()
      ].join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=rifas.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar rifas' });
  }
});

router.get('/ventas', auth, esSuperadmin, async (req, res) => {
  try {
    const compras = await Compra.find({ estadoPago: 'aprobado' })
      .populate('rifa', 'nombre loteria')
      .populate('comprador', 'nombre email telefono')
      .select('codigo numeros cantidadNumeros subtotal metodoPago estadoPago fechaCompra')
      .sort('-fechaCompra');

    const csv = [
      ['Código', 'Rifa', 'Lotería', 'Comprador', 'Email', 'Teléfono', 'Números', 'Cantidad', 'Total', 'Método Pago', 'Fecha'].join(','),
      ...compras.map(c => [
        c.codigo,
        `"${c.rifa?.nombre || 'N/A'}"`,
        `"${c.rifa?.loteria || 'N/A'}"`,
        `"${c.comprador?.nombre || 'N/A'}"`,
        `"${c.comprador?.email || 'N/A'}"`,
        `"${c.comprador?.telefono || ''}"`,
        `"${c.numeros.join(', ')}"`,
        c.cantidadNumeros,
        c.subtotal,
        c.metodoPago,
        new Date(c.fechaCompra).toISOString()
      ].join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=ventas.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar ventas' });
  }
});

router.get('/estadisticas', auth, esSuperadmin, async (req, res) => {
  try {
    const usuariosTotales = await Usuario.countDocuments();
    const compradores = await Usuario.countDocuments({ rol: 'comprador' });
    const creadores = await Usuario.countDocuments({ rol: 'creador' });
    
    const rifasTotales = await Rifa.countDocuments();
    const rifasActivas = await Rifa.countDocuments({ estado: 'activa' });
    
    const compras = await Compra.find({ estadoPago: 'aprobado' });
    const ventasTotales = compras.reduce((sum, c) => sum + c.subtotal, 0);
    const numerosVendidos = compras.reduce((sum, c) => sum + c.cantidadNumeros, 0);

    const estadisticas = {
      generado: new Date().toISOString(),
      usuarios: {
        total: usuariosTotales,
        compradores,
        creadores
      },
      rifas: {
        total: rifasTotales,
        activas: rifasActivas
      },
      ventas: {
        total: ventasTotales,
        numerosVendidos,
        ticketPromedio: compras.length > 0 ? Math.round(ventasTotales / compras.length) : 0
      }
    };

    res.json(estadisticas);
  } catch (error) {
    res.status(500).json({ message: 'Error al generar estadísticas' });
  }
});

router.get('/pdf/usuarios', auth, esSuperadmin, async (req, res) => {
  try {
    const usuarios = await Usuario.find().select('nombre email rol estado fechaRegistro');

    res.json({ 
      success: true,
      message: 'PDF generado (simulación - en producción usar pdfkit o similar)',
      data: usuarios,
      downloadUrl: `/api/reports/download/usuarios_${Date.now()}.pdf`
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al generar PDF' });
  }
});

router.get('/pdf/rifas', auth, esSuperadmin, async (req, res) => {
  try {
    const rifas = await Rifa.find()
      .populate('creador', 'nombre')
      .select('nombre loteria estado ventasTotales ingresosTotales');

    res.json({ 
      success: true,
      message: 'PDF generado (simulación)',
      data: rifas,
      downloadUrl: `/api/reports/download/rifas_${Date.now()}.pdf`
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al generar PDF' });
  }
});

router.get('/pdf/ventas', auth, esSuperadmin, async (req, res) => {
  try {
    const compras = await Compra.find({ estadoPago: 'aprobado' })
      .populate('rifa', 'nombre')
      .select('codigo subtotal metodoPago numeros');

    res.json({ 
      success: true,
      message: 'PDF generado (simulación)',
      data: compras,
      downloadUrl: `/api/reports/download/ventas_${Date.now()}.pdf`
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al generar PDF' });
  }
});

module.exports = router;
