import { useState, useEffect, useRef } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { statsService, rifaService, authService, uploadService } from '../../services/api';

const ESTADOS_RIFA = ['todas', 'pendiente', 'aprobada', 'activa', 'rechazada', 'jugada', 'cancelada'];

const DashboardCreador = () => {
  const { usuario, logout, actualizarPerfil: actualizarAuth } = useAuth();
  const history = useHistory();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const portadaInputRef = useRef(null);

  const [stats, setStats] = useState(null);
  const [rifas, setRifas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [mostrarModalEliminar, setMostrarModalEliminar] = useState(null);
  
  // Estados para edición de perfil
  const [editMode, setEditMode] = useState(false);
  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [uploadingPortada, setUploadingPortada] = useState(false);
  const [previewFotoPerfil, setPreviewFotoPerfil] = useState(null);
  const [previewPortada, setPreviewPortada] = useState(null);
  
  const [perfilEditado, setPerfilEditado] = useState({
    nombre: usuario?.nombre || '',
    telefono: usuario?.telefono || '',
    direccion: usuario?.direccion || ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [statsData] = await Promise.all([
        statsService.creador()
      ]);
      setStats(statsData.data);
      setRifas(statsData.data.rifas || []);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const isActive = (path) => location.pathname === path;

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

  const formatDateTime = () => {
    const now = new Date();
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return now.toLocaleDateString('es-CO', options);
  };

  const handleLogout = () => {
    logout();
    history.push('/login');
  };

  // Función para manejar la selección de archivo de foto de perfil
  const handleSeleccionarFoto = () => {
    fileInputRef.current?.click();
  };

  // Función para manejar la selección de archivo de portada
  const handleSeleccionarPortada = () => {
    portadaInputRef.current?.click();
  };

  // Función para subir la foto de perfil
  const handleSubirFotoPerfil = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Tipo de archivo no permitido. Solo se permiten JPG, PNG y WebP.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('El archivo es demasiado grande. Máximo 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewFotoPerfil(reader.result);
    };
    reader.readAsDataURL(file);

    setUploadingFoto(true);
    try {
      const formData = new FormData();
      formData.append('imagen', file);

      const response = await uploadService.subirImagen(formData);
      const imageUrl = response.data.url;

      const result = await authService.actualizarPerfil({ fotoPerfil: imageUrl });
      
      if (result.data.usuario) {
        actualizarAuth(result.data.usuario);
        setPreviewFotoPerfil(imageUrl);
        alert('Foto de perfil actualizada exitosamente');
      }
    } catch (error) {
      console.error('Error al subir imagen:', error);
      alert('Error al subir la imagen. Por favor intente nuevamente.');
    } finally {
      setUploadingFoto(false);
    }
  };

  // Función para subir la imagen de portada
  const handleSubirPortada = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Tipo de archivo no permitido. Solo se permiten JPG, PNG y WebP.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('El archivo es demasiado grande. Máximo 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewPortada(reader.result);
    };
    reader.readAsDataURL(file);

    setUploadingPortada(true);
    try {
      const formData = new FormData();
      formData.append('imagen', file);

      const response = await uploadService.subirImagen(formData);
      const imageUrl = response.data.url;

      const result = await authService.actualizarPerfil({ imagenPortada: imageUrl });
      
      if (result.data.usuario) {
        actualizarAuth(result.data.usuario);
        setPreviewPortada(imageUrl);
        alert('Imagen de portada actualizada exitosamente');
      }
    } catch (error) {
      console.error('Error al subir imagen:', error);
      alert('Error al subir la imagen. Por favor intente nuevamente.');
    } finally {
      setUploadingPortada(false);
    }
  };

  const handleGuardarPerfil = async () => {
    try {
      const result = await authService.actualizarPerfil({
        nombre: perfilEditado.nombre,
        telefono: perfilEditado.telefono,
        direccion: perfilEditado.direccion
      });
      
      if (result.data.usuario) {
        actualizarAuth(result.data.usuario);
        setEditMode(false);
        alert('Perfil actualizado correctamente');
      }
    } catch (error) {
      alert('Error al actualizar el perfil');
    }
  };

  const handleEliminarRifa = async (rifaId) => {
    try {
      await rifaService.eliminar(rifaId);
      setRifas(rifas.filter(r => r._id !== rifaId));
      setMostrarModalEliminar(null);
      alert('Rifa eliminada correctamente');
      cargarDatos();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al eliminar la rifa');
    }
  };

  const getEstadoBadge = (estado) => {
    const styles = {
      pendiente: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
      aprobada: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
      activa: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
      rechazada: 'bg-red-500/20 text-red-400 border border-red-500/30',
      jugada: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
      cancelada: 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
    };
    return styles[estado] || 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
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
      <div className="min-h-screen flex items-center justify-center bg-dark-base">
        <div className="loader-gradient">
          <div className="loader-gradient-inner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-base flex">
      {/* Sidebar */}
      <aside className="w-64 bg-dark-card/80 backdrop-blur-md border-r border-dark-border h-screen sticky top-0 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-dark-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-text-muted font-semibold uppercase tracking-wider">SORTEO</p>
              <p className="text-sm font-bold text-text-primary">SUPREMO</p>
            </div>
          </div>
        </div>
        
        {/* Menu Items */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group
              ${activeTab === 'dashboard' 
                ? 'bg-primary-500/20 text-primary-400 border-l-4 border-primary-500' 
                : 'text-text-secondary hover:bg-dark-elevated hover:text-text-primary border-l-4 border-transparent'
              }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="font-medium">Dashboard</span>
          </button>
          
          <button
            onClick={() => setActiveTab('mis-rifas')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group
              ${activeTab === 'mis-rifas' 
                ? 'bg-primary-500/20 text-primary-400 border-l-4 border-primary-500' 
                : 'text-text-secondary hover:bg-dark-elevated hover:text-text-primary border-l-4 border-transparent'
              }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <span className="font-medium">Mis Rifas</span>
          </button>
          
          <Link
            to="/creador/crear-rifa"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group text-text-secondary hover:bg-dark-elevated hover:text-text-primary border-l-4 border-transparent"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span className="font-medium">Crear Rifa</span>
          </Link>
          
          <button
            onClick={() => setActiveTab('estadisticas')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group
              ${activeTab === 'estadisticas' 
                ? 'bg-primary-500/20 text-primary-400 border-l-4 border-primary-500' 
                : 'text-text-secondary hover:bg-dark-elevated hover:text-text-primary border-l-4 border-transparent'
              }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <span className="font-medium">Estadísticas</span>
          </button>
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group text-text-secondary hover:bg-red-500/10 hover:text-red-400 border-l-4 border-transparent"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </nav>
        
        {/* Logo Bottom */}
        <div className="p-6 border-t border-dark-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-text-muted font-semibold uppercase tracking-wider">SORTEO</p>
              <p className="text-sm font-bold text-text-primary">SUPREMO</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">PANEL DE CREADOR</h1>
            </div>
            <div className="text-right">
              <p className="text-text-secondary text-sm">{formatDateTime()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Dashboard & Profile */}
            <div className="lg:col-span-2 space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {/* Ventas Totales */}
                <div className="bg-dark-card rounded-xl p-5 border border-dark-border relative overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-text-secondary text-sm">Ventas Totales</span>
                    <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-2xl font-bold text-white mb-2">{formatPrice(stats?.ventasTotales || 0)}</p>
                  <div className="h-10">
                    <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                      <path
                        d="M0,25 Q10,20 20,22 T40,18 T60,15 T80,20 T100,12"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2"
                        className="opacity-60"
                      />
                      <path
                        d="M0,25 Q10,20 20,22 T40,18 T60,15 T80,20 T100,12 L100,30 L0,30 Z"
                        fill="url(#gradientVentas)"
                        className="opacity-20"
                      />
                      <defs>
                        <linearGradient id="gradientVentas" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>

                {/* Números Vendidos */}
                <div className="bg-dark-card rounded-xl p-5 border border-dark-border relative overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-text-secondary text-sm">Números Vendidos</span>
                    <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-white mb-2">{stats?.numerosVendidos || 0}</p>
                  <div className="h-10">
                    <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                      <path
                        d="M0,20 Q15,25 30,18 T60,22 T100,15"
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2"
                        className="opacity-60"
                      />
                      <path
                        d="M0,20 Q15,25 30,18 T60,22 T100,15 L100,30 L0,30 Z"
                        fill="url(#gradientNumeros)"
                        className="opacity-20"
                      />
                      <defs>
                        <linearGradient id="gradientNumeros" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>

                {/* Rifas Activas */}
                <div className="bg-dark-card rounded-xl p-5 border border-dark-border relative overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-text-secondary text-sm">Rifas Activas</span>
                    <svg className="w-5 h-5 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-white mb-2">{stats?.rifasActivas || 0}</p>
                  <div className="h-10">
                    <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                      <path
                        d="M0,22 Q20,18 40,20 T80,16 T100,18"
                        fill="none"
                        stroke="#06b6d4"
                        strokeWidth="2"
                        className="opacity-60"
                      />
                      <path
                        d="M0,22 Q20,18 40,20 T80,16 T100,18 L100,30 L0,30 Z"
                        fill="url(#gradientRifas)"
                        className="opacity-20"
                      />
                      <defs>
                        <linearGradient id="gradientRifas" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#06b6d4" />
                          <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Profile Card */}
              <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-white">Información Personal Editable</h2>
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className="text-primary-400 hover:text-primary-300 transition-colors text-sm"
                  >
                    {editMode ? 'Cancelar' : 'Editar'}
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Foto de Perfil */}
                  <div>
                    <label className="block text-text-secondary text-sm mb-3">Cambiar Foto de Perfil</label>
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center overflow-hidden relative">
                        {uploadingFoto && (
                          <div className="absolute inset-0 bg-dark-base/80 flex items-center justify-center">
                            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        )}
                        {(previewFotoPerfil || usuario?.fotoPerfil) ? (
                          <img 
                            src={previewFotoPerfil || usuario?.fotoPerfil} 
                            alt="Foto de perfil" 
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          <span className="text-2xl font-bold text-white">
                            {usuario?.nombre?.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleSubirFotoPerfil}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        className="hidden"
                      />
                      <button 
                        onClick={handleSeleccionarFoto}
                        disabled={uploadingFoto}
                        className="px-4 py-2 bg-dark-elevated hover:bg-dark-border text-text-primary rounded-lg text-sm transition-colors border border-dark-border disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {uploadingFoto ? 'Subiendo...' : 'Subir Foto'}
                      </button>
                    </div>
                  </div>

                  {/* Imagen de Portada */}
                  <div>
                    <label className="block text-text-secondary text-sm mb-3">Cambiar Imagen de Portada</label>
                    <div 
                      className="h-16 rounded-lg border border-dashed border-dark-border flex items-center justify-center relative overflow-hidden"
                      style={{
                        backgroundImage: previewPortada || usuario?.imagenPortada 
                          ? `url(${previewPortada || usuario?.imagenPortada})` 
                          : 'linear-gradient(to right, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2))',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                      }}
                    >
                      {uploadingPortada && (
                        <div className="absolute inset-0 bg-dark-base/80 flex items-center justify-center">
                          <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                      
                      <input
                        type="file"
                        ref={portadaInputRef}
                        onChange={handleSubirPortada}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        className="hidden"
                      />
                      <button 
                        onClick={handleSeleccionarPortada}
                        disabled={uploadingPortada}
                        className="px-4 py-2 bg-dark-elevated/90 hover:bg-dark-border text-text-primary rounded-lg text-sm transition-colors border border-dark-border disabled:opacity-50 disabled:cursor-not-allowed relative z-10"
                      >
                        {uploadingPortada ? 'Subiendo...' : 'Subir Portada'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-text-secondary text-sm mb-2">Nombre completo</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editMode ? perfilEditado.nombre : usuario?.nombre}
                          onChange={(e) => setPerfilEditado({ ...perfilEditado, nombre: e.target.value })}
                          disabled={!editMode}
                          className="w-full px-4 py-3 bg-dark-base border border-dark-border rounded-lg text-text-primary focus:outline-none focus:border-primary-500 disabled:opacity-60"
                        />
                        <button 
                          onClick={() => setEditMode(!editMode)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary-400"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-text-secondary text-sm mb-2">Email</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={usuario?.email}
                          disabled
                          className="w-full px-4 py-3 bg-dark-base border border-dark-border rounded-lg text-text-primary opacity-60"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-text-secondary text-sm mb-2">Teléfono</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editMode ? perfilEditado.telefono : (usuario?.telefono || '')}
                          onChange={(e) => setPerfilEditado({ ...perfilEditado, telefono: e.target.value })}
                          disabled={!editMode}
                          placeholder="Ej: 300 123 4567"
                          className="w-full px-4 py-3 bg-dark-base border border-dark-border rounded-lg text-text-primary focus:outline-none focus:border-primary-500 disabled:opacity-60"
                        />
                        <button 
                          onClick={() => setEditMode(!editMode)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary-400"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-text-secondary text-sm mb-2">Dirección</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editMode ? perfilEditado.direccion : (usuario?.direccion || '')}
                          onChange={(e) => setPerfilEditado({ ...perfilEditado, direccion: e.target.value })}
                          disabled={!editMode}
                          placeholder="Ej: Calle 123 #45-67, Bogotá"
                          className="w-full px-4 py-3 bg-dark-base border border-dark-border rounded-lg text-text-primary focus:outline-none focus:border-primary-500 disabled:opacity-60"
                        />
                        <button 
                          onClick={() => setEditMode(!editMode)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary-400"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>

                  {editMode && (
                    <button
                      onClick={handleGuardarPerfil}
                      className="w-full py-3 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white rounded-lg font-medium transition-all"
                    >
                      GUARDAR CAMBIOS
                    </button>
                  )}
                </div>
              </div>

              {/* Mis Rifas */}
              <div className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
                <div className="p-4 border-b border-dark-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <h3 className="text-lg font-semibold text-white">Mis Rifas</h3>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select
                      value={filtroEstado}
                      onChange={(e) => setFiltroEstado(e.target.value)}
                      className="px-4 py-2 bg-dark-base border border-dark-border rounded-lg text-text-primary text-sm focus:outline-none focus:border-primary-500"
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
                      className="px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white rounded-lg text-sm font-medium text-center transition-all"
                    >
                      + Nueva Rifa
                    </Link>
                  </div>
                </div>

                <div className="p-4">
                  {rifasFiltradas.length === 0 ? (
                    <div className="text-center py-12">
                      <svg className="w-16 h-16 text-text-muted mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      <p className="text-text-secondary mb-4">
                        {filtroEstado === 'todas' ? 'Aún no has creado ninguna rifa' : `No hay rifas ${getEstadoLabel(filtroEstado).toLowerCase()}s`}
                      </p>
                      {filtroEstado === 'todas' && (
                        <Link
                          to="/creador/crear-rifa"
                          className="inline-block px-6 py-2 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white rounded-lg transition-all"
                        >
                          Crear Mi Primera Rifa
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {rifasFiltradas.map((rifa) => (
                        <div key={rifa._id} className="bg-dark-base rounded-xl p-4 border border-dark-border hover:border-dark-border-hover transition-colors">
                          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                            {/* Info de la rifa */}
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <h3 className="text-white font-semibold text-lg">{rifa.nombre}</h3>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoBadge(rifa.estado)}`}>
                                  {getEstadoLabel(rifa.estado)}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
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
                                  Sorteo: {formatDate(rifa.fechaSorteo)}
                                </span>
                              </div>
                            </div>

                            {/* Stats */}
                            <div className="flex flex-wrap gap-6 lg:gap-8">
                              <div className="text-center">
                                <p className="text-2xl font-bold text-primary-400">{rifa.progresoVentas || 0}%</p>
                                <p className="text-xs text-text-secondary">Progreso</p>
                                <div className="w-24 bg-dark-border rounded-full h-2 mt-1">
                                  <div
                                    className="bg-primary-500 h-2 rounded-full transition-all"
                                    style={{ width: `${rifa.progresoVentas || 0}%` }}
                                  ></div>
                                </div>
                              </div>
                              <div className="text-center">
                                <p className="text-2xl font-bold text-emerald-400">{formatPrice(rifa.ingresosTotales || 0)}</p>
                                <p className="text-xs text-text-secondary">Ingresos</p>
                              </div>
                            </div>

                            {/* Acciones */}
                            <div className="flex gap-2">
                              <Link
                                to={`/rifa/${rifa._id}`}
                                className="px-3 py-2 text-sm bg-dark-elevated text-text-primary hover:bg-dark-border rounded-lg transition-colors border border-dark-border"
                              >
                                Ver
                              </Link>
                              <Link
                                to={`/creador/rifa/${rifa._id}/editar`}
                                className="px-3 py-2 text-sm bg-primary-600 text-white hover:bg-primary-500 rounded-lg transition-colors"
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

            {/* Right Column - User Info & Quick Stats */}
            <div className="space-y-6">
              {/* User Profile Mini */}
              <div className="bg-dark-card rounded-xl p-4 border border-dark-border flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center overflow-hidden">
                  {(previewFotoPerfil || usuario?.fotoPerfil) ? (
                    <img src={previewFotoPerfil || usuario?.fotoPerfil} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl font-bold text-white">
                      {usuario?.nombre?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-white font-medium">{usuario?.nombre}</p>
                  <p className="text-text-muted text-sm">{usuario?.email}</p>
                  <span className="mt-1 inline-block px-2 py-0.5 bg-secondary-500/20 text-secondary-400 rounded-full text-xs font-medium">
                    Creador de Rifas
                  </span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
                <div className="p-4 border-b border-dark-border">
                  <h3 className="text-lg font-semibold text-white">Resumen</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary text-sm">Rifas Totales</span>
                    <span className="text-white font-medium">{stats?.totalRifas || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary text-sm">Números Disponibles</span>
                    <span className="text-white font-medium">{stats?.numerosDisponibles || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary text-sm">Total Compras</span>
                    <span className="text-white font-medium">{stats?.totalCompras || 0}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
                <div className="p-4 border-b border-dark-border">
                  <h3 className="text-lg font-semibold text-white">Accesos Rápidos</h3>
                </div>
                <div className="p-4 space-y-2">
                  <Link
                    to="/creador/crear-rifa"
                    className="flex items-center gap-3 p-3 rounded-lg bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span className="font-medium">Crear Nueva Rifa</span>
                  </Link>
                  <Link
                    to="/"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-dark-elevated text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span className="font-medium">Ir al Inicio</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal de confirmación de eliminación */}
      {mostrarModalEliminar && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-card rounded-2xl p-6 max-w-md w-full border border-dark-border animate-fadeIn">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">¿Eliminar Rifa?</h3>
              <p className="text-text-secondary">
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
                className="flex-1 py-2 bg-dark-elevated text-white rounded-lg hover:bg-dark-border transition-colors border border-dark-border"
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
    </div>
  );
};

export default DashboardCreador;
