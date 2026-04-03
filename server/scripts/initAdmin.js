const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');

// Cargar variables de entorno desde la raíz del proyecto
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const Usuario = require('../models/Usuario');

const initAdmin = async () => {
  try {
    // Conectar a MongoDB Atlas usando la URI del .env
    const MONGODB_URI = process.env.MONGODB_URI;
    if (!MONGODB_URI) {
      console.error('❌ Error: MONGODB_URI no está definida en el archivo .env');
      process.exit(1);
    }
    
    console.log('Conectando a MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('✅ Conectado a MongoDB');

    // Verificar si ya existe un superadmin
    const adminExistente = await Usuario.findOne({ rol: 'superadmin' });
    
    if (adminExistente) {
      console.log('ℹ️  Ya existe un superadmin en el sistema');
      console.log(`   Email: ${adminExistente.email}`);
      console.log('   Para cambiar la contraseña, elimina este usuario y vuelve a ejecutar el script');
    } else {
      // Crear superadmin
      const admin = new Usuario({
        nombre: 'Administrador',
        email: 'admin@app2rifas.com',
        password: 'Admin123456',
        telefono: '3001234567',
        rol: 'superadmin',
        estado: 'activo'
      });

      await admin.save();
      console.log('✅ Superadmin creado exitosamente');
      console.log('   Email: admin@app2rifas.com');
      console.log('   Contraseña: Admin123456');
    }

    await mongoose.disconnect();
    console.log('✅ Desconectado de MongoDB');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};

initAdmin();
