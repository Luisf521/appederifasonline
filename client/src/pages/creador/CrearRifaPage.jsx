import { useState, useEffect } from 'react';
import { useHistory, Link } from 'react-router-dom';
import { rifaService } from '../../services/api';

const LOTEARIAS = [
  'Nacional',
  'Boyacá',
  'Cundinamarca',
  'Cruz Roja',
  'Del Valle',
  'Meta',
  'Tolima',
  'Huila',
  'Antioquia',
  'Caldas',
  'Quindío',
  'Risaralda',
  'Santander',
  'Norte y Santander',
  'Cauca',
  'Magdalena',
  'Sucre',
  'Bolívar',
  'Córdoba',
  'Chontico Día',
  'Chontico Noche',
  'Suiza',
  'Italia',
  'Madrid',
  'Nueva York',
  'Florida',
  'Panamá',
  'Billete',
  'Chances'
];

const CrearRifaPage = () => {
  const history = useHistory();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [mostrarVistaPrevia, setMostrarVistaPrevia] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    imagen: '',
    precioNumero: '',
    numeroInicial: '0',
    numeroFinal: '100',
    fechaSorteo: '',
    loteria: ''
  });

  const [previewImagen, setPreviewImagen] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    setError('');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      showToast('Solo se permiten imágenes JPG, PNG o WebP', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('La imagen debe ser menor a 5MB', 'error');
      return;
    }

    setLoadingUpload(true);

    try {
      const formDataUpload = new FormData();
      formDataUpload.append('imagen', file);

      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/upload/imagen`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formDataUpload
      });

      if (response.ok) {
        const data = await response.json();
        setFormData({ ...formData, imagen: data.url });
        setPreviewImagen(data.url);
        showToast('Imagen subida correctamente');
      } else {
        throw new Error('Error al subir imagen');
      }
    } catch (error) {
      console.error('Error subiendo imagen:', error);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imagen: reader.result });
        setPreviewImagen(reader.result);
        showToast('Imagen configurada (modo local)', 'info');
      };
      reader.readAsDataURL(file);
    } finally {
      setLoadingUpload(false);
    }
  };

  const removeImage = () => {
    setFormData({ ...formData, imagen: '' });
    setPreviewImagen('');
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().slice(0, 16);
  };

  const getMinDateTime = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow.toISOString().slice(0, 16);
  };

  const validateForm = () => {
    if (!formData.nombre.trim()) {
      setError('El nombre del premio es requerido');
      return false;
    }
    if (!formData.precioNumero || parseFloat(formData.precioNumero) < 100) {
      setError('El precio mínimo es $100 COP');
      return false;
    }
    if (parseInt(formData.numeroFinal) <= parseInt(formData.numeroInicial)) {
      setError('El número final debe ser mayor al inicial');
      return false;
    }
    if (!formData.fechaSorteo) {
      setError('La fecha del sorteo es requerida');
      return false;
    }
    if (new Date(formData.fechaSorteo) <= new Date()) {
      setError('La fecha del sorteo debe ser futura');
      return false;
    }
    if (!formData.loteria) {
      setError('La lotería es requerida');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');

    try {
      const dataToSend = {
        ...formData,
        precioNumero: parseFloat(formData.precioNumero),
        numeroInicial: parseInt(formData.numeroInicial),
        numeroFinal: parseInt(formData.numeroFinal),
        fechaSorteo: new Date(formData.fechaSorteo).toISOString()
      };

      const { data } = await rifaService.crear(dataToSend);
      showToast('¡Rifa creada exitosamente! Será revisada antes de ser publicada.');
      setTimeout(() => {
        history.push('/creador');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la rifa');
    } finally {
      setLoading(false);
    }
  };

  const totalNumeros = parseInt(formData.numeroFinal) - parseInt(formData.numeroInicial) + 1;
  const precioEstimado = totalNumeros * (parseFloat(formData.precioNumero) || 0);

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-xl transition-all duration-300 ${
          toast.type === 'success' ? 'bg-green-600 text-white' :
          toast.type === 'error' ? 'bg-red-600 text-white' :
          'bg-blue-600 text-white'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link to="/creador" className="inline-flex items-center text-gray-400 hover:text-white mb-4 transition-colors">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver al Panel
          </Link>
          <h1 className="text-3xl font-bold text-white">Crear Nueva Rifa</h1>
          <p className="text-gray-400 mt-2">Configura todos los detalles de tu rifa</p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="bg-gray-800 rounded-2xl border border-gray-700 p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-8">
            {/* Información básica */}
            <div>
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-8 h-8 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                Información del Premio
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Nombre del Premio * <span className="text-gray-500">(acepta caracteres especiales)</span>
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    placeholder="Ej: 🎁 iPhone 15 Pro Max 256GB - Negro Espacial"
                    required
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Descripción <span className="text-gray-500">(texto largo y formatos)</span>
                  </label>
                  <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleChange}
                    placeholder="Describe los detalles del premio: características, estado (nuevo/usado), accesorios incluidos, etc. Puedes escribir un texto largo con toda la información que quieras compartir con los participantes."
                    rows={4}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-500 resize-none"
                  />
                </div>

                {/* Imagen del premio */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Imagen del Premio
                  </label>
                  <div className="border-2 border-dashed border-gray-600 rounded-xl p-6 text-center hover:border-indigo-500 transition-colors">
                    {previewImagen || formData.imagen ? (
                      <div className="relative">
                        <img
                          src={previewImagen || formData.imagen}
                          alt="Preview"
                          className="max-h-64 mx-auto rounded-lg object-contain"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute top-2 right-2 p-2 bg-red-500/80 hover:bg-red-500 rounded-full text-white transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <div className="py-8">
                        <svg className="w-12 h-12 text-gray-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-gray-400 mb-2">Arrastra una imagen o haz clic para seleccionar</p>
                        <p className="text-gray-500 text-sm">JPG, PNG o WebP (máx. 5MB)</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      id="imagen-input"
                      onChange={handleImageUpload}
                      disabled={loadingUpload}
                    />
                    <label
                      htmlFor="imagen-input"
                      className={`mt-4 inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer transition-colors ${loadingUpload ? 'opacity-50' : ''}`}
                    >
                      {loadingUpload ? 'Subiendo...' : previewImagen || formData.imagen ? 'Cambiar Imagen' : 'Subir Imagen'}
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Configuración de números */}
            <div className="border-t border-gray-700 pt-8">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-8 h-8 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center text-sm font-bold">2</span>
                Configuración de Números
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Número Inicial
                  </label>
                  <input
                    type="number"
                    name="numeroInicial"
                    value={formData.numeroInicial}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Número Final *
                  </label>
                  <input
                    type="number"
                    name="numeroFinal"
                    value={formData.numeroFinal}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Total de Números
                  </label>
                  <div className="px-4 py-3 bg-gray-700/50 rounded-xl text-indigo-400 font-semibold text-lg">
                    {totalNumeros > 0 ? `${totalNumeros.toLocaleString()} números` : '0 números'}
                  </div>
                </div>
              </div>

              {/* Presets */}
              <div className="mt-4">
                <p className="text-sm text-gray-400 mb-2">Rangos predefinidos:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, numeroInicial: '0', numeroFinal: '100' })}
                    className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-full transition-colors"
                  >
                    0-100
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, numeroInicial: '1', numeroFinal: '500' })}
                    className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-full transition-colors"
                  >
                    1-500
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, numeroInicial: '1', numeroFinal: '1000' })}
                    className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-full transition-colors"
                  >
                    1-1,000
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, numeroInicial: '1', numeroFinal: '5000' })}
                    className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-full transition-colors"
                  >
                    1-5,000
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, numeroInicial: '1', numeroFinal: '10000' })}
                    className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-full transition-colors"
                  >
                    1-10,000
                  </button>
                </div>
              </div>

              {/* Generación automática */}
              <div className="mt-4 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                <div className="flex items-center gap-2 text-indigo-400 mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span className="font-medium">Generación Automática de Números</span>
                </div>
                <p className="text-sm text-gray-400">
                  Los números se generarán automáticamente del {formData.numeroInicial} al {formData.numeroFinal} ({totalNumeros.toLocaleString()} números disponibles para venta)
                </p>
              </div>
            </div>

            {/* Precio y fecha */}
            <div className="border-t border-gray-700 pt-8">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-8 h-8 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center text-sm font-bold">3</span>
                Precio y Fecha del Sorteo
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Precio por Número (COP) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                    <input
                      type="number"
                      name="precioNumero"
                      value={formData.precioNumero}
                      onChange={handleChange}
                      placeholder="5000"
                      min="100"
                      step="0.01"
                      required
                      className="w-full pl-8 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-500"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Precio mínimo recomendado: $1,000 COP. Acepta decimales (ej: 5.50)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Fecha y Hora del Sorteo *
                  </label>
                  <input
                    type="datetime-local"
                    name="fechaSorteo"
                    value={formData.fechaSorteo}
                    onChange={handleChange}
                    min={getMinDateTime()}
                    required
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    La fecha debe ser futura (mínimo mañana)
                  </p>
                </div>
              </div>

              {/* Preview de ingresos */}
              {precioEstimado > 0 && totalNumeros > 0 && (
                <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                  <p className="text-sm text-green-400 font-medium mb-1">
                    💰 Ingresos potenciales estimados:
                  </p>
                  <p className="text-2xl font-bold text-green-400">
                    ${precioEstimado.toLocaleString('es-CO')} COP
                  </p>
                  <p className="text-xs text-green-400/70 mt-1">
                    ({totalNumeros.toLocaleString()} números × ${parseFloat(formData.precioNumero).toLocaleString('es-CO')} c/u)
                  </p>
                </div>
              )}
            </div>

            {/* Lotería */}
            <div className="border-t border-gray-700 pt-8">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-8 h-8 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center text-sm font-bold">4</span>
                Lotería Associada
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Selecciona o escribe la lotería *
                </label>
                <div className="relative">
                  <select
                    name="loteria"
                    value={formData.loteria}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none cursor-pointer"
                  >
                    <option value="">Selecciona una lotería...</option>
                    {LOTEARIAS.map(loteria => (
                      <option key={loteria} value={loteria}>{loteria}</option>
                    ))}
                  </select>
                  <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  La lotería determinará el número ganador del sorteo
                </p>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-gray-700">
            <button
              type="button"
              onClick={() => history.push('/creador')}
              className="flex-1 py-3 bg-gray-700 text-gray-300 font-semibold rounded-xl hover:bg-gray-600 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => setMostrarVistaPrevia(true)}
              className="flex-1 py-3 bg-indigo-600/20 text-indigo-400 font-semibold rounded-xl hover:bg-indigo-600/30 transition-colors border border-indigo-500/30"
            >
              Vista Previa
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creando...
                </span>
              ) : (
                'Crear Rifa'
              )}
            </button>
          </div>
        </form>

        {/* Info adicional */}
        <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
          <h3 className="font-semibold text-blue-400 mb-2">💡 Información importante:</h3>
          <ul className="text-sm text-gray-400 space-y-1">
            <li>• Tu rifa será revisada antes de ser publicada (puede tardar hasta 24 horas)</li>
            <li>• Una vez aprobada, los usuarios podrán ver y comprar números</li>
            <li>• No podrás modificar los números vendidos ni eliminar la rifa con ventas activas</li>
            <li>• El día del sorteo podrás definir los números ganadores según la lotería seleccionada</li>
          </ul>
        </div>
      </div>

      {/* Modal de Vista Previa */}
      {mostrarVistaPrevia && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-2xl max-w-lg w-full border border-gray-700 overflow-hidden animate-fadeIn">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Vista Previa de la Rifa</h3>
                <button
                  onClick={() => setMostrarVistaPrevia(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {formData.imagen && (
                  <img
                    src={formData.imagen}
                    alt="Premio"
                    className="w-full h-48 object-cover rounded-xl"
                  />
                )}
                <div>
                  <h4 className="text-2xl font-bold text-white">{formData.nombre || 'Nombre del Premio'}</h4>
                  <p className="text-gray-400 mt-2 line-clamp-3">{formData.descripcion || 'Sin descripción'}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-700/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Precio por número</p>
                    <p className="text-lg font-bold text-green-400">${parseFloat(formData.precioNumero || 0).toLocaleString('es-CO')} COP</p>
                  </div>
                  <div className="bg-gray-700/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Números disponibles</p>
                    <p className="text-lg font-bold text-indigo-400">{totalNumeros.toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-700/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Fecha del sorteo</p>
                    <p className="text-sm font-medium text-white">
                      {formData.fechaSorteo ? new Date(formData.fechaSorteo).toLocaleDateString('es-CO', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 'No definida'}
                    </p>
                  </div>
                  <div className="bg-gray-700/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Lotería</p>
                    <p className="text-sm font-medium text-white">{formData.loteria || 'No seleccionada'}</p>
                  </div>
                </div>

                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-3">
                  <p className="text-sm text-indigo-400">
                    <span className="font-semibold">Ingresos potenciales:</span> ${precioEstimado.toLocaleString('es-CO')} COP
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setMostrarVistaPrevia(false)}
                  className="flex-1 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    setMostrarVistaPrevia(false);
                    document.querySelector('form').requestSubmit();
                  }}
                  className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Crear Rifa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default CrearRifaPage;
