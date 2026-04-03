const mongoose = require('mongoose');

const numeroSchema = new mongoose.Schema({
  numero: {
    type: Number,
    required: true
  },
  estado: {
    type: String,
    enum: ['disponible', 'vendido'],
    default: 'disponible'
  },
  comprador: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    default: null
  },
  fechaVenta: {
    type: Date,
    default: null
  }
}, { _id: false });

const rifaSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  descripcion: {
    type: String,
    trim: true
  },
  imagen: {
    type: String,
    default: ''
  },
  precioNumero: {
    type: Number,
    required: true,
    min: 0
  },
  numeroInicial: {
    type: Number,
    default: 0
  },
  numeroFinal: {
    type: Number,
    required: true
  },
  numeros: [numeroSchema],
  fechaSorteo: {
    type: Date,
    required: true
  },
  loteria: {
    type: String,
    required: true,
    trim: true
  },
  creador: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  estado: {
    type: String,
    enum: ['pendiente', 'aprobada', 'rechazada', 'activa', 'jugada', 'cancelada'],
    default: 'pendiente'
  },
  ventasTotales: {
    type: Number,
    default: 0
  },
  ingresosTotales: {
    type: Number,
    default: 0
  },
  ganados: [{
    numero: Number,
    posicion: String
  }],
  destacada: {
    type: Boolean,
    default: false
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  }
});

// Virtual para calcular progreso de ventas
rifaSchema.virtual('progresoVentas').get(function() {
  const totalNumeros = this.numeroFinal - this.numeroInicial + 1;
  if (totalNumeros === 0) return 0;
  const vendidos = this.numeros.filter(n => n.estado === 'vendido').length;
  return Math.round((vendidos / totalNumeros) * 100);
});

// Virtual para números disponibles
rifaSchema.virtual('numerosDisponibles').get(function() {
  return this.numeros.filter(n => n.estado === 'disponible').length;
});

// Virtual para números vendidos
rifaSchema.virtual('numerosVendidos').get(function() {
  return this.numeros.filter(n => n.estado === 'vendido').length;
});

// Ensure virtuals are included in JSON
rifaSchema.set('toJSON', { virtuals: true });
rifaSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Rifa', rifaSchema);
