import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { rifaService } from '../../services/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { BuscadorAnimado } from '../../components/BuscadorAnimado';
import { TarjetaAnimada } from '../../components/TarjetaAnimada';

const RifasPage = () => {
  const [rifas, setRifas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todas');

  useEffect(() => {
    cargarRifas();
  }, []);

  const cargarRifas = async () => {
    try {
      setLoading(true);
      const response = await rifaService.listar({ limit: 100 });
      setRifas(response.data.rifas || []);
    } catch (error) {
      console.error('Error cargando rifas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccionRifa = async (id, accion) => {
    try {
      if (accion === 'aprobar') {
        await rifaService.aprobar(id);
      } else if (accion === 'rechazar') {
        await rifaService.rechazar(id);
      } else if (accion === 'eliminar') {
        if (window.confirm('¿Estás seguro de eliminar esta rifa?')) {
          await rifaService.eliminar(id);
        }
      }
      cargarRifas();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al realizar la acción');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  const rifasFiltradas = rifas.filter(rifa => {
    const coincideBusqueda = rifa.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
                            rifa.creador?.nombre?.toLowerCase().includes(busqueda.toLowerCase());
    const coincideEstado = filtroEstado === 'todas' || rifa.estado === filtroEstado;
    return coincideBusqueda && coincideEstado;
  });

  const getEstadoColor = (estado) => {
    const colores = {
      activa: 'bg-green-500/20 text-green-400 border-green-500/30',
      pendiente: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'en espera': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      rechazada: 'bg-red-500/20 text-red-400 border-red-500/30',
      jugada: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    };
    return colores[estado] || colores.pendiente;
  };

  return (
    <div className="min-h-screen bg-dark-base flex">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-dark-secondary/50 backdrop-blur-md border-b border-dark-border sticky top-0 z-30">
          <div className="px-8 py-5">
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              GESTIÓN DE RIFAS
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Administrar todas las rifas del sistema
            </p>
          </div>
        </header>

        <main className="p-8">
          {/* Buscador y Filtros */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 max-w-md">
              <BuscadorAnimado
                value={busqueda}
                onChange={setBusqueda}
                placeholder="Buscar rifas por nombre o creador..."
                variant="modern"
                size="md"
              />
            </div>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="px-4 py-3 bg-dark-card border border-dark-border rounded-xl text-text-primary focus:outline-none focus:border-primary-500"
            >
              <option value="todas">Todas las rifas</option>
              <option value="activa">Activas</option>
              <option value="pendiente">Pendientes</option>
              <option value="en espera">En Espera</option>
              <option value="rechazada">Rechazadas</option>
              <option value="jugada">Jugadas</option>
            </select>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            {['activa', 'pendiente', 'en espera', 'rechazada', 'jugada'].map(estado => {
              const count = rifas.filter(r => r.estado === estado).length;
              return (
                <div key={estado} className="bg-dark-card/80 backdrop-blur-sm rounded-xl p-4 border border-dark-border">
                  <p className="text-xs text-text-secondary uppercase">{estado}</p>
                  <p className={`text-xl font-bold ${getEstadoColor(estado).split(' ')[1]}`}>
                    {count}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Grid de Rifas */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-64 bg-dark-card rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {rifasFiltradas.map((rifa) => (
                <TarjetaAnimada
                  key={rifa._id}
                  variant="glass"
                  hoverEffect="lift"
                  className="overflow-hidden"
                >
                  {/* Imagen */}
                  <div className="relative h-40 bg-dark-tertiary overflow-hidden">
                    {rifa.imagen ? (
                      <img
                        src={rifa.imagen}
                        alt={rifa.nombre}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-900/30 to-secondary-900/30">
                        <svg className="w-12 h-12 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                        </svg>
                      </div>
                    )}
                    <span className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium border ${getEstadoColor(rifa.estado)}`}>
                      {rifa.estado}
                    </span>
                  </div>

                  {/* Contenido */}
                  <div className="p-4">
                    <h3 className="font-bold text-text-primary mb-1 line-clamp-1">{rifa.nombre}</h3>
                    <p className="text-sm text-text-secondary mb-2">{rifa.creador?.nombre}</p>
                    
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-medium text-primary-400">
                        {formatPrice(rifa.precioNumero)}
                      </span>
                      <span className="text-xs text-text-muted">
                        {rifa.ventasTotales || 0} vendidos
                      </span>
                    </div>

                    {/* Acciones */}
                    <div className="flex gap-2">
                      <Link
                        to={`/rifa/${rifa._id}`}
                        className="flex-1 py-2 bg-primary-500/20 text-primary-400 text-center text-sm font-medium rounded-lg hover:bg-primary-500/30 transition"
                      >
                        Ver
                      </Link>
                      {rifa.estado === 'pendiente' && (
                        <>
                          <button
                            onClick={() => handleAccionRifa(rifa._id, 'aprobar')}
                            className="px-3 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleAccionRifa(rifa._id, 'rechazar')}
                            className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleAccionRifa(rifa._id, 'eliminar')}
                        className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </TarjetaAnimada>
              ))}
            </div>
          )}

          {!loading && rifasFiltradas.length === 0 && (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-text-muted mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-text-secondary">No se encontraron rifas</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default RifasPage;
