import { useState, useEffect, useRef } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { statsService, rifaService, authService } from '../../services/api';

const LOTEARIAS = [
  'Nacional',
  'Boyacá',
  'Cundinamarca',
  'Cruz Roja',
  'Del Valle',
  'Meta',
  'Tolima',
  'Huila',
  'Antioquia',
  'Caldas',
  'Quindío',
  'Risaralda',
  'Santander',
  'Norte y Santander',
  'Cauca',
  'Magdalena',
  'Sucre',
  'Bolívar',
  'Córdoba',
  'Chontico Día',
  'Chontico Noche',
  'Suiza',
  'Italia',
  'Madrid',
  'Nueva York',
  'Florida',
  'Panamá',
  'Billete',
  'Chances'
];

const ESTADOS_RIFA = ['todas', 'pendiente', 'aprobada', 'activa', 'rechazada', 'jugada', 'cancelada'];

const DashboardCreador = () => {
  const { usuario, logout, actualizarPerfil: actualizarAuth } = useAuth();
  const history = useHistory();
  const fileInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const dropdownRef = useRef(null);

  const [stats, setStats] = useState(null);
  const [rifas, setRifas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [mostrarModalEliminar, setMostrarModalEliminar] = useState(null);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const [perfilEditado, setPerfilEditado] = useState({
    nombre: usuario?.nombre || '',
    telefono: usuario?.telefono || '',
    direccion: usuario?.direccion || '',
    fotoPerfil: usuario?.fotoPerfil || '',
    imagenPortada: usuario?.imagenPortada || ''
  });

  const [previewFotoPerfil, setPreviewFotoPerfil] = useState(usuario?.fotoPerfil || '');
  const [previewPortada, setPreviewPortada] = useState(usuario?.imagenPortada || '');

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
  };

  const cargarDatos = async () => {
    try {
      const [statsData] = await Promise.all([
        statsService.creador()
      ]);
      setStats(statsData.data);
      setRifas(statsData.data.rifas || []);
    } catch (error) {
      console.error('Error cargando datos:', error);
      showToast('Error al cargar los datos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleLogout = () => {
    logout();
    history.push('/login');
  };

  const handleImageUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      showToast('Solo se permiten imágenes JPG, PNG o WebP', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('La imagen debe ser menor a 5MB', 'error');
      return;
    }

    setLoadingUpload(true);

    try {
      const formData = new FormData();
      formData.append('imagen', file);

      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/upload/imagen`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        if (type === 'perfil') {
          setPerfilEditado({ ...perfilEditado, fotoPerfil: data.url });
          setPreviewFotoPerfil(data.url);
        } else {
          setPerfilEditado({ ...perfilEditado, imagenPortada: data.url });
          setPreviewPortada(data.url);
        }
        showToast('Imagen subida correctamente');
      } else {
        throw new Error('Error al subir imagen');
      }
    } catch (error) {
      console.error('Error subiendo imagen:', error);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'perfil') {
          setPerfilEditado({ ...perfilEditado, fotoPerfil: reader.result });
          setPreviewFotoPerfil(reader.result);
        } else {
          setPerfilEditado({ ...perfilEditado, imagenPortada: reader.result });
          setPreviewPortada(reader.result);
        }
        showToast('Imagen configurada (modo local)', 'info');
      };
      reader.readAsDataURL(file);
    } finally {
      setLoadingUpload(false);
    }
  };

  const removeImage = (type) => {
    if (type === 'perfil') {
      setPerfilEditado({ ...perfilEditado, fotoPerfil: '' });
      setPreviewFotoPerfil('');
    } else {
      setPerfilEditado({ ...perfilEditado, imagenPortada: '' });
      setPreviewPortada('');
    }
  };

  const handleGuardarPerfil = async () => {
    try {
      const result = await authService.actualizarPerfil({
        nombre: perfilEditado.nombre,
        telefono: perfilEditado.telefono,
        direccion: perfilEditado.direccion,
        fotoPerfil: perfilEditado.fotoPerfil,
        imagenPortada: perfilEditado.imagenPortada
      });
      
      if (result.data.usuario) {
        actualizarAuth(result.data.usuario);
        setEditMode(false);
        showToast('Perfil actualizado correctamente');
      }
    } catch (error) {
      showToast('Error al actualizar el perfil', 'error');
    }
  };

  const handleEliminarRifa = async (rifaId) => {
    try {
      await rifaService.eliminar(rifaId);
      setRifas(rifas.filter(r => r._id !== rifaId));
      setMostrarModalEliminar(null);
      showToast('Rifa eliminada correctamente');
      cargarDatos();
    } catch (error) {
      showToast(error.response?.data?.message || 'Error al eliminar la rifa', 'error');
    }
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      pendiente: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
      aprobada: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
      activa: 'bg-green-500/20 text-green-400 border border-green-500/30',
      rechazada: 'bg-red-500/20 text-red-400 border border-red-500/30',
      jugada: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
      cancelada: 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
    };
    return badges[estado] || 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
  };

  const getEstadoLabel = (estado) => {
    const labels = {
      pendiente: 'Pendiente',
      aprobada: 'Aprobada',
      activa: 'Activa',
      rechazada: 'Rechazada',
      jugada: 'Finalizada',
      cancelada: 'Cancelada'
    };
    return labels[estado] || estado;
  };

  const rifasFiltradas = filtroEstado === 'todas'
    ? rifas
    : rifas.filter(r => r.estado === filtroEstado);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="loader mb-4"></div>
          <p className="text-gray-400">Cargando panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg transition-all duration-300 ${
          toast.type === 'success' ? 'bg-green-600 text-white' :
          toast.type === 'error' ? 'bg-red-600 text-white' :
          'bg-blue-600 text-white'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Header con navegación */}
      <div className="bg-gray-800 border-b border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link to="/" className="text-gray-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <h1 className="text-xl font-bold text-white">Panel de Creador</h1>
            </div>

            {/* User Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center overflow-hidden">
                  {usuario?.fotoPerfil ? (
                    <img src={usuario.fotoPerfil} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white font-semibold text-sm">
                      {usuario?.nombre?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="text-white font-medium hidden sm:block">{usuario?.nombre}</span>
                <svg className={`w-5 h-5 text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown Menu */}
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-gray-800 border border-gray-700 rounded-xl shadow-xl py-2 animate-fadeIn">
                  <div className="px-4 py-3 border-b border-gray-700">
                    <p className="text-white font-medium">{usuario?.nombre}</p>
                    <p className="text-gray-400 text-sm">{usuario?.email}</p>
                  </div>
                  <Link
                    to="#"
                    onClick={() => { setEditMode(true); setShowDropdown(false); }}
                    className="flex items-center gap-3 px-4 py-2 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Editar Perfil
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-red-400 hover:bg-gray-700 hover:text-red-300 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Cerrar Sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Portada */}
        <div className="relative mb-8 rounded-2xl overflow-hidden h-48 bg-gray-800">
          {previewPortada || usuario?.imagenPortada ? (
            <img
              src={previewPortada || usuario?.imagenPortada}
              alt="Portada"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-indigo-600 to-purple-600"></div>
          )}
          
          {/* Overlay con botones de portada */}
          {editMode && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center gap-3 opacity-0 hover:opacity-100 transition-opacity">
              <label className="cursor-pointer px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white text-sm font-medium transition-colors">
                {loadingUpload ? 'Subiendo...' : 'Cambiar Portada'}
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, 'portada')}
                  disabled={loadingUpload}
                />
              </label>
              {(previewPortada || usuario?.imagenPortada) && (
                <button
                  onClick={() => removeImage('portada')}
                  className="px-4 py-2 bg-red-500/80 hover:bg-red-500 rounded-lg text-white text-sm font-medium transition-colors"
                >
                  Eliminar
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar - Perfil */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Mi Perfil</h2>
                <button
                  onClick={() => setEditMode(!editMode)}
                  className="text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  {editMode ? 'Cancelar' : 'Editar'}
                </button>
              </div>

              {/* Foto de Perfil */}
              <div className="flex flex-col items-center mb-6">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden ring-4 ring-gray-700">
                    {previewFotoPerfil || usuario?.fotoPerfil ? (
                      <img
                        src={previewFotoPerfil || usuario?.fotoPerfil}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-5xl font-bold text-indigo-400">
                        {usuario?.nombre?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  
                  {editMode && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <label className="cursor-pointer w-full h-full rounded-full bg-black/50 flex items-center justify-center">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e, 'perfil')}
                          disabled={loadingUpload}
                        />
                      </label>
                    </div>
                  )}
                </div>
                <span className="mt-3 px-3 py-1 bg-indigo-500/20 text-indigo-400 rounded-full text-sm font-medium">
                  Creador de Rifas
                </span>
              </div>

              {editMode ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Nombre</label>
                    <input
                      type="text"
                      value={perfilEditado.nombre}
                      onChange={(e) => setPerfilEditado({ ...perfilEditado, nombre: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Teléfono</label>
                    <input
                      type="text"
                      value={perfilEditado.telefono}
                      onChange={(e) => setPerfilEditado({ ...perfilEditado, telefono: e.target.value })}
                      placeholder="Ej: 300 123 4567"
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Dirección</label>
                    <input
                      type="text"
                      value={perfilEditado.direccion}
                      onChange={(e) => setPerfilEditado({ ...perfilEditado, direccion: e.target.value })}
                      placeholder="Ej: Calle 123 #45-67, Bogotá"
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={handleGuardarPerfil}
                    disabled={loadingUpload}
                    className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                  >
                    {loadingUpload ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-gray-300">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span>{usuario?.nombre}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-300">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm">{usuario?.email}</span>
                  </div>
                  {usuario?.telefono && (
                    <div className="flex items-center gap-3 text-gray-300">
                      <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span>{usuario.telefono}</span>
                    </div>
                  )}
                  {usuario?.direccion && (
                    <div className="flex items-center gap-3 text-gray-300">
                      <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="text-sm">{usuario.direccion}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Navegación rápida */}
            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6 mt-6">
              <h3 className="text-lg font-bold text-white mb-4">Accesos Rápidos</h3>
              <div className="space-y-2">
                <Link
                  to="/creador/crear-rifa"
                  className="flex items-center gap-3 p-3 rounded-lg bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span className="font-medium">Crear Nueva Rifa</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Contenido principal */}
          <div className="lg:col-span-2">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 hover:border-indigo-500/50 transition-colors">
                <p className="text-sm text-gray-400">Ventas Totales</p>
                <p className="text-2xl font-bold text-green-400 mt-1">{formatPrice(stats?.ventasTotales || 0)}</p>
              </div>
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 hover:border-indigo-500/50 transition-colors">
                <p className="text-sm text-gray-400">Números Vendidos</p>
                <p className="text-2xl font-bold text-indigo-400 mt-1">{stats?.numerosVendidos || 0}</p>
              </div>
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 hover:border-indigo-500/50 transition-colors">
                <p className="text-sm text-gray-400">Disponibles</p>
                <p className="text-2xl font-bold text-blue-400 mt-1">{stats?.numerosDisponibles || 0}</p>
              </div>
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 hover:border-indigo-500/50 transition-colors">
                <p className="text-sm text-gray-400">Rifas Activas</p>
                <p className="text-2xl font-bold text-yellow-400 mt-1">{stats?.rifasActivas || 0}</p>
              </div>
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 hover:border-indigo-500/50 transition-colors">
                <p className="text-sm text-gray-400">Rifas Totales</p>
                <p className="text-2xl font-bold text-purple-400 mt-1">{stats?.totalRifas || 0}</p>
              </div>
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 hover:border-indigo-500/50 transition-colors">
                <p className="text-sm text-gray-400">Total Compras</p>
                <p className="text-2xl font-bold text-pink-400 mt-1">{stats?.totalCompras || 0}</p>
              </div>
            </div>

            {/* Rifas */}
            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-xl font-bold text-white">Mis Rifas</h2>
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Filtro por estado */}
                  <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                    className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="todas">Todas las rifas</option>
                    {ESTADOS_RIFA.filter(e => e !== 'todas').map(estado => (
                      <option key={estado} value={estado}>
                        {getEstadoLabel(estado)}
                      </option>
                    ))}
                  </select>
                  <Link
                    to="/creador/crear-rifa"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium text-center transition-colors"
                  >
                    + Nueva Rifa
                  </Link>
                </div>
              </div>

              {rifasFiltradas.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <p className="text-gray-400 mb-4">
                    {filtroEstado === 'todas' ? 'Aún no has creado ninguna rifa' : `No hay rifas ${getEstadoLabel(filtroEstado).toLowerCase()}s`}
                  </p>
                  {filtroEstado === 'todas' && (
                    <Link
                      to="/creador/crear-rifa"
                      className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      Crear Mi Primera Rifa
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {rifasFiltradas.map((rifa) => (
                    <div key={rifa._id} className="bg-gray-700/50 rounded-xl p-4 hover:bg-gray-700/70 transition-colors border border-gray-600/50">
                      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                        {/* Info de la rifa */}
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h3 className="text-white font-semibold text-lg">{rifa.nombre}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoBadge(rifa.estado)}`}>
                              {getEstadoLabel(rifa.estado)}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              Creada: {formatDate(rifa.fechaCreacion || rifa.createdAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              Sorteo: {formatDateTime(rifa.fechaSorteo)}
                            </span>
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                              </svg>
                              {rifa.loteria}
                            </span>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="flex flex-wrap gap-6 lg:gap-8">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-indigo-400">{rifa.progresoVentas || 0}%</p>
                            <p className="text-xs text-gray-400">Progreso</p>
                            <div className="w-24 bg-gray-600 rounded-full h-2 mt-1">
                              <div
                                className="bg-indigo-500 h-2 rounded-full transition-all"
                                style={{ width: `${rifa.progresoVentas || 0}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-green-400">{formatPrice(rifa.ingresosTotales || 0)}</p>
                            <p className="text-xs text-gray-400">Ingresos</p>
                          </div>
                        </div>

                        {/* Acciones */}
                        <div className="flex gap-2">
                          <Link
                            to={`/rifa/${rifa._id}`}
                            className="px-3 py-2 text-sm bg-gray-600 text-white hover:bg-gray-500 rounded-lg transition-colors"
                          >
                            Ver
                          </Link>
                          <Link
                            to={`/creador/rifa/${rifa._id}/editar`}
                            className="px-3 py-2 text-sm bg-indigo-600 text-white hover:bg-indigo-500 rounded-lg transition-colors"
                          >
                            Editar
                          </Link>
                          <button
                            onClick={() => setMostrarModalEliminar(rifa)}
                            className="px-3 py-2 text-sm bg-red-600/80 text-white hover:bg-red-500 rounded-lg transition-colors"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de confirmación de eliminación */}
      {mostrarModalEliminar && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-2xl p-6 max-w-md w-full border border-gray-700 animate-fadeIn">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">¿Eliminar Rifas?</h3>
              <p className="text-gray-400">
                ¿Estás seguro de eliminar "<span className="text-white font-medium">{mostrarModalEliminar.nombre}</span>"? Esta acción no se puede deshacer.
              </p>
              {mostrarModalEliminar.ventasTotales > 0 && (
                <p className="text-red-400 text-sm mt-2">
                  ⚠️ Esta rifa tiene {mostrarModalEliminar.ventasTotales} números vendidos
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setMostrarModalEliminar(null)}
                className="flex-1 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleEliminarRifa(mostrarModalEliminar._id)}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default DashboardCreador;
