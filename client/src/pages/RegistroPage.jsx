import { useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegistroPage = () => {
  const history = useHistory();
  const location = useLocation();
  const { registro } = useAuth();
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmarPassword: '',
    telefono: '',
    rol: 'comprador'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Obtener rol de la URL si existe
  useState(() => {
    const params = new URLSearchParams(location.search);
    const rolParam = params.get('rol');
    if (rolParam === 'creador') {
      setFormData(prev => ({ ...prev, rol: 'creador' }));
    }
  }, [location.search]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validaciones
    if (formData.password !== formData.confirmarPassword) {
      setError('Las contraseñas no coinciden');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      setLoading(false);
      return;
    }

    const result = await registro({
      nombre: formData.nombre,
      email: formData.email,
      password: formData.password,
      telefono: formData.telefono,
      rol: formData.rol
    });

    if (result.success) {
      history.push(formData.rol === 'creador' ? '/creador' : '/comprador');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-dark-primary flex items-center justify-center py-12 px-4">
      <div className="max-w-lg w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="bg-gradient-to-br from-primary-500 to-secondary-600 p-2 rounded-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
              App2Rifas
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-text-heading">¡Crea tu cuenta!</h1>
          <p className="text-text-secondary mt-2">Únete a miles de usuarios en App2Rifas</p>
        </div>

        {/* Form */}
        <div className="bg-dark-card rounded-2xl shadow-xl p-8 border border-dark-border">
          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Selector de rol */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-3">
                ¿Cómo quieres usar App2Rifas?
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label
                  className={`relative flex flex-col items-center p-4 border-2 rounded-xl cursor-pointer transition ${
                    formData.rol === 'comprador'
                      ? 'border-primary-500 bg-primary-900/20'
                      : 'border-dark-border hover:border-dark-hover'
                  }`}
                >
                  <input
                    type="radio"
                    name="rol"
                    value="comprador"
                    checked={formData.rol === 'comprador'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <svg className={`w-8 h-8 mb-2 ${formData.rol === 'comprador' ? 'text-primary-400' : 'text-text-muted'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span className={`font-medium ${formData.rol === 'comprador' ? 'text-primary-400' : 'text-text-primary'}`}>
                    Comprador
                  </span>
                  <span className="text-xs text-text-muted mt-1">Participar en rifas</span>
                </label>
                <label
                  className={`relative flex flex-col items-center p-4 border-2 rounded-xl cursor-pointer transition ${
                    formData.rol === 'creador'
                      ? 'border-secondary-500 bg-secondary-900/20'
                      : 'border-dark-border hover:border-dark-hover'
                  }`}
                >
                  <input
                    type="radio"
                    name="rol"
                    value="creador"
                    checked={formData.rol === 'creador'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <svg className={`w-8 h-8 mb-2 ${formData.rol === 'creador' ? 'text-secondary-400' : 'text-text-muted'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span className={`font-medium ${formData.rol === 'creador' ? 'text-secondary-400' : 'text-text-primary'}`}>
                    Creador
                  </span>
                  <span className="text-xs text-text-muted mt-1">Crear mis propias rifas</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="nombre" className="block text-sm font-medium text-text-primary mb-2">
                Nombre Completo
              </label>
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Tu nombre completo"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-dark-secondary border border-dark-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-text-primary"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-2">
                Correo Electrónico
              </label>
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="tu@email.com"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-dark-secondary border border-dark-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-text-primary"
                />
              </div>
            </div>

            <div>
              <label htmlFor="telefono" className="block text-sm font-medium text-text-primary mb-2">
                Teléfono (Opcional)
              </label>
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="300 123 4567"
                  className="w-full pl-12 pr-4 py-3 bg-dark-secondary border border-dark-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-text-primary"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text-primary mb-2">
                Contraseña
              </label>
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Mínimo 6 caracteres"
                  required
                  minLength={6}
                  className="w-full pl-12 pr-4 py-3 bg-dark-secondary border border-dark-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-text-primary"
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirmarPassword" className="block text-sm font-medium text-text-primary mb-2">
                Confirmar Contraseña
              </label>
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <input
                  type="password"
                  id="confirmarPassword"
                  name="confirmarPassword"
                  value={formData.confirmarPassword}
                  onChange={handleChange}
                  placeholder="Repite la contraseña"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-dark-secondary border border-dark-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-text-primary"
                />
              </div>
            </div>

            <div className="flex items-start">
              <input
                type="checkbox"
                id="terminos"
                required
                className="w-4 h-4 mt-1 text-primary-500 border-dark-border rounded focus:ring-primary-500 bg-dark-secondary"
              />
              <label htmlFor="terminos" className="ml-2 text-sm text-text-secondary">
                Acepto los{' '}
                <a href="#" className="text-primary-400 hover:text-primary-300">
                  Términos y Condiciones
                </a>{' '}
                y la{' '}
                <a href="#" className="text-primary-400 hover:text-primary-300">
                  Política de Privacidad
                </a>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl hover:from-primary-400 hover:to-primary-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creando cuenta...
                </span>
              ) : (
                'Crear Cuenta'
              )}
            </button>
          </form>
        </div>

        {/* Login link */}
        <p className="text-center mt-6 text-text-secondary">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-semibold">
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegistroPage;
