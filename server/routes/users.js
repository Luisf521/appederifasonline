const express = require('express');
const { body, validationResult } = require('express-validator');
const Usuario = require('../models/Usuario');
const { auth, esSuperadmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/users - Listar todos los usuarios (Superadmin)
router.get('/', auth, esSuperadmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, rol, estado, busqueda } = req.query;
    
    const query = {};
    if (rol) query.rol = rol;
    if (estado) query.estado = estado;
    if (busqueda) {
      query.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { email: { $regex: busqueda, $options: 'i' } }
      ];
    }

    const total = await Usuario.countDocuments(query);
    const usuarios = await Usuario.find(query)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ fechaRegistro: -1 });

    res.json({
      usuarios,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios', error: error.message });
  }
});

// GET /api/users/:id - Obtener un usuario específico
router.get('/:id', auth, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id).select('-password');
    
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Solo el propio usuario o superadmin puede ver detalles completos
    if (req.usuario._id.toString() !== req.params.id && req.usuario.rol !== 'superadmin') {
      return res.status(403).json({ message: 'No tienes permiso para ver este usuario' });
    }

    res.json({ usuario });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuario', error: error.message });
  }
});

// PUT /api/users/:id - Actualizar usuario (Superadmin)
router.put('/:id', auth, esSuperadmin, async (req, res) => {
  try {
    const { nombre, email, telefono, direccion, rol, estado } = req.body;

    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // No permitir cambiar el rol del último superadmin
    if (usuario.rol === 'superadmin' && rol && rol !== 'superadmin') {
      const totalSuperadmins = await Usuario.countDocuments({ rol: 'superadmin', _id: { $ne: usuario._id } });
      if (totalSuperadmins === 0) {
        return res.status(400).json({ message: 'No se puede cambiar el rol del último superadmin' });
      }
    }

    if (nombre) usuario.nombre = nombre;
    if (email) usuario.email = email;
    if (telefono !== undefined) usuario.telefono = telefono;
    if (direccion !== undefined) usuario.direccion = direccion;
    if (rol) usuario.rol = rol;
    if (estado) usuario.estado = estado;

    await usuario.save();

    res.json({
      message: 'Usuario actualizado exitosamente',
      usuario: usuario.toJSON()
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'El email ya está en uso' });
    }
    res.status(500).json({ message: 'Error al actualizar usuario', error: error.message });
  }
});

// PUT /api/users/:id/bloquear - Bloquear usuario
router.put('/:id/bloquear', auth, esSuperadmin, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    if (usuario.rol === 'superadmin') {
      return res.status(400).json({ message: 'No se puede bloquear a un superadmin' });
    }

    usuario.estado = 'bloqueado';
    await usuario.save();

    res.json({ message: 'Usuario bloqueado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al bloquear usuario', error: error.message });
  }
});

// PUT /api/users/:id/desbloquear - Desbloquear usuario
router.put('/:id/desbloquear', auth, esSuperadmin, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    usuario.estado = 'activo';
    await usuario.save();

    res.json({ message: 'Usuario desbloqueado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al desbloquear usuario', error: error.message });
  }
});

// DELETE /api/users/:id - Eliminar usuario
router.delete('/:id', auth, esSuperadmin, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    if (usuario.rol === 'superadmin') {
      const totalSuperadmins = await Usuario.countDocuments({ rol: 'superadmin', _id: { $ne: usuario._id } });
      if (totalSuperadmins === 0) {
        return res.status(400).json({ message: 'No se puede eliminar al último superadmin' });
      }
    }

    await Usuario.findByIdAndDelete(req.params.id);

    res.json({ message: 'Usuario eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar usuario', error: error.message });
  }
});

// POST /api/users/:rifaId/favoritos - Agregar rifa a favoritos
router.post('/:rifaId/favoritos', auth, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario._id);
    const rifaId = req.params.rifaId;
    
    if (!usuario.favoritos.includes(rifaId)) {
      usuario.favoritos.push(rifaId);
      await usuario.save();
    }

    res.json({ message: 'Rifa agregada a favoritos', favoritos: usuario.favoritos });
  } catch (error) {
    res.status(500).json({ message: 'Error al agregar favorito', error: error.message });
  }
});

// DELETE /api/users/:rifaId/favoritos - Quitar rifa de favoritos
router.delete('/:rifaId/favoritos', auth, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario._id);
    const rifaId = req.params.rifaId;
    
    usuario.favoritos = usuario.favoritos.filter(fav => fav.toString() !== rifaId);
    await usuario.save();

    res.json({ message: 'Rifa eliminada de favoritos', favoritos: usuario.favoritos });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar favorito', error: error.message });
  }
});

// GET /api/users/favoritos - Obtener favoritos del usuario
router.get('/favoritos', auth, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario._id).populate('favoritos');
    res.json({ favoritos: usuario.favoritos || [] });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener favoritos', error: error.message });
  }
});

module.exports = router;
