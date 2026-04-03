import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { rifaService } from '../services/api';
import RifaCard from '../components/RifaCard';
import { BuscadorAnimado } from '../components/BuscadorAnimado';
import { TarjetaAnimada } from '../components/TarjetaAnimada';
import { BotonAnimado } from '../components/BotonAnimado';

const HomePage = () => {
  const [rifasDestacadas, setRifasDestacadas] = useState([]);
  const [rifasPopulares, setRifasPopulares] = useState([]);
  const [rifasProximas, setRifasProximas] = useState([]);
  const [rifasRecientes, setRifasRecientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('activa');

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

  const handleBusqueda = (e) => {
    e.preventDefault();
    if (busqueda.trim()) {
      window.location.href = `/rifas?busqueda=${encodeURIComponent(busqueda)}&estado=${filtroEstado}`;
    }
  };

  return (
    <div className="min-h-screen" id="main-content">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-700 text-white py-20 overflow-hidden">
        {/* Patrón de fondo animado */}
        <div className="absolute inset-0 opacity-10 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary-400 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 animate-fadeInUp">
              ¡Participa y Gana con{' '}
              <span className="bg-gradient-to-r from-yellow-300 to-yellow-400 bg-clip-text text-transparent text-gradient-animated">
                App2Rifas!
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
              La plataforma más segura y confiable para comprar y crear rifas online
            </p>

            {/* Barra de búsqueda animada */}
            <form onSubmit={handleBusqueda} className="max-w-2xl mx-auto animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
              <div className="bg-white/95 backdrop-blur-md rounded-2xl p-2 shadow-2xl flex flex-col md:flex-row gap-2 transition-all duration-300 hover:shadow-3xl">
                <div className="flex-1">
                  <BuscadorAnimado
                    value={busqueda}
                    onChange={setBusqueda}
                    placeholder="Buscar rifas o tablas..."
                    variant="modern"
                    size="md"
                    showClear={true}
                    onSearch={handleBusqueda}
                  />
                </div>
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="px-4 py-3 text-gray-800 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 md:w-48 transition-all duration-300 hover:border-primary-300"
                >
                  <option value="activa">Disponibles</option>
                  <option value="jugada">Jugadas</option>
                  <option value="todas">Todas</option>
                </select>
                <BotonAnimado
                  type="submit"
                  variant="gradient"
                  size="md"
                  className="md:w-auto"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Buscar
                </BotonAnimado>
              </div>
            </form>
          </div>

          {/* Stats con animación stagger */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
            {[
              { valor: '500+', label: 'Rifas Activas', emoji: '🎫' },
              { valor: '10K+', label: 'Usuarios', emoji: '👥' },
              { valor: '$50M+', label: 'Premios', emoji: '💰' },
              { valor: '100%', label: 'Seguro', emoji: '🛡️' },
            ].map((stat, index) => (
              <TarjetaAnimada
                key={index}
                variant="glass"
                hoverEffect="scale"
                padding="md"
                className="text-center bg-white/10 backdrop-blur-sm border-white/20"
              >
                <div className="text-3xl md:text-4xl font-bold text-yellow-300 mb-1">{stat.valor}</div>
                <div className="text-primary-200 flex items-center justify-center gap-1">
                  <span>{stat.emoji}</span>
                  <span>{stat.label}</span>
                </div>
              </TarjetaAnimada>
            ))}
          </div>
        </div>
      </section>

      {/* Rifas Destacadas */}
      {rifasDestacadas.length > 0 && (
        <section className="py-16 bg-dark-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="text-3xl">⭐</span>
                <h2 className="text-2xl md:text-3xl font-bold text-text-heading">Rifas Destacadas</h2>
              </div>
              <Link to="/rifas?destacadas=true" className="text-primary-400 hover:text-primary-300 font-medium">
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
        <section className="py-16 bg-dark-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🔥</span>
                <h2 className="text-2xl md:text-3xl font-bold text-text-heading">Más Vendidas</h2>
              </div>
              <Link to="/rifas?ordenar=ventas" className="text-primary-400 hover:text-primary-300 font-medium">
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
        <section className="py-16 bg-dark-secondary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="text-3xl">⏰</span>
                <h2 className="text-2xl md:text-3xl font-bold text-text-heading">Próximas a Sortear</h2>
              </div>
              <Link to="/rifas?ordenar=fechaSorteo" className="text-primary-400 hover:text-primary-300 font-medium">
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
        <section className="py-16 bg-dark-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="text-3xl">✨</span>
                <h2 className="text-2xl md:text-3xl font-bold text-text-heading">Recién Creadas</h2>
              </div>
              <Link to="/rifas?ordenar=-fechaCreacion" className="text-primary-400 hover:text-primary-300 font-medium">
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

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-gray-800 text-white relative overflow-hidden">
        {/* Decoración */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-500 via-transparent to-transparent"></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 animate-fadeInUp">
            ¿Quieres crear tu propia rifa?
          </h2>
          <p className="text-xl text-gray-300 mb-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            Únete a miles de creadores que ya están usando App2Rifas para organizar sus sorteos.
            Es fácil, rápido y seguro.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            <Link
              to="/registro?rol=creador"
              className="btn-gradient-animated px-8 py-4 font-semibold rounded-xl inline-flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Crear Rifa Gratis
            </Link>
            <Link
              to="/como-funciona"
              className="btn-outline px-8 py-4 font-semibold rounded-xl inline-flex items-center justify-center gap-2"
            >
              ¿Cómo funciona?
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="py-16 bg-dark-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-text-heading mb-12 animate-fadeInUp">
            ¿Por qué elegir App2Rifas?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
                title: '100% Seguro',
                description: 'Todas las transacciones están protegidas y los números vendidos son exclusivos.',
                color: 'primary',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                ),
                title: 'Rápido y Fácil',
                description: 'Compra tus números en segundos y recibe tu tiquete digital al instante.',
                color: 'secondary',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                ),
                title: 'Múltiples Pagos',
                description: 'Aceptamos Nequi, Daviplata, tarjetas de crédito/débito y transferencias.',
                color: 'accent',
              },
            ].map((beneficio, index) => (
              <TarjetaAnimada
                key={index}
                variant="glow"
                hoverEffect="lift"
                padding="lg"
                className={`stagger-item text-center bg-gradient-to-br from-dark-card to-dark-secondary border-${beneficio.color}-500/20`}
              >
                <div className={`w-16 h-16 bg-${beneficio.color}-900/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-transform duration-300 hover:scale-110 hover:rotate-6`}>
                  <div className={`text-${beneficio.color}-400`}>
                    {beneficio.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-text-primary mb-2">{beneficio.title}</h3>
                <p className="text-text-secondary">
                  {beneficio.description}
                </p>
              </TarjetaAnimada>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
