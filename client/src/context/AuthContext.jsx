import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verificarAuth = async () => {
      if (token) {
        try {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const { data } = await api.get('/auth/perfil');
          setUsuario(data.usuario);
        } catch (error) {
          console.error('Error verificando auth:', error);
          logout();
        }
      }
      setLoading(false);
    };

    verificarAuth();
  }, [token]);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUsuario(data.usuario);
      api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Error al iniciar sesión' 
      };
    }
  };

  const registro = async (userData) => {
    try {
      const { data } = await api.post('/auth/registro', userData);
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUsuario(data.usuario);
      api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Error al registrar' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUsuario(null);
    delete api.defaults.headers.common['Authorization'];
  };

  const actualizarPerfil = async (perfilData) => {
    try {
      const { data } = await api.put('/auth/perfil', perfilData);
      setUsuario(data.usuario);
      return { success: true, usuario: data.usuario };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Error al actualizar perfil' 
      };
    }
  };

  // Alias para compatibilidad con DashboardCreador
  const actualizarAuth = actualizarPerfil;

  const value = {
    usuario,
    token,
    loading,
    login,
    registro,
    logout,
    actualizarPerfil,
    actualizarAuth,
    isAuthenticated: !!usuario
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
