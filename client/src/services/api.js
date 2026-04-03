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
  recuperarPassword: (email) => api.post('/auth/recuperar-password', { email })
};

// Servicios de usuarios
export const usuarioService = {
  listar: (params) => api.get('/users', { params }),
  obtener: (id) => api.get(`/users/${id}`),
  actualizar: (id, data) => api.put(`/users/${id}`, data),
  bloquear: (id) => api.put(`/users/${id}/bloquear`),
  desbloquear: (id) => api.put(`/users/${id}/desbloquear`),
  eliminar: (id) => api.delete(`/users/${id}`),
  agregarFavorito: (usuarioId, rifaId) => api.post(`/users/${usuarioId}/favoritos/${rifaId}`),
  quitarFavorito: (usuarioId, rifaId) => api.delete(`/users/${usuarioId}/favoritos/${rifaId}`)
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

// Servicios de estadísticas
export const statsService = {
  dashboard: () => api.get('/stats/dashboard'),
  rifa: (id) => api.get(`/stats/rifa/${id}`),
  creador: () => api.get('/stats/creador')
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
