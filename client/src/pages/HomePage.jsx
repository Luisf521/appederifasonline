import { useState, useEffect } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { rifaService } from '../services/api';
import RifaCard from '../components/RifaCard';

const HomePage = () => {
  const [rifasDestacadas, setRifasDestacadas] = useState([]);
  const [rifasPopulares, setRifasPopulares] = useState([]);
  const [rifasProximas, setRifasProximas] = useState([]);
  const [rifasRecientes, setRifasRecientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [mostrarResultados, setMostrarResultados] = useState(false);
  const history = useHistory();

  useEffect(() => {
    cargarRifas();
  }, []);

  const cargarRifas = async () => {
    try {
      setLoading(true);
      const [destacadas, populares, proximas, recientes] = await Promise.all([
        rifaService.destacadas(),
        rifaService.masVendidas(),
        rifaService.proximas(),
        rifaService.recientes()
      ]);
      setRifasDestacadas(destacadas.data.rifas);
      setRifasPopulares(populares.data.rifas);
      setRifasProximas(proximas.data.rifas);
      setRifasRecientes(recientes.data.rifas);
    } catch (error) {
      console.error('Error cargando rifas:', error);
    } finally {
      setLoading(false);
    }
  };

  const buscarRifas = async (termino) => {
    if (!termino.trim()) {
      setResultadosBusqueda([]);
      setMostrarResultados(false);
      return;
    }

    setBuscando(true);
    try {
      const response = await rifaService.listar({ 
        busqueda: termino, 
        estado: 'activa',
        limit: 10
      });
      setResultadosBusqueda(response.data.rifas || []);
      setMostrarResultados(true);
    } catch (error) {
      console.error('Error en búsqueda:', error);
      setResultadosBusqueda([]);
    } finally {
      setBuscando(false);
    }
  };

  const handleBusquedaChange = (e) => {
    const valor = e.target.value;
    setBusqueda(valor);
    
    if (valor.length >= 2) {
      buscarRifas(valor);
    } else {
      setResultadosBusqueda([]);
      setMostrarResultados(false);
    }
  };

  const handleBusqueda = (e) => {
    e.preventDefault();
    if (busqueda.trim()) {
      history.push(`/rifas?busqueda=${encodeURIComponent(busqueda)}&estado=activa`);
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

  const cerrarResultados = () => {
    setMostrarResultados(false);
    setBusqueda('');
    setResultadosBusqueda([]);
  };

  // Iconos SVG para las estadísticas
  const Icons = {
    Ticket: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
        <path d="M9 9h.01" />
        <path d="M15 9h.01" />
        <path d="M9 13h6" />
      </svg>
    ),
    Users: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    Trophy: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    ),
    Shield: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
    Play: () => (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8 5v14l11-7z" />
      </svg>
    ),
    Lightning: () => (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
    CreditCard: () => (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect width="20" height="14" x="2" y="5" rx="2" />
        <line x1="2" x2="22" y1="10" y2="10" />
      </svg>
    ),
    Plus: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M5 12h14" />
        <path d="M12 5v14" />
      </svg>
    ),
    ChevronRight: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m9 18 6-6-6-6" />
      </svg>
    ),
    Search: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    )
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c]" id="main-content">
      {/* Hero Section - Diseño Futurista */}
      <section className="relative min-h-[600px] overflow-hidden">
        {/* Fondo con gradiente */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0f1c] via-[#0f172a] to-[#0a0f1c]">
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: `linear-gradient(rgba(99, 102, 241, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(99, 102, 241, 0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }} />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-cyan-900/20" />
        </div>

        {/* Elementos decorativos flotantes - Lado Izquierdo */}
        <div className="absolute left-4 md:left-10 top-1/4 hidden lg:block">
          {/* Ticket principal con glow cian/magenta */}
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500/30 to-purple-500/30 rounded-2xl blur-xl" />
            <div className="relative w-24 h-32 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-600/20 border border-cyan-400/40 flex items-center justify-center transform -rotate-12">
              <Icons.Play />
            </div>
          </div>
          
          {/* Ticket secundario */}
          <div className="relative mt-8 ml-12">
            <div className="w-20 h-28 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-600/20 border border-purple-400/40 flex items-center justify-center transform rotate-6">
              <span className="text-purple-400 text-2xl">🎫</span>
            </div>
          </div>
          
          {/* Ticket terciario */}
          <div className="relative mt-4 ml-4">
            <div className="w-16 h-24 rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-400/30 flex items-center justify-center transform -rotate-6 opacity-60" />
          </div>
        </div>

        {/* Elementos decorativos flotantes - Lado Derecho */}
        <div className="absolute right-4 md:right-10 top-1/4 hidden lg:block">
          {/* Escudo superior */}
          <div className="relative">
            <div className="absolute -inset-4 bg-cyan-500/20 rounded-full blur-xl" />
            <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500/30 to-cyan-700/30 border border-cyan-400/50 flex items-center justify-center">
              <Icons.Shield />
            </div>
          </div>
          
          {/* Badge/Moneda */}
          <div className="relative mt-8 mr-12">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-700/80 to-gray-900/80 border border-gray-500/50 flex items-center justify-center">
              <span className="text-3xl">👑</span>
            </div>
          </div>
          
          {/* Escudo inferior */}
          <div className="relative mt-4 ml-8">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500/20 to-cyan-700/20 border border-cyan-400/40 flex items-center justify-center">
              <Icons.Shield />
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
          {/* Título principal */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 animate-fadeInUp">
            <span className="text-white">¡Participa y Gana con</span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
              App2Rifas!
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-400 mb-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            La plataforma más segura y confiable para comprar y crear rifas
            <br />
            online
          </p>

          {/* Barra de búsqueda moderna */}
          <form onSubmit={handleBusqueda} className="max-w-xl mx-auto mb-6 animate-fadeInUp relative" style={{ animationDelay: '0.2s' }}>
            <div className="relative">
              <input
                type="text"
                value={busqueda}
                onChange={handleBusquedaChange}
                placeholder="Buscar Rifas, Loterías o Creadores..."
                className="w-full px-6 py-4 bg-slate-800/80 border border-slate-700 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 backdrop-blur-sm pr-14"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
              >
                {buscando ? (
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <Icons.Search />
                )}
              </button>
            </div>
          </form>

          {/* Resultados de búsqueda en Cards */}
          {mostrarResultados && (
            <div className="max-w-6xl mx-auto animate-fadeInUp mb-12">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  Resultados de búsqueda <span className="text-purple-400">({resultadosBusqueda.length})</span>
                </h3>
                <button
                  onClick={cerrarResultados}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-gray-300 hover:text-white rounded-lg transition-all border border-slate-700"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cerrar
                </button>
              </div>
              
              {resultadosBusqueda.length === 0 ? (
                <div className="bg-slate-800/95 backdrop-blur-md rounded-2xl border border-slate-700 p-8 text-center">
                  <svg className="w-16 h-16 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-gray-400 text-lg">No se encontraron rifas con ese criterio</p>
                  <p className="text-gray-500 text-sm mt-2">Intenta con otro término de búsqueda</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {resultadosBusqueda.map((rifa) => (
                      <div 
                        key={rifa._id}
                        className="group bg-slate-800/95 backdrop-blur-md rounded-2xl border border-slate-700 overflow-hidden hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-300"
                      >
                        {/* Imagen de la rifa */}
                        <div className="relative h-40 overflow-hidden">
                          {rifa.imagen ? (
                            <img 
                              src={rifa.imagen} 
                              alt={rifa.nombre} 
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                              <svg className="w-16 h-16 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                              </svg>
                            </div>
                          )}
                          {/* Badge de lotería */}
                          <div className="absolute top-3 left-3">
                            <span className="px-3 py-1 bg-purple-600/90 text-white text-xs font-medium rounded-full">
                              {rifa.loteria}
                            </span>
                          </div>
                          {/* Badge de disponibles */}
                          <div className="absolute top-3 right-3">
                            <span className="px-3 py-1 bg-green-600/90 text-white text-xs font-medium rounded-full">
                              {rifa.numerosDisponibles || 0} disp.
                            </span>
                          </div>
                        </div>

                        {/* Contenido de la card */}
                        <div className="p-5">
                          {/* Nombre */}
                          <h4 className="text-white font-bold text-lg mb-2 line-clamp-2 group-hover:text-purple-400 transition-colors">
                            {rifa.nombre}
                          </h4>

                          {/* Creador */}
                          {rifa.creador?.nombre && (
                            <p className="text-gray-400 text-sm mb-3 flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              Por {rifa.creador.nombre}
                            </p>
                          )}

                          {/* Precio destacado */}
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <p className="text-gray-500 text-xs">Precio por número</p>
                              <p className="text-green-400 font-bold text-xl">{formatPrice(rifa.precioNumero)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-gray-500 text-xs">Sorteo</p>
                              <p className="text-cyan-400 font-medium text-sm">{formatDate(rifa.fechaSorteo)}</p>
                            </div>
                          </div>

                          {/* Barra de progreso */}
                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs text-gray-400">Progreso de ventas</span>
                              <span className="text-xs text-purple-400 font-medium">{rifa.progresoVentas || 0}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                                style={{ width: `${rifa.progresoVentas || 0}%` }}
                              />
                            </div>
                          </div>

                          {/* Botón Comprar */}
                          <Link
                            to={`/rifa/${rifa._id}`}
                            className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transform hover:-translate-y-0.5"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Comprar Ahora
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Botón ver todos los resultados */}
                  <div className="mt-8 text-center">
                    <Link
                      to={`/rifas?busqueda=${encodeURIComponent(busqueda)}&estado=activa`}
                      className="inline-flex items-center gap-2 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all border border-slate-700 hover:border-purple-500/50"
                    >
                      Ver todos los resultados
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </Link>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Estadísticas */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
            {[
              { valor: '500+', label: 'Activos', icon: Icons.Ticket, color: 'from-green-500/20 to-green-700/20', borderColor: 'border-green-500/30', textColor: 'text-green-400' },
              { valor: '10K+', label: 'Usuarios', icon: Icons.Users, color: 'from-purple-500/20 to-purple-700/20', borderColor: 'border-purple-500/30', textColor: 'text-purple-400' },
              { valor: '$50M+', label: 'Premios', icon: Icons.Trophy, color: 'from-pink-500/20 to-pink-700/20', borderColor: 'border-pink-500/30', textColor: 'text-pink-400' },
              { valor: '100%', label: 'Seguro', icon: Icons.Shield, color: 'from-cyan-500/20 to-cyan-700/20', borderColor: 'border-cyan-500/30', textColor: 'text-cyan-400' },
            ].map((stat, index) => (
              <div
                key={index}
                className={`bg-gradient-to-br ${stat.color} ${stat.borderColor} border rounded-2xl p-4 backdrop-blur-sm transition-all duration-300 hover:scale-105`}
              >
                <div className={`text-2xl md:text-3xl font-bold ${stat.textColor} mb-1`}>{stat.valor}</div>
                <div className={`flex items-center justify-center gap-1 text-sm ${stat.textColor}/80`}>
                  <stat.icon />
                  <span>{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sección CTA - ¿Quieres crear tu propia rifa? */}
      <section className="relative py-16 bg-[#0d1220] border-y border-slate-800/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 animate-fadeInUp">
            ¿Quieres crear tu propia rifa?
          </h2>
          <p className="text-gray-400 mb-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            Unete a múns de creadores que ya están yrazón App2Rifas para organizar sus loterías.
            <br />
            Es fácil, rápido y seguro.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            <Link
              to="/registro?rol=creador"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-full hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg shadow-purple-500/25"
            >
              <Icons.Plus />
              Crear Rifa Gratis
            </Link>
            <Link
              to="/como-funciona"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-800/80 border border-slate-600 text-white font-medium rounded-full hover:bg-slate-700/80 transition-all duration-300"
            >
              ¿Cómo funciona?
              <Icons.ChevronRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Sección de Beneficios - ¿Por qué elegir App2Rifas? */}
      <section className="relative py-16 bg-[#0a0f1c]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-white mb-12 animate-fadeInUp">
            ¿Por qué elegir App2Rifas?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Icons.Shield,
                title: '100% Seguro',
                description: 'Todas las transacciones están protegidas y los números vendidos con exclusivos.',
                color: 'cyan',
                gradient: 'from-cyan-500/20 to-cyan-700/20',
                borderColor: 'border-cyan-500/30',
                iconBg: 'bg-cyan-500/20',
                iconColor: 'text-cyan-400'
              },
              {
                icon: Icons.Lightning,
                title: 'Rápido y Fácil',
                description: 'Comete las transacciones más rápidas y sediar tu tiquete digital al instante.',
                color: 'purple',
                gradient: 'from-purple-500/20 to-purple-700/20',
                borderColor: 'border-purple-500/30',
                iconBg: 'bg-purple-500/20',
                iconColor: 'text-purple-400'
              },
              {
                icon: Icons.CreditCard,
                title: 'Múltiples Pagos',
                description: 'Accoplasse Nequi, Daviplata, tangles de crédito/débito y transferencias.',
                color: 'green',
                gradient: 'from-green-500/20 to-green-700/20',
                borderColor: 'border-green-500/30',
                iconBg: 'bg-green-500/20',
                iconColor: 'text-green-400'
              },
            ].map((beneficio, index) => (
              <div
                key={index}
                className={`group bg-gradient-to-br ${beneficio.gradient} ${beneficio.borderColor} border rounded-2xl p-6 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-xl`}
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <div className={`w-14 h-14 ${beneficio.iconBg} ${beneficio.iconColor} rounded-2xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110`}>
                  <beneficio.icon />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{beneficio.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {beneficio.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rifas Destacadas */}
      {rifasDestacadas.length > 0 && (
        <section className="py-16 bg-[#0d1220]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="text-2xl">⭐</span>
                <h2 className="text-2xl md:text-3xl font-bold text-white">Rifas Destacadas</h2>
              </div>
              <Link to="/rifas?destacadas=true" className="text-purple-400 hover:text-purple-300 font-medium transition">
                Ver todas →
              </Link>
            </div>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="loader"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {rifasDestacadas.map((rifa) => (
                  <RifaCard key={rifa._id} rifa={rifa} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Rifas Más Vendidas */}
      {rifasPopulares.length > 0 && (
        <section className="py-16 bg-[#0a0f1c]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🔥</span>
                <h2 className="text-2xl md:text-3xl font-bold text-white">Más Vendidas</h2>
              </div>
              <Link to="/rifas?ordenar=ventas" className="text-purple-400 hover:text-purple-300 font-medium transition">
                Ver todas →
              </Link>
            </div>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="loader"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {rifasPopulares.map((rifa) => (
                  <RifaCard key={rifa._id} rifa={rifa} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Rifas Próximas */}
      {rifasProximas.length > 0 && (
        <section className="py-16 bg-[#0d1220]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="text-2xl">⏰</span>
                <h2 className="text-2xl md:text-3xl font-bold text-white">Próximas a Sortear</h2>
              </div>
              <Link to="/rifas?ordenar=fechaSorteo" className="text-purple-400 hover:text-purple-300 font-medium transition">
                Ver todas →
              </Link>
            </div>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="loader"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {rifasProximas.map((rifa) => (
                  <RifaCard key={rifa._id} rifa={rifa} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Rifas Recientes */}
      {rifasRecientes.length > 0 && (
        <section className="py-16 bg-[#0a0f1c]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="text-2xl">✨</span>
                <h2 className="text-2xl md:text-3xl font-bold text-white">Recién Creadas</h2>
              </div>
              <Link to="/rifas?ordenar=-fechaCreacion" className="text-purple-400 hover:text-purple-300 font-medium transition">
                Ver todas →
              </Link>
            </div>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="loader"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {rifasRecientes.map((rifa) => (
                  <RifaCard key={rifa._id} rifa={rifa} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
