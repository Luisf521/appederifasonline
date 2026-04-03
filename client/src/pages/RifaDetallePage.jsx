import { useState, useEffect } from 'react';
import { useParams, useHistory, Link } from 'react-router-dom';
import { rifaService, compraService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RifaDetallePage = () => {
  const { id } = useParams();
  const history = useHistory();
  const { usuario, isAuthenticated } = useAuth();
  const [rifa, setRifa] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [numerosSeleccionados, setNumerosSeleccionados] = useState([]);
  const [showPagoModal, setShowPagoModal] = useState(false);
  const [metodoPago, setMetodoPago] = useState('nequi');
  const [procesando, setProcesando] = useState(false);
  const [compraExitosa, setCompraExitosa] = useState(null);

  useEffect(() => {
    cargarRifa();
  }, [id]);

  const cargarRifa = async () => {
    try {
      setLoading(true);
      const { data } = await rifaService.obtener(id);
      setRifa(data.rifa);
    } catch (error) {
      setError('Error al cargar la rifa');
      console.error(error);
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
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const toggleNumero = (numero) => {
    if (rifa.numeros.find(n => n.numero === numero)?.estado === 'vendido') return;
    
    setNumerosSeleccionados(prev => {
      if (prev.includes(numero)) {
        return prev.filter(n => n !== numero);
      }
      return [...prev, numero];
    });
  };

  const totalAPagar = numerosSeleccionados.length * rifa?.precioNumero;

  const handleCompra = async () => {
    if (!isAuthenticated) {
      history.push('/login', { from: { pathname: `/rifa/${id}` } });
      return;
    }

    setShowPagoModal(true);
  };

  const procesarPago = async () => {
    setProcesando(true);
    try {
      const { data } = await compraService.crear({
        rifaId: rifa._id,
        numeros: numerosSeleccionados,
        metodoPago,
        datosFacturacion: {
          nombre: usuario.nombre,
          telefono: usuario.telefono
        }
      });
      setCompraExitosa(data.compra);
      setShowPagoModal(false);
      cargarRifa(); // Recargar para actualizar números disponibles
    } catch (error) {
      alert(error.response?.data?.message || 'Error al procesar la compra');
    } finally {
      setProcesando(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  if (error || !rifa) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Rifa no encontrada</h2>
          <Link to="/" className="text-primary-600 hover:text-primary-700">
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  if (compraExitosa) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">¡Compra Exitosa!</h2>
            <p className="text-gray-600 mb-6">Tu tiquete ha sido generado correctamente</p>

            {/* Tiquete */}
            <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-xl p-6 mb-6">
              <div className="text-center mb-4">
                <span className="text-xs text-gray-500">CÓDIGO DEL TIQUETE</span>
                <p className="text-2xl font-bold text-primary-600">{compraExitosa.codigo}</p>
              </div>
              <div className="space-y-2 text-left">
                <div className="flex justify-between">
                  <span className="text-gray-600">Rifa:</span>
                  <span className="font-semibold">{compraExitosa.rifa.nombre}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Lotería:</span>
                  <span className="font-semibold">{compraExitosa.rifa.loteria}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Números:</span>
                  <span className="font-semibold">{compraExitosa.numeros.join(', ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Fecha del Sorteo:</span>
                  <span className="font-semibold">{formatDate(compraExitosa.rifa.fechaSorteo)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Pagado:</span>
                  <span className="font-bold text-primary-600">{formatPrice(compraExitosa.subtotal)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition"
              >
                Imprimir Tiquete
              </button>
              <Link
                to="/comprador/mis-rifas"
                className="flex-1 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition"
              >
                Ver Mis Rifas
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-center text-primary-100 hover:text-white mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver
          </Link>
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/3">
              <div className="aspect-square bg-white rounded-2xl overflow-hidden shadow-xl">
                {rifa.imagen ? (
                  <img src={rifa.imagen} alt={rifa.nombre} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-secondary-100">
                    <svg className="w-24 h-24 text-primary-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
            <div className="md:w-2/3">
              <h1 className="text-3xl md:text-4xl font-bold mb-4">{rifa.nombre}</h1>
              <p className="text-xl text-primary-100 mb-6">{rifa.descripcion}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white/10 rounded-xl p-4">
                  <p className="text-primary-200 text-sm">Precio por número</p>
                  <p className="text-2xl font-bold">{formatPrice(rifa.precioNumero)}</p>
                </div>
                <div className="bg-white/10 rounded-xl p-4">
                  <p className="text-primary-200 text-sm">Números disponibles</p>
                  <p className="text-2xl font-bold">{rifa.numerosDisponibles}</p>
                </div>
                <div className="bg-white/10 rounded-xl p-4">
                  <p className="text-primary-200 text-sm">Números vendidos</p>
                  <p className="text-2xl font-bold">{rifa.numerosVendidos}</p>
                </div>
                <div className="bg-white/10 rounded-xl p-4">
                  <p className="text-primary-200 text-sm">Sorteo</p>
                  <p className="text-lg font-bold">{formatDate(rifa.fechaSorteo)}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <svg className="w-6 h-6 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <span>{rifa.loteria}</span>
                </div>
                <div className="text-primary-200">•</div>
                <span>Del {rifa.numeroInicial} al {rifa.numeroFinal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tabla de números */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Selecciona tus números de la suerte</h2>
              
              {/* Leyenda */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-gray-200 rounded"></div>
                  <span className="text-sm text-gray-600">Disponible</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-primary-500 rounded"></div>
                  <span className="text-sm text-gray-600">Seleccionado</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-red-500 rounded"></div>
                  <span className="text-sm text-gray-600">Vendido</span>
                </div>
              </div>

              {/* Números */}
              <div className="grid grid-cols-10 sm:grid-cols-10 gap-2">
                {rifa.numeros.map((num) => {
                  const esVendido = num.estado === 'vendido';
                  const esSeleccionado = numerosSeleccionados.includes(num.numero);
                  return (
                    <button
                      key={num.numero}
                      onClick={() => toggleNumero(num.numero)}
                      disabled={esVendido}
                      className={`numero-rifa aspect-square rounded-lg font-semibold text-sm flex items-center justify-center ${
                        esVendido
                          ? 'vendido'
                          : esSeleccionado
                          ? 'seleccionado bg-primary-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-primary-100'
                      }`}
                    >
                      {num.numero}
                    </button>
                  );
                })}
              </div>

              {/* Progreso */}
              <div className="mt-6">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Progreso de ventas</span>
                  <span>{rifa.progresoVentas}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full progress-bar"
                    style={{ width: `${rifa.progresoVentas}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Resumen de compra */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Resumen de tu compra</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Números seleccionados</span>
                  <span className="font-semibold">{numerosSeleccionados.length}</span>
                </div>
                {numerosSeleccionados.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-2">Tus números:</p>
                    <div className="flex flex-wrap gap-2">
                      {numerosSeleccionados.map((num) => (
                        <span key={num} className="bg-primary-100 text-primary-700 px-2 py-1 rounded text-sm font-semibold">
                          {num}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Precio por número</span>
                  <span className="font-semibold">{formatPrice(rifa.precioNumero)}</span>
                </div>
                <hr />
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Total a pagar</span>
                  <span className="font-bold text-primary-600">{formatPrice(totalAPagar)}</span>
                </div>
              </div>

              <button
                onClick={handleCompra}
                disabled={numerosSeleccionados.length === 0}
                className="w-full py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-xl hover:from-primary-600 hover:to-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {numerosSeleccionados.length === 0
                  ? 'Selecciona al menos un número'
                  : `Comprar ${numerosSeleccionados.length} número${numerosSeleccionados.length > 1 ? 's' : ''}`
                }
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                Al comprar aceptas los términos y condiciones
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de pago */}
      {showPagoModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 animate-fadeIn">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Método de Pago</h3>
            
            <div className="space-y-3 mb-6">
              {[
                { id: 'nequi', nombre: 'Nequi', icon: '💳' },
                { id: 'daviplata', nombre: 'Daviplata', icon: '📱' },
                { id: 'tarjeta_debito', nombre: 'Tarjeta Débito', icon: '💳' },
                { id: 'tarjeta_credito', nombre: 'Tarjeta Crédito', icon: '💳' },
                { id: 'transferencia', nombre: 'Transferencia', icon: '🏦' }
              ].map((metodo) => (
                <label
                  key={metodo.id}
                  className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition ${
                    metodoPago === metodo.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="metodoPago"
                    value={metodo.id}
                    checked={metodoPago === metodo.id}
                    onChange={(e) => setMetodoPago(e.target.value)}
                    className="sr-only"
                  />
                  <span className="text-2xl">{metodo.icon}</span>
                  <span className="font-medium">{metodo.nombre}</span>
                </label>
              ))}
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Total a pagar:</span>
                <span className="font-bold text-lg text-primary-600">{formatPrice(totalAPagar)}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowPagoModal(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition"
              >
                Cancelar
              </button>
              <button
                onClick={procesarPago}
                disabled={procesando}
                className="flex-1 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition disabled:opacity-50"
              >
                {procesando ? 'Procesando...' : 'Confirmar Pago'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RifaDetallePage;
