import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { compraService } from '../../services/api';

const DashboardComprador = () => {
  const { usuario, actualizarPerfil } = useAuth();
  const [stats, setStats] = useState(null);
  const [rifasRecientes, setRifasRecientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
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
      const [statsData, rifasData] = await Promise.all([
        compraService.estadisticas(),
        compraService.misTiquetes()
      ]);
      setStats(statsData.data);
      setRifasRecientes(rifasData.data.compras.slice(0, 5));
    } catch (error) {
      console.error('Error cargando datos:', error);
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

  const handleGuardarPerfil = async () => {
    const result = await actualizarPerfil(perfilEditado);
    if (result.success) {
      setEditMode(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">Mi Panel</h1>
          <p className="text-primary-100 mt-2">Bienvenido, {usuario?.nombre}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar - Perfil */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">Mi Perfil</h2>
                <button
                  onClick={() => setEditMode(!editMode)}
                  className="text-primary-600 hover:text-primary-700"
                >
                  {editMode ? 'Cancelar' : 'Editar'}
                </button>
              </div>

              <div className="flex flex-col items-center mb-6">
                <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mb-4">
                  {usuario?.fotoPerfil ? (
                    <img src={usuario.fotoPerfil} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="text-4xl font-bold text-primary-600">
                      {usuario?.nombre?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="badge bg-primary-100 text-primary-700">Comprador</span>
              </div>

              {editMode ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                    <input
                      type="text"
                      value={perfilEditado.nombre}
                      onChange={(e) => setPerfilEditado({ ...perfilEditado, nombre: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                    <input
                      type="text"
                      value={perfilEditado.telefono}
                      onChange={(e) => setPerfilEditado({ ...perfilEditado, telefono: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                    <input
                      type="text"
                      value={perfilEditado.direccion}
                      onChange={(e) => setPerfilEditado({ ...perfilEditado, direccion: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <button
                    onClick={handleGuardarPerfil}
                    className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Guardar Cambios
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="text-gray-700">{usuario?.nombre}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="text-gray-700">{usuario?.email}</span>
                  </div>
                  {usuario?.telefono && (
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span className="text-gray-700">{usuario.telefono}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Navegación rápida */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Accesos Rápidos</h3>
              <div className="space-y-2">
                <Link
                  to="/comprador/mis-rifas"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                >
                  <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <span>Mis Rifas</span>
                </Link>
                <Link
                  to="/comprador/mis-tiquetes"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                >
                  <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Mis Tiquetes</span>
                </Link>
                <Link
                  to="/comprador/favoritos"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                >
                  <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span>Favoritos</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Contenido principal */}
          <div className="lg:col-span-2">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-xl shadow p-4">
                <p className="text-sm text-gray-500">Total Gastado</p>
                <p className="text-2xl font-bold text-primary-600">{formatPrice(stats?.totalGastado || 0)}</p>
              </div>
              <div className="bg-white rounded-xl shadow p-4">
                <p className="text-sm text-gray-500">Números Comprados</p>
                <p className="text-2xl font-bold text-secondary-600">{stats?.totalNumeros || 0}</p>
              </div>
              <div className="bg-white rounded-xl shadow p-4">
                <p className="text-sm text-gray-500">Rifas Participadas</p>
                <p className="text-2xl font-bold text-accent-600">{stats?.rifasParticipadas || 0}</p>
              </div>
              <div className="bg-white rounded-xl shadow p-4">
                <p className="text-sm text-gray-500">Rifas Ganadas</p>
                <p className="text-2xl font-bold text-green-600">{stats?.rifasGanadas || 0}</p>
              </div>
            </div>

            {/* Rifas recientes */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">Mis Rifas Recientes</h2>
                <Link to="/comprador/mis-rifas" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                  Ver todas →
                </Link>
              </div>

              {rifasRecientes.length === 0 ? (
                <div className="text-center py-8">
                  <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <p className="text-gray-500 mb-4">Aún no has participado en ninguna rifa</p>
                  <Link
                    to="/rifas"
                    className="inline-block px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Explorar Rifas
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {rifasRecientes.map((compra) => (
                    <div key={compra._id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                      <div className="w-16 h-16 bg-primary-100 rounded-lg overflow-hidden flex-shrink-0">
                        {compra.rifa?.imagen ? (
                          <img src={compra.rifa.imagen} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <svg className="w-8 h-8 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{compra.rifa?.nombre}</h3>
                        <p className="text-sm text-gray-500">
                          Números: {compra.numeros.join(', ')}
                        </p>
                        <p className="text-xs text-gray-400">
                          Comprado el {formatDate(compra.fechaCompra)}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`badge ${
                          compra.rifa?.estado === 'activa' ? 'bg-green-100 text-green-700' :
                          compra.rifa?.estado === 'jugada' ? 'bg-gray-100 text-gray-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {compra.rifa?.estado === 'activa' ? 'Activa' :
                           compra.rifa?.estado === 'jugada' ? 'Jugada' : 'Pendiente'}
                        </span>
                        <p className="text-sm font-semibold text-gray-700 mt-1">
                          {formatPrice(compra.subtotal)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardComprador;
