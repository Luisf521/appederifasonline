const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const compraSchema = new mongoose.Schema({
  codigo: {
    type: String,
    unique: true,
    default: () => `RIFA-${uuidv4().substring(0, 8).toUpperCase()}`
  },
  rifa: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Rifa',
    required: true
  },
  comprador: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  numeros: [{
    type: Number,
    required: true
  }],
  cantidadNumeros: {
    type: Number,
    required: true
  },
  subtotal: {
    type: Number,
    required: true
  },
  metodoPago: {
    type: String,
    enum: ['nequi', 'daviplata', 'tarjeta_debito', 'tarjeta_credito', 'transferencia'],
    required: true
  },
  referenciaPago: {
    type: String,
    trim: true
  },
  estadoPago: {
    type: String,
    enum: ['pendiente', 'aprobado', 'rechazado'],
    default: 'pendiente'
  },
  estado: {
    type: String,
    enum: ['activa', 'jugada', 'ganadora', 'perdedora'],
    default: 'activa'
  },
  esGanador: {
    type: Boolean,
    default: false
  },
  precioUnitario: {
    type: Number,
    required: true
  },
  fechaCompra: {
    type: Date,
    default: Date.now
  },
  fechaConfirmacion: {
    type: Date
  },
  datosFacturacion: {
    nombre: String,
    telefono: String,
    direccion: String
  }
});

// Virtual para generar QR
compraSchema.virtual('codigoQR').get(function() {
  return this.codigo;
});

// Ensure virtuals are included in JSON
compraSchema.set('toJSON', { virtuals: true });
compraSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Compra', compraSchema);
