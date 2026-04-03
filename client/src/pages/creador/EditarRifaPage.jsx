import { useState, useEffect } from 'react';
import { useHistory, useParams, Link } from 'react-router-dom';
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

const EditarRifaPage = () => {
  const { id } = useParams();
  const history = useHistory();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [rifaOriginal, setRifaOriginal] = useState(null);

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

  useEffect(() => {
    cargarRifa();
  }, [id]);

  const cargarRifa = async () => {
    try {
      const { data } = await rifaService.obtener(id);
      const rifa = data.rifa;
      setRifaOriginal(rifa);

      const fechaSorteo = new Date(rifa.fechaSorteo);
      const fechaFormateada = fechaSorteo.toISOString().slice(0, 16);

      setFormData({
        nombre: rifa.nombre || '',
        descripcion: rifa.descripcion || '',
        imagen: rifa.imagen || '',
        precioNumero: rifa.precioNumero?.toString() || '',
        numeroInicial: rifa.numeroInicial?.toString() || '0',
        numeroFinal: rifa.numeroFinal?.toString() || '100',
        fechaSorteo: fechaFormateada,
        loteria: rifa.loteria || ''
      });
      setPreviewImagen(rifa.imagen || '');
    } catch (error) {
      console.error('Error cargando rifa:', error);
      showToast('Error al cargar la rifa', 'error');
      setTimeout(() => history.push('/creador'), 2000);
    } finally {
      setLoading(false);
    }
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
    
    setSaving(true);
    setError('');

    try {
      const dataToSend = {
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        imagen: formData.imagen,
        precioNumero: parseFloat(formData.precioNumero),
        fechaSorteo: new Date(formData.fechaSorteo).toISOString(),
        loteria: formData.loteria
      };

      await rifaService.actualizar(id, dataToSend);
      showToast('¡Rifa actualizada correctamente!');
      setTimeout(() => {
        history.push('/creador');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al actualizar la rifa');
    } finally {
      setSaving(false);
    }
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      pendiente: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
      aprobada: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
      activa: 'bg-green-500/20 text-green-400 border border-green-500/30',
      rechazada: 'bg-red-500/20 text-red-400 border border-red-500/30',
      jugada: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
      cancelada: 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
    };
    return badges[estado] || 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
  };

  const getEstadoLabel = (estado) => {
    const labels = {
      pendiente: 'Pendiente',
      aprobada: 'Aprobada',
      activa: 'Activa',
      rechazada: 'Rechazada',
      jugada: 'Finalizada',
      cancelada: 'Cancelada'
    };
    return labels[estado] || estado;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="loader mb-4"></div>
          <p className="text-gray-400">Cargando rifa...</p>
        </div>
      </div>
    );
  }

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
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-white">Editar Rifa</h1>
            {rifaOriginal && (
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getEstadoBadge(rifaOriginal.estado)}`}>
                {getEstadoLabel(rifaOriginal.estado)}
              </span>
            )}
          </div>
          <p className="text-gray-400 mt-2">Modifica los datos de tu rifa</p>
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
                    Nombre del Premio *
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    placeholder="Ej: iPhone 15 Pro Max 256GB"
                    required
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Descripción
                  </label>
                  <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleChange}
                    placeholder="Describe los detalles del premio..."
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

            {/* Precio y fecha */}
            <div className="border-t border-gray-700 pt-8">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-8 h-8 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center text-sm font-bold">2</span>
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
                    Precio mínimo recomendado: $1,000 COP. Acepta decimales.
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
                    La fecha debe ser futura
                  </p>
                </div>
              </div>
            </div>

            {/* Lotería */}
            <div className="border-t border-gray-700 pt-8">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-8 h-8 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center text-sm font-bold">3</span>
                Lotería Asociada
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
              </div>
            </div>

            {/* Nota sobre números */}
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-yellow-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p className="text-yellow-400 font-medium">Nota importante</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Los números de la rifa no se pueden modificar una vez creada. Si necesitas cambiar la cantidad de números, debes crear una nueva rifa.
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    Rango actual: del {formData.numeroInicial} al {formData.numeroFinal} ({parseInt(formData.numeroFinal) - parseInt(formData.numeroInicial) + 1} números)
                  </p>
                </div>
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
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditarRifaPage;
