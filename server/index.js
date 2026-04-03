const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const rifaRoutes = require('./routes/rifas');
const compraRoutes = require('./routes/compras');
const statsRoutes = require('./routes/stats');
const uploadRoutes = require('./routes/upload');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rifas', rifaRoutes);
app.use('/api/compras', compraRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/upload', uploadRoutes);

// Conexión a MongoDB con opciones recomendadas
const MONGODB_URI = process.env.MONGODB_URI;

const connectDB = async () => {
  try {
    // Opciones recomendadas para mongoose 6.x+
    const options = {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    await mongoose.connect(MONGODB_URI, options);
    console.log('✅ Conectado a MongoDB Atlas');

    // Manejo de eventos de conexión
    mongoose.connection.on('error', (err) => {
      console.error('❌ Error de conexión MongoDB:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB desconectado');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconectado');
    });

    // Verificar conexión con una operación simple
    await mongoose.connection.db.admin().ping();
    console.log('✅ Ping a MongoDB exitoso - Base de datos accesible');

  } catch (err) {
    console.error('❌ Error conectando a MongoDB Atlas:', err.message);
    console.error('Detalles del error:', err);
    process.exit(1);
  }
};

connectDB();

// Rutas básicas
app.get('/', (req, res) => {
  res.json({ message: 'API de App2Rifas funcionando correctamente' });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Algo salió mal!', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});

module.exports = app;
