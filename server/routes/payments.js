const express = require('express');
const mongoose = require('mongoose');
const Compra = require('../models/Compra');
const Rifa = require('../models/Rifa');
const { auth } = require('../middleware/auth');

const router = express.Router();

const PaymentStatusSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  referencia: { type: String, required: true, unique: true },
  estado: { type: String, enum: ['pendiente', 'procesando', 'completado', 'fallido'], default: 'pendiente' },
  tipo: { type: String, enum: ['nequi', 'daviplata', 'tarjeta', 'transferencia'], required: true },
  monto: { type: Number, required: true },
  descripcion: { type: String },
  datosPago: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const PaymentStatus = mongoose.models.PaymentStatus || mongoose.model('PaymentStatus', PaymentStatusSchema);

router.post('/generar-referencia', auth, async (req, res) => {
  try {
    const { tipo, monto, descripcion } = req.body;

    if (!tipo || !monto) {
      return res.status(400).json({ message: 'Tipo y monto son requeridos' });
    }

    const crypto = require('crypto');
    const referencia = `PAY-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const pago = new PaymentStatus({
      usuario: auth.usuario?._id || req.usuario?._id,
      referencia,
      tipo,
      monto,
      descripcion: descripcion || `Pago rifa - ${referencia}`,
      estado: 'pendiente'
    });

    await pago.save();

    res.json({
      success: true,
      referencia,
      monto,
      tipo,
      instrucciones: getPaymentInstructions(tipo, referencia, monto)
    });
  } catch (error) {
    console.error('Error generando referencia:', error);
    res.status(500).json({ message: 'Error generando referencia de pago' });
  }
});

function getPaymentInstructions(tipo, referencia, monto) {
  const instrucciones = {
    nequi: {
      pasos: [
        'Abre la app de Nequi',
        'Selecciona "Pagar"',
        'Escanea el código QR o ingresa el número',
        `Ingresa la referencia: ${referencia}`,
        `Valor: $${monto.toLocaleString('es-CO')}`,
        'Confirma el pago'
      ],
      numeroDestino: process.env.NEQUI_NUMBER || '3001234567'
    },
    daviplata: {
      pasos: [
        'Abre Daviplata',
        'Selecciona "Pagar"',
        `Ingresa la referencia: ${referencia}`,
        `Valor: $${monto.toLocaleString('es-CO')}`,
        'Confirma el pago'
      ],
      numeroDestino: process.env.DAVIPLATA_NUMBER || '3001234567'
    },
    tarjeta: {
      pasos: [
        'Serás redirigido a la pasarela de pago',
        'Ingresa los datos de tu tarjeta',
        'Confirma el pago'
      ],
      urlRedireccion: '/checkout/tarjeta'
    },
    transferencia: {
      pasos: [
        'Realiza la transferencia a la cuenta',
        `Referencia: ${referencia}`,
        `Valor: $${monto.toLocaleString('es-CO')}`,
        'Envía el comprobante a soporte'
      ],
      datosBancarios: {
        banco: process.env.BANK_NAME || 'Banco de Colombia',
        cuenta: process.env.BANK_ACCOUNT || '1234567890',
        tipo: 'Ahorros'
      }
    }
  };

  return instrucciones[tipo] || instrucciones.nequi;
}

router.post('/verificar-pago', auth, async (req, res) => {
  try {
    const { referencia } = req.body;

    if (!referencia) {
      return res.status(400).json({ message: 'Referencia es requerida' });
    }

    const pago = await PaymentStatus.findOne({ referencia });

    if (!pago) {
      return res.status(404).json({ message: 'Referencia no encontrada' });
    }

    res.json({
      success: true,
      estado: pago.estado,
      referencia: pago.referencia,
      monto: pago.monto
    });
  } catch (error) {
    res.status(500).json({ message: 'Error verificando pago' });
  }
});

router.post('/confirmar-pago', auth, async (req, res) => {
  try {
    const { referencia, datosConfirmacion } = req.body;

    const pago = await PaymentStatus.findOne({ referencia });
    
    if (!pago) {
      return res.status(404).json({ message: 'Referencia no encontrada' });
    }

    pago.estado = 'completado';
    pago.datosPago = datosConfirmacion || {};
    pago.updatedAt = new Date();
    await pago.save();

    res.json({
      success: true,
      message: 'Pago confirmado exitosamente',
      referencia: pago.referencia
    });
  } catch (error) {
    res.status(500).json({ message: 'Error confirmando pago' });
  }
});

router.post('/webhook-nequi', async (req, res) => {
  try {
    const { reference, status, amount } = req.body;

    const pago = await PaymentStatus.findOne({ referencia: reference });
    
    if (pago) {
      pago.estado = status === 'APPROVED' ? 'completado' : 'fallido';
      pago.updatedAt = new Date();
      await pago.save();
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

router.post('/webhook-daviplata', async (req, res) => {
  try {
    const { reference, status, amount } = req.body;

    const pago = await PaymentStatus.findOne({ referencia: reference });
    
    if (pago) {
      pago.estado = status === 'APPROVED' ? 'completado' : 'fallido';
      pago.updatedAt = new Date();
      await pago.save();
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

router.get('/mis-pagos', auth, async (req, res) => {
  try {
    const pagos = await PaymentStatus.find({ usuario: req.usuario._id })
      .sort('-createdAt');

    res.json({ pagos });
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo pagos' });
  }
});

module.exports = router;
