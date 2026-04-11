import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para agregar token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar respuestas
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Servicios de autenticación
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  registro: (data) => api.post('/auth/registro', data),
  perfil: () => api.get('/auth/perfil'),
  actualizarPerfil: (data) => api.put('/auth/perfil', data),
  cambiarPassword: (data) => api.post('/auth/cambiar-password', data),
  recuperarPassword: (email) => api.post('/auth/recuperar-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  verificarToken: (token) => api.get(`/auth/verificar-token/${token}`)
};

// Servicios de autenticación social
export const socialService = {
  google: (data) => api.post('/auth/social/google', data),
  facebook: (data) => api.post('/auth/social/facebook', data),
  validarToken: (data) => api.post('/auth/social/validar-token', data)
};

// Servicios de usuarios
export const usuarioService = {
  listar: (params) => api.get('/users', { params }),
  obtener: (id) => api.get(`/users/${id}`),
  actualizar: (id, data) => api.put(`/users/${id}`, data),
  bloquear: (id) => api.put(`/users/${id}/bloquear`),
  desbloquear: (id) => api.put(`/users/${id}/desbloquear`),
  eliminar: (id) => api.delete(`/users/${id}`),
  agregarFavorito: (rifaId) => api.post(`/users/${rifaId}/favoritos`),
  quitarFavorito: (rifaId) => api.delete(`/users/${rifaId}/favoritos`)
};

// Servicios de rifas
export const rifaService = {
  listar: (params) => api.get('/rifas', { params }),
  obtener: (id) => api.get(`/rifas/${id}`),
  crear: (data) => api.post('/rifas', data),
  actualizar: (id, data) => api.put(`/rifas/${id}`, data),
  eliminar: (id) => api.delete(`/rifas/${id}`),
  aprobar: (id) => api.put(`/rifas/${id}/aprobar`),
  rechazar: (id) => api.put(`/rifas/${id}/rechazar`),
  sortear: (id, data) => api.put(`/rifas/${id}/sortear`, data),
  misRifas: () => api.get('/rifas/creador/mis-rifas'),
  destacadas: () => api.get('/rifas/destacadas'),
  masVendidas: () => api.get('/rifas/mas-vendidas'),
  proximas: () => api.get('/rifas/proximas'),
  recientes: () => api.get('/rifas/recientes')
};

// Servicios de compras
export const compraService = {
  crear: (data) => api.post('/compras', data),
  listar: (params) => api.get('/compras', { params }),
  obtener: (id) => api.get(`/compras/${id}`),
  misTiquetes: () => api.get('/compras/usuario/tiquetes'),
  estadisticas: () => api.get('/compras/stats/mis-estadisticas'),
  comprasDeRifa: (rifaId) => api.get(`/compras/rifa/${rifaId}`)
};

// Servicios de pagos
export const paymentService = {
  generarReferencia: (data) => api.post('/payments/generar-referencia', data),
  verificarPago: (referencia) => api.post('/payments/verificar-pago', { referencia }),
  confirmarPago: (data) => api.post('/payments/confirmar-pago', data),
  misPagos: () => api.get('/payments/mis-pagos')
};

// Servicios de estadísticas
export const statsService = {
  dashboard: () => api.get('/stats/dashboard'),
  rifa: (id) => api.get(`/stats/rifa/${id}`),
  creador: () => api.get('/stats/creador')
};

// Servicios de notificaciones
export const notificationService = {
  listar: (params) => api.get('/notifications/mis-notificaciones', { params }),
  marcarLeida: (id) => api.put(`/notifications/notificaciones/${id}/leer`),
  marcarTodasLeidas: () => api.put('/notifications/notificaciones/marcar-todas-leidas'),
  configuracion: () => api.get('/notifications/configuracion'),
  guardarConfiguracion: (data) => api.put('/notifications/configuracion', data),
  probarSmtp: (data) => api.post('/notifications/test-smtp', data),
  enviarTestEmail: (data) => api.post('/notifications/enviar-test-email', data)
};

// Servicios de reportes
export const reportService = {
  exportarUsuariosCsv: () => api.get('/reports/usuarios', { responseType: 'blob' }),
  exportarRifasCsv: () => api.get('/reports/rifas', { responseType: 'blob' }),
  exportarVentasCsv: () => api.get('/reports/ventas', { responseType: 'blob' }),
  estadisticas: () => api.get('/reports/estadisticas'),
  pdfUsuarios: () => api.get('/reports/pdf/usuarios'),
  pdfRifas: () => api.get('/reports/pdf/rifas'),
  pdfVentas: () => api.get('/reports/pdf/ventas')
};

// Servicios de upload
export const uploadService = {
  subirImagen: (formData) => api.post('/upload/imagen', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
};

export default api;
