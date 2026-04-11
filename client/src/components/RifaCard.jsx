import { Link } from 'react-router-dom';
import { useState } from 'react';
import { TarjetaAnimada } from './TarjetaAnimada';
import { usuarioService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RifaCard = ({ rifa }) => {
  const { usuario } = useAuth();
  const [esFavorito, setEsFavorito] = useState(rifa.esFavorito || false);
  const [guardando, setGuardando] = useState(false);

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

  const getDaysUntilSorteo = () => {
    const now = new Date();
    const sorteo = new Date(rifa.fechaSorteo);
    const diffTime = sorteo - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const toggleFavorito = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!usuario) return;
    
    setGuardando(true);
    try {
      if (esFavorito) {
        await usuarioService.quitarFavorito(rifa._id);
      } else {
        await usuarioService.agregarFavorito(rifa._id);
      }
      setEsFavorito(!esFavorito);
    } catch (error) {
      console.error('Error toggling favorito:', error);
    } finally {
      setGuardando(false);
    }
  };

  const progreso = rifa.progresoVentas || 0;
  const diasRestantes = getDaysUntilSorteo();

  return (
    <TarjetaAnimada 
      variant="glass" 
      hoverEffect="lift" 
      padding="none"
      className="overflow-hidden group"
    >
      {/* Imagen con efecto zoom */}
      <div className="relative h-48 bg-dark-tertiary overflow-hidden">
        {rifa.imagen ? (
          <img
            src={rifa.imagen}
            alt={rifa.nombre}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-900/30 to-secondary-900/30">
            <svg className="w-16 h-16 text-primary-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          </div>
        )}
        
        {/* Overlay con gradiente en hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Badge de estado */}
        <div className="absolute top-3 right-3 transition-transform duration-300 group-hover:scale-110 flex gap-2">
          {rifa.destacada && (
            <span className="badge badge-warning animate-pulse-glow">
              ⭐ Destacada
            </span>
          )}
          {usuario && (
            <button
              onClick={toggleFavorito}
              disabled={guardando}
              className={`p-2 rounded-full transition-all duration-300 ${
                esFavorito 
                  ? 'bg-red-500/80 text-white' 
                  : 'bg-black/40 text-white hover:bg-black/60'
              }`}
            >
              <svg className="w-4 h-4" fill={esFavorito ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          )}
        </div>

        {/* Progreso overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-3 py-2 backdrop-blur-sm">
          <div className="flex justify-between text-white text-xs mb-1">
            <span>{progreso}% vendido</span>
            <span className="font-semibold">{formatPrice(rifa.precioNumero)}/número</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full progress-bar"
              style={{ width: `${progreso}%` }}
            />
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="p-4">
        <h3 className="font-bold text-lg text-text-primary mb-2 line-clamp-2 group-hover:text-primary-400 transition-colors duration-300">
          {rifa.nombre}
        </h3>

        <div className="flex items-center gap-2 text-sm text-text-muted mb-3">
          <svg className="w-4 h-4 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <span>{rifa.loteria}</span>
        </div>

        <div className="flex items-center gap-4 text-sm mb-4">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-text-secondary">{formatDate(rifa.fechaSorteo)}</span>
          </div>
          <div className={`flex items-center gap-1 transition-colors duration-300 ${diasRestantes <= 3 ? 'text-red-400' : 'text-text-secondary'}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{diasRestantes > 0 ? `${diasRestantes} días` : '¡Hoy!'}</span>
          </div>
        </div>

        {/* Creador */}
        {rifa.creador && (
          <div className="flex items-center gap-2 mb-4 pb-4 border-b border-dark-border">
            <div className="w-6 h-6 bg-dark-tertiary rounded-full overflow-hidden transition-transform duration-300 group-hover:scale-110">
              {rifa.creador.fotoPerfil ? (
                <img src={rifa.creador.fotoPerfil} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs flex items-center justify-center h-full font-semibold text-text-muted">
                  {rifa.creador.nombre?.charAt(0)}
                </span>
              )}
            </div>
            <span className="text-sm text-text-muted">{rifa.creador.nombre}</span>
          </div>
        )}

        {/* Botón con efecto */}
        <Link
          to={`/rifa/${rifa._id}`}
          className="btn-primary block w-full py-3 text-center font-semibold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/30 active:scale-[0.98]"
        >
          <span className="flex items-center justify-center gap-2">
            Ver Rifa
            <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </span>
        </Link>
      </div>
    </TarjetaAnimada>
  );
};

export default RifaCard;
