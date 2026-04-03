import { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogoPrincipal } from './LogoAnimado';

const Header = () => {
  const { usuario, logout, isAuthenticated } = useAuth();
  const history = useHistory();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    history.push('/');
  };

  const getDashboardLink = () => {
    if (!usuario) return '/';
    switch (usuario.rol) {
      case 'superadmin':
        return '/admin';
      case 'creador':
        return '/creador';
      default:
        return '/comprador';
    }
  };

  return (
    <header className="bg-dark-secondary/80 backdrop-blur-md border-b border-dark-border sticky top-0 z-40">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo animado */}
          <Link to="/" className="flex items-center gap-2">
            <LogoPrincipal size="md" animationVariant="scale" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-text-secondary hover:text-primary-400 font-medium transition">
              Inicio
            </Link>
            <Link to="/rifas" className="text-text-secondary hover:text-primary-400 font-medium transition">
              Rifas
            </Link>
            
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-dark-tertiary transition"
                >
                  <div className="w-8 h-8 bg-dark-tertiary rounded-full flex items-center justify-center">
                    {usuario.fotoPerfil ? (
                      <img src={usuario.fotoPerfil} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <span className="text-primary-400 font-semibold">
                        {usuario.nombre.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="font-medium text-text-primary">{usuario.nombre}</span>
                  <svg className={`w-5 h-5 text-text-secondary transition ${userMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-dark-card border border-dark-border rounded-lg shadow-lg py-2 animate-fadeIn">
                    <Link
                      to={getDashboardLink()}
                      className="block px-4 py-2 text-text-primary hover:bg-dark-tertiary"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Mi Panel
                    </Link>
                    <Link
                      to="/comprador/mis-rifas"
                      className="block px-4 py-2 text-text-primary hover:bg-dark-tertiary"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Mis Rifas
                    </Link>
                    <hr className="my-2 border-dark-border" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-red-400 hover:bg-dark-tertiary"
                    >
                      Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-primary-400 hover:text-primary-300 font-medium"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/registro"
                  className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-400 font-medium transition"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-dark-tertiary"
          >
            <svg className="w-6 h-6 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t border-dark-border animate-fadeIn">
            <div className="flex flex-col gap-2">
              <Link to="/" className="px-4 py-2 text-text-secondary hover:bg-dark-tertiary rounded-lg">
                Inicio
              </Link>
              <Link to="/rifas" className="px-4 py-2 text-text-secondary hover:bg-dark-tertiary rounded-lg">
                Rifas
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to={getDashboardLink()} className="px-4 py-2 text-text-secondary hover:bg-dark-tertiary rounded-lg">
                    Mi Panel
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-left text-red-400 hover:bg-dark-tertiary rounded-lg"
                  >
                    Cerrar Sesión
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-primary-400 hover:bg-dark-tertiary rounded-lg">
                    Iniciar Sesión
                  </Link>
                  <Link to="/registro" className="px-4 py-2 bg-primary-500 text-white rounded-lg text-center">
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
