import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { compraService, rifaService, uploadService } from '../../services/api';

const DashboardComprador = () => {
  const { usuario, actualizarPerfil } = useAuth();
  const location = useLocation();
  const [stats, setStats] = useState({
    rifasActivas: 0,
    numerosComprados: 0,
    rifasGanadas: 0
  });
  const [rifasCompradas, setRifasCompradas] = useState([]);
  const [rifasDisponibles, setRifasDisponibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Estados para edición de perfil
  const [editMode, setEditMode] = useState(false);
  const [perfilEditado, setPerfilEditado] = useState({
    nombre: usuario?.nombre || '',
    telefono: usuario?.telefono || '',
    direccion: usuario?.direccion || ''
  });

  // Estados para el flujo de compra
  const [selectedRifa, setSelectedRifa] = useState(null);
  const [showTablaNumeros, setShowTablaNumeros] = useState(false);
  const [numerosSeleccionados, setNumerosSeleccionados] = useState([]);
  const [searchFilter, setSearchFilter] = useState('');

  // Estados para subida de imágenes
  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [uploadingPortada, setUploadingPortada] = useState(false);
  const [previewFotoPerfil, setPreviewFotoPerfil] = useState(null);
  const [previewPortada, setPreviewPortada] = useState(null);
  const fileInputRef = useRef(null);
  const portadaInputRef = useRef(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [statsData, rifasData, todasRifas] = await Promise.all([
        compraService.estadisticas(),
        compraService.misTiquetes(),
        rifaService.listar({ estado: 'activa' })
      ]);
      
      setStats({
        rifasActivas: statsData.data?.rifasParticipadas || 0,
        numerosComprados: statsData.data?.totalNumeros || 0,
        rifasGanadas: statsData.data?.rifasGanadas || 0
      });
      
      setRifasCompradas(rifasData.data?.compras || []);
      setRifasDisponibles(todasRifas.data?.rifas?.slice(0, 4) || []);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const isActive = (path) => location.pathname === path;

  const handleGuardarPerfil = async () => {
    const result = await actualizarPerfil(perfilEditado);
    if (result.success) {
      setEditMode(false);
    }
  };

  const formatDate = () => {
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

  const getEstadoBadge = (estado) => {
    const styles = {
      activa: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
      jugada: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
      ganador: 'bg-primary-500/20 text-primary-400 border border-primary-500/30',
      perdedor: 'bg-red-500/20 text-red-400 border border-red-500/30'
    };
    const labels = {
      activa: 'Activo',
      jugada: 'Jugado',
      ganador: 'Ganador',
      perdedor: 'Perdedor'
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[estado] || styles.activa}`}>
        {labels[estado] || estado}
      </span>
    );
  };

  // Generar números de ejemplo para la tabla
  const generarNumerosTabla = () => {
    const numeros = [];
    for (let i = 0; i < 100; i++) {
      numeros.push({
        numero: i.toString().padStart(3, '0'),
        estado: Math.random() > 0.3 ? 'disponible' : 'tomado'
      });
    }
    return numeros;
  };

  const numerosTabla = generarNumerosTabla();

  const toggleNumeroSeleccionado = (numero) => {
    if (numerosSeleccionados.includes(numero)) {
      setNumerosSeleccionados(numerosSeleccionados.filter(n => n !== numero));
    } else {
      setNumerosSeleccionados([...numerosSeleccionados, numero]);
    }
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

    // Validar tipo de archivo
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Tipo de archivo no permitido. Solo se permiten JPG, PNG y WebP.');
      return;
    }

    // Validar tamaño (5MB máximo)
    if (file.size > 5 * 1024 * 1024) {
      alert('El archivo es demasiado grande. Máximo 5MB.');
      return;
    }

    // Crear preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewFotoPerfil(reader.result);
    };
    reader.readAsDataURL(file);

    // Subir archivo
    setUploadingFoto(true);
    try {
      const formData = new FormData();
      formData.append('imagen', file);

      const response = await uploadService.subirImagen(formData);
      const imageUrl = response.data.url;

      // Actualizar el perfil del usuario con la nueva foto
      const result = await actualizarPerfil({ fotoPerfil: imageUrl });
      
      if (result.success) {
        // Actualizar el preview con la URL real del servidor
        setPreviewFotoPerfil(imageUrl);
        alert('Foto de perfil actualizada exitosamente');
      } else {
        alert('Error al actualizar la foto de perfil: ' + result.message);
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

    // Validar tipo de archivo
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Tipo de archivo no permitido. Solo se permiten JPG, PNG y WebP.');
      return;
    }

    // Validar tamaño (5MB máximo)
    if (file.size > 5 * 1024 * 1024) {
      alert('El archivo es demasiado grande. Máximo 5MB.');
      return;
    }

    // Crear preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewPortada(reader.result);
    };
    reader.readAsDataURL(file);

    // Subir archivo
    setUploadingPortada(true);
    try {
      const formData = new FormData();
      formData.append('imagen', file);

      const response = await uploadService.subirImagen(formData);
      const imageUrl = response.data.url;

      // Actualizar el perfil del usuario con la nueva portada
      const result = await actualizarPerfil({ imagenPortada: imageUrl });
      
      if (result.success) {
        // Actualizar el preview con la URL real del servidor
        setPreviewPortada(imageUrl);
        alert('Imagen de portada actualizada exitosamente');
      } else {
        alert('Error al actualizar la imagen de portada: ' + result.message);
      }
    } catch (error) {
      console.error('Error al subir imagen:', error);
      alert('Error al subir la imagen. Por favor intente nuevamente.');
    } finally {
      setUploadingPortada(false);
    }
  };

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
          
          <button
            onClick={() => setActiveTab('comprar')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group
              ${activeTab === 'comprar' 
                ? 'bg-primary-500/20 text-primary-400 border-l-4 border-primary-500' 
                : 'text-text-secondary hover:bg-dark-elevated hover:text-text-primary border-l-4 border-transparent'
              }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="font-medium">Comprar</span>
          </button>
          
          <button
            onClick={() => setActiveTab('soporte')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group
              ${activeTab === 'soporte' 
                ? 'bg-primary-500/20 text-primary-400 border-l-4 border-primary-500' 
                : 'text-text-secondary hover:bg-dark-elevated hover:text-text-primary border-l-4 border-transparent'
              }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-medium">Soporte</span>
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
              <h1 className="text-3xl font-bold text-white mb-1">PANEL DE COMPRADOR</h1>
            </div>
            <div className="text-right">
              <p className="text-text-secondary text-sm">Corinto, Cauca | {formatDate()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Dashboard & Profile */}
            <div className="lg:col-span-2 space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Rifas Activas */}
                <div className="bg-dark-card rounded-xl p-5 border border-dark-border relative overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-text-secondary text-sm">Rifas Activas</span>
                    <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-white mb-2">{stats.rifasActivas}</p>
                  <div className="h-10">
                    <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                      <path
                        d="M0,25 Q10,20 20,22 T40,18 T60,15 T80,20 T100,12"
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2"
                        className="opacity-60"
                      />
                      <path
                        d="M0,25 Q10,20 20,22 T40,18 T60,15 T80,20 T100,12 L100,30 L0,30 Z"
                        fill="url(#gradient1)"
                        className="opacity-20"
                      />
                      <defs>
                        <linearGradient id="gradient1" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>

                {/* Números Comprados */}
                <div className="bg-dark-card rounded-xl p-5 border border-dark-border relative overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-text-secondary text-sm">Números Comprados</span>
                    <svg className="w-5 h-5 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-white mb-2">{stats.numerosComprados}</p>
                  <div className="h-10">
                    <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                      <path
                        d="M0,20 Q15,25 30,18 T60,22 T100,15"
                        fill="none"
                        stroke="#06b6d4"
                        strokeWidth="2"
                        className="opacity-60"
                      />
                      <path
                        d="M0,20 Q15,25 30,18 T60,22 T100,15 L100,30 L0,30 Z"
                        fill="url(#gradient2)"
                        className="opacity-20"
                      />
                      <defs>
                        <linearGradient id="gradient2" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#06b6d4" />
                          <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>

                {/* Rifas Ganadas */}
                <div className="bg-dark-card rounded-xl p-5 border border-dark-border relative overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-text-secondary text-sm">Rifas Ganadas</span>
                    <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-white mb-2">{stats.rifasGanadas}</p>
                  <div className="h-10">
                    <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                      <path
                        d="M0,22 Q20,18 40,20 T80,16 T100,18"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2"
                        className="opacity-60"
                      />
                      <path
                        d="M0,22 Q20,18 40,20 T80,16 T100,18 L100,30 L0,30 Z"
                        fill="url(#gradient3)"
                        className="opacity-20"
                      />
                      <defs>
                        <linearGradient id="gradient3" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Profile Card */}
              <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
                <h2 className="text-lg font-semibold text-white mb-6">Información Personal Editable</h2>
                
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
                        {uploadingFoto ? 'Subiendo...' : 'Subir Foto/Portada'}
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
                        {uploadingPortada ? 'Subiendo...' : 'Subir Foto/Portada'}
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
                      <label className="block text-text-secondary text-sm mb-2">Portada</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={usuario?.nombre || 'Admin Pérez'}
                          disabled
                          className="w-full px-4 py-3 bg-dark-base border border-dark-border rounded-lg text-text-primary opacity-60"
                        />
                        <button className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary-400">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-text-secondary text-sm mb-2">Teléfono</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editMode ? perfilEditado.telefono : (usuario?.telefono || '+57 321 4567890')}
                          onChange={(e) => setPerfilEditado({ ...perfilEditado, telefono: e.target.value })}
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
                      <label className="block text-text-secondary text-sm mb-2">Dirección</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editMode ? perfilEditado.direccion : (usuario?.direccion || 'Calle 10 # 5-20, Corinto, Cauca, Colombia')}
                          onChange={(e) => setPerfilEditado({ ...perfilEditado, direccion: e.target.value })}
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
            </div>

            {/* Right Column - Rifas & Compra */}
            <div className="space-y-6">
              {/* User Profile Mini */}
              <div className="bg-dark-card rounded-xl p-4 border border-dark-border flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center overflow-hidden">
                  {usuario?.fotoPerfil ? (
                    <img src={usuario.fotoPerfil} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl font-bold text-white">
                      {usuario?.nombre?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-white font-medium">{usuario?.nombre || 'Admin Pérez'}</p>
                  <p className="text-text-muted text-sm">{usuario?.email || 'admin@example.com'}</p>
                </div>
              </div>

              {/* Mis Rifas Compradas */}
              <div className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
                <div className="p-4 border-b border-dark-border">
                  <h3 className="text-lg font-semibold text-white">Mis Rifas Compradas</h3>
                </div>
                
                {/* Filter */}
                <div className="p-4 border-b border-dark-border">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Filter..."
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      className="w-full px-4 py-2 pl-10 bg-dark-base border border-dark-border rounded-lg text-text-primary text-sm focus:outline-none focus:border-primary-500"
                    />
                    <svg className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-dark-base">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-text-muted uppercase">Rifa</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-text-muted uppercase">Números</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-text-muted uppercase">Estado</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-text-muted uppercase">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border">
                      {rifasCompradas.length > 0 ? (
                        rifasCompradas.slice(0, 4).map((compra, index) => (
                          <tr key={compra._id || index} className="hover:bg-dark-base/50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-dark-elevated overflow-hidden">
                                  {compra.rifa?.imagen ? (
                                    <img src={compra.rifa.imagen} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                      <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                      </svg>
                                    </div>
                                  )}
                                </div>
                                <span className="text-text-primary text-sm">{compra.rifa?.nombre || 'Viaje Pro'}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-text-secondary text-sm">
                              {compra.numeros?.slice(0, 3).join(', ') || '023, 055, 088'}
                            </td>
                            <td className="px-4 py-3">
                              {getEstadoBadge(compra.rifa?.estado || (index === 0 ? 'activa' : index === 1 ? 'jugada' : index === 2 ? 'ganador' : 'perdedor'))}
                            </td>
                            <td className="px-4 py-3">
                              <button className="text-text-muted hover:text-primary-400 text-sm transition-colors">
                                Ver Detalles
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        // Datos de ejemplo si no hay compras
                        <>
                          <tr className="hover:bg-dark-base/50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-dark-elevated overflow-hidden">
                                  <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=100&h=100&fit=crop" alt="" className="w-full h-full object-cover" />
                                </div>
                                <span className="text-text-primary text-sm">Viaje Pro</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-text-secondary text-sm">023, 055, 088</td>
                            <td className="px-4 py-3">{getEstadoBadge('activa')}</td>
                            <td className="px-4 py-3">
                              <button className="text-text-muted hover:text-primary-400 text-sm transition-colors">Ver Detalles</button>
                            </td>
                          </tr>
                          <tr className="hover:bg-dark-base/50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-dark-elevated overflow-hidden">
                                  <img src="https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=100&h=100&fit=crop" alt="" className="w-full h-full object-cover" />
                                </div>
                                <span className="text-text-primary text-sm">Auto Sueño</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-text-secondary text-sm">023, 055, 088</td>
                            <td className="px-4 py-3">{getEstadoBadge('jugada')}</td>
                            <td className="px-4 py-3">
                              <button className="text-text-muted hover:text-primary-400 text-sm transition-colors">Ver Detalles</button>
                            </td>
                          </tr>
                          <tr className="hover:bg-dark-base/50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-dark-elevated overflow-hidden">
                                  <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=100&h=100&fit=crop" alt="" className="w-full h-full object-cover" />
                                </div>
                                <span className="text-text-primary text-sm">Viaje Pro</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-text-secondary text-sm">023, 055, 088</td>
                            <td className="px-4 py-3">{getEstadoBadge('ganador')}</td>
                            <td className="px-4 py-3">
                              <button className="text-text-muted hover:text-primary-400 text-sm transition-colors">Ver Detalles</button>
                            </td>
                          </tr>
                          <tr className="hover:bg-dark-base/50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-dark-elevated overflow-hidden">
                                  <img src="https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=100&h=100&fit=crop" alt="" className="w-full h-full object-cover" />
                                </div>
                                <span className="text-text-primary text-sm">Auto Sueño</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-text-secondary text-sm">023, 055, 088</td>
                            <td className="px-4 py-3">{getEstadoBadge('perdedor')}</td>
                            <td className="px-4 py-3">
                              <button className="text-text-muted hover:text-primary-400 text-sm transition-colors">Ver Detalles</button>
                            </td>
                          </tr>
                        </>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Compra de Tiquetes Flujo */}
              <div className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
                <div className="p-4 border-b border-dark-border">
                  <h3 className="text-lg font-semibold text-white">Compra de Tiquetes Flujo</h3>
                </div>
                
                {/* Steps */}
                <div className="p-4 border-b border-dark-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center text-sm font-medium">1</div>
                      <span className="text-text-secondary text-sm">Seleccionar Rifa</span>
                    </div>
                    <div className="flex-1 h-px bg-dark-border mx-4"></div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-dark-elevated text-text-muted flex items-center justify-center text-sm font-medium">2</div>
                      <span className="text-text-secondary text-sm">Ver Tabla de Números</span>
                    </div>
                    <div className="flex-1 h-px bg-dark-border mx-4"></div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-dark-elevated text-text-muted flex items-center justify-center text-sm font-medium">3</div>
                      <span className="text-text-secondary text-sm">Elegir Número Disponible</span>
                    </div>
                  </div>
                </div>

                {/* Rifas Disponibles */}
                <div className="p-4">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    {rifasDisponibles.length > 0 ? (
                      rifasDisponibles.slice(0, 2).map((rifa) => (
                        <div 
                          key={rifa._id}
                          onClick={() => setSelectedRifa(rifa)}
                          className={`cursor-pointer rounded-xl overflow-hidden border-2 transition-all ${
                            selectedRifa?._id === rifa._id 
                              ? 'border-primary-500' 
                              : 'border-dark-border hover:border-dark-border-hover'
                          }`}
                        >
                          <div className="h-24 bg-dark-elevated overflow-hidden">
                            {rifa.imagen ? (
                              <img src={rifa.imagen} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <svg className="w-8 h-8 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            )}
                          </div>
                          <div className="p-3">
                            <p className="text-text-primary text-sm font-medium truncate">{rifa.nombre}</p>
                            <p className="text-text-muted text-xs">${rifa.precio?.toLocaleString()}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      // Datos de ejemplo
                      <>
                        <div 
                          onClick={() => setSelectedRifa({ _id: '1', nombre: 'Super Viaje a Cartagena' })}
                          className={`cursor-pointer rounded-xl overflow-hidden border-2 transition-all ${
                            selectedRifa?._id === '1' 
                              ? 'border-primary-500' 
                              : 'border-dark-border hover:border-dark-border-hover'
                          }`}
                        >
                          <div className="h-24 bg-dark-elevated overflow-hidden">
                            <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&h=150&fit=crop" alt="" className="w-full h-full object-cover" />
                          </div>
                          <div className="p-3">
                            <p className="text-text-primary text-sm font-medium">Super Viaje a Cartagena</p>
                            <p className="text-text-muted text-xs">$250.000</p>
                          </div>
                        </div>
                        <div 
                          onClick={() => setSelectedRifa({ _id: '2', nombre: 'Moto X' })}
                          className={`cursor-pointer rounded-xl overflow-hidden border-2 transition-all ${
                            selectedRifa?._id === '2' 
                              ? 'border-primary-500' 
                              : 'border-dark-border hover:border-dark-border-hover'
                          }`}
                        >
                          <div className="h-24 bg-dark-elevated overflow-hidden">
                            <img src="https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=200&h=150&fit=crop" alt="" className="w-full h-full object-cover" />
                          </div>
                          <div className="p-3">
                            <p className="text-text-primary text-sm font-medium">Moto X</p>
                            <p className="text-text-muted text-xs">$150.000</p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Ver Tabla Buttons */}
                  <div className="flex gap-2 mb-4">
                    <button 
                      onClick={() => setShowTablaNumeros(!showTablaNumeros)}
                      className="flex-1 py-2 bg-dark-elevated hover:bg-dark-border text-text-primary rounded-lg text-sm transition-colors border border-dark-border"
                    >
                      Ver Tabla
                    </button>
                    <button 
                      onClick={() => setShowTablaNumeros(!showTablaNumeros)}
                      className="flex-1 py-2 bg-dark-elevated hover:bg-dark-border text-text-primary rounded-lg text-sm transition-colors border border-dark-border"
                    >
                      Ver Tabla
                    </button>
                  </div>

                  {/* Tabla de Números */}
                  {showTablaNumeros && (
                    <div className="mb-4">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded bg-emerald-500"></div>
                          <span className="text-text-secondary text-xs">Disponible</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded bg-red-500"></div>
                          <span className="text-text-secondary text-xs">Taken</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-10 gap-1">
                        {numerosTabla.map((item) => (
                          <button
                            key={item.numero}
                            onClick={() => item.estado === 'disponible' && toggleNumeroSeleccionado(item.numero)}
                            disabled={item.estado === 'tomado'}
                            className={`aspect-square rounded text-xs font-medium transition-all ${
                              numerosSeleccionados.includes(item.numero)
                                ? 'bg-primary-500 text-white'
                                : item.estado === 'disponible'
                                ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/40'
                                : 'bg-red-500/20 text-red-400 cursor-not-allowed'
                            }`}
                          >
                            {item.numero}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Números Seleccionados */}
                  {numerosSeleccionados.length > 0 && (
                    <div className="mb-4">
                      <p className="text-text-secondary text-sm mb-2">Elegir Número Disponible:</p>
                      <div className="flex flex-wrap gap-2">
                        {numerosSeleccionados.map((num) => (
                          <span key={num} className="px-3 py-1 bg-primary-500/20 text-primary-400 rounded-lg text-sm border border-primary-500/30">
                            {num}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Proceder a Pago */}
                  <div className="space-y-2">
                    <p className="text-text-secondary text-sm">Proceder a Pago</p>
                    <button className="w-full py-2 bg-dark-elevated hover:bg-dark-border text-text-primary rounded-lg text-sm transition-colors border border-dark-border">
                      PSE
                    </button>
                    <button className="w-full py-2 bg-dark-elevated hover:bg-dark-border text-text-primary rounded-lg text-sm transition-colors border border-dark-border">
                      Nequi
                    </button>
                    <button className="w-full py-2 bg-dark-elevated hover:bg-dark-border text-text-primary rounded-lg text-sm transition-colors border border-dark-border">
                      Tarjeta de Crédito
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardComprador;
