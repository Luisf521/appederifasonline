const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dns = require('dns');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const rifaRoutes = require('./routes/rifas');
const compraRoutes = require('./routes/compras');
const statsRoutes = require('./routes/stats');
const uploadRoutes = require('./routes/upload');

if (process.env.DNS_SERVERS) {
  const dnsServers = process.env.DNS_SERVERS.split(',').map((server) => server.trim()).filter(Boolean);

  if (dnsServers.length > 0) {
    dns.setServers(dnsServers);
    console.log(`🌐 DNS personalizado activo: ${dnsServers.join(', ')}`);
  }
}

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

// Conexión a MongoDB con fallback a entorno local
const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_URI_FALLBACK = process.env.MONGODB_URI_FALLBACK || 'mongodb://127.0.0.1:27017/app2rifas';

const connectWithUri = async (uri, options) => {
  await mongoose.connect(uri, options);
  await mongoose.connection.db.admin().ping();
};

const connectDB = async () => {
  mongoose.set('strictQuery', true);

  // Opciones recomendadas para mongoose 6.x+
  const options = {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  };

  try {
    await connectWithUri(MONGODB_URI, options);
    console.log('✅ Conectado a MongoDB principal');
  } catch (primaryError) {
    console.error('❌ Error conectando a MongoDB principal:', primaryError.message);
    console.log(`↪ Intentando conexión fallback: ${MONGODB_URI_FALLBACK}`);

    try {
      await connectWithUri(MONGODB_URI_FALLBACK, options);
      console.log('✅ Conectado a MongoDB fallback (local)');
    } catch (fallbackError) {
      console.error('❌ Error conectando a MongoDB fallback:', fallbackError.message);
      console.error('Detalles del error fallback:', fallbackError);
      process.exit(1);
    }
  }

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

  console.log('✅ Ping a MongoDB exitoso - Base de datos accesible');
};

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

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  });
};

startServer();

module.exports = app;
