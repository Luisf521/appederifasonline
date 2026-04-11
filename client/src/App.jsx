import React from 'react';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegistroPage from './pages/RegistroPage';
import RecuperarPasswordPage from './pages/RecuperarPasswordPage';
import RifaDetallePage from './pages/RifaDetallePage';
import DashboardComprador from './pages/comprador/DashboardComprador';
import DashboardCreador from './pages/creador/DashboardCreador';
import CrearRifaPage from './pages/creador/CrearRifaPage';
import EditarRifaPage from './pages/creador/EditarRifaPage';
import DashboardAdmin from './pages/admin/DashboardAdmin';
import UsuariosPage from './pages/admin/UsuariosPage';
import RifasPage from './pages/admin/RifasPage';
import EstadisticasPage from './pages/admin/EstadisticasPage';
import AjustesPage from './pages/admin/AjustesPage';
import { ToastContainer, useToast } from './components/Toast';
import FuturisticBackground from './components/FuturisticBackground';

// Layout para páginas públicas
const PublicLayout = ({ children }) => {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        {children}
      </main>
      <Footer />
    </>
  );
};

// Layout para páginas de autenticación (sin header ni footer)
const AuthLayout = ({ children }) => {
  return children;
};

// Layout para páginas del dashboard
const DashboardLayout = ({ children }) => {
  const { usuario, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  if (!usuario) {
    return <Redirect to="/login" />;
  }

  return children;
};

// Componente para proteger rutas
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { usuario, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(usuario.rol)) {
    // Redirigir al dashboard correspondiente según el rol
    switch (usuario.rol) {
      case 'superadmin':
        return <Redirect to="/admin" />;
      case 'creador':
        return <Redirect to="/creador" />;
      default:
        return <Redirect to="/comprador" />;
    }
  }

  return children;
};

// App principal con Toast
const AppWithToast = () => {
  const { toasts, removeToast } = useToast();

  return (
    <>
      {/* Fondo dinámico futurista */}
      <FuturisticBackground />
      
      {/* Skip link para accesibilidad */}
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>
      
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <BrowserRouter>
        <Switch>
          {/* Rutas públicas */}
          <Route path="/" exact>
            <PublicLayout>
              <HomePage />
            </PublicLayout>
          </Route>
          <Route path="/rifas">
            <PublicLayout>
              <HomePage />
            </PublicLayout>
          </Route>
          <Route path="/rifa/:id">
            <PublicLayout>
              <RifaDetallePage />
            </PublicLayout>
          </Route>

          {/* Rutas de autenticación */}
          <Route path="/login">
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          </Route>
          <Route path="/registro">
            <AuthLayout>
              <RegistroPage />
            </AuthLayout>
          </Route>
          <Route path="/recuperar-password">
            <AuthLayout>
              <RecuperarPasswordPage />
            </AuthLayout>
          </Route>

          {/* Rutas protegidas - Dashboard del Comprador */}
          <Route path="/comprador">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['comprador', 'creador', 'superadmin']}>
                <DashboardComprador />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route path="/comprador/mis-rifas">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['comprador', 'creador', 'superadmin']}>
                <DashboardComprador />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route path="/comprador/mis-tiquetes">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['comprador', 'creador', 'superadmin']}>
                <DashboardComprador />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route path="/comprador/favoritos">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['comprador', 'creador', 'superadmin']}>
                <DashboardComprador />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>

          {/* Rutas protegidas - Dashboard del Creador */}
          <Route exact path="/creador">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['creador', 'superadmin']}>
                <DashboardCreador />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route exact path="/creador/mis-rifas">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['creador', 'superadmin']}>
                <DashboardCreador />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route path="/creador/crear-rifa">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['creador', 'superadmin']}>
                <CrearRifaPage />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route path="/creador/rifa/:id/editar">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['creador', 'superadmin']}>
                <EditarRifaPage />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
                   <Route exact path="/creador/estadisticas">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['creador', 'superadmin']}>
                <DashboardCreador />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>

          {/* Rutas protegidas - Dashboard del Admin */}
          <Route exact path="/admin">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['superadmin']}>
                <DashboardAdmin />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route path="/admin/usuarios">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['superadmin']}>
                <UsuariosPage />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route path="/admin/rifas">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['superadmin']}>
                <RifasPage />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route path="/admin/estadisticas">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['superadmin']}>
                <EstadisticasPage />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>
          <Route path="/admin/ajustes">
            <DashboardLayout>
              <ProtectedRoute allowedRoles={['superadmin']}>
                <AjustesPage />
              </ProtectedRoute>
            </DashboardLayout>
          </Route>

          {/* Redirección para rutas no encontradas */}
          <Redirect to="/" />
        </Switch>
      </BrowserRouter>
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppWithToast />
    </AuthProvider>
  );
}

export default App;
