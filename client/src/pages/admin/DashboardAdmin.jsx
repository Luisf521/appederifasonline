import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { statsService, usuarioService, rifaService } from '../../services/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import StatsCards from '../../components/admin/StatsCards';
import GestionTable, { StatusBadge, ActionButtons } from '../../components/admin/GestionTable';

const DashboardAdmin = () => {
  const { usuario, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [rifas, setRifas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [statsData, usuariosData, rifasData] = await Promise.all([
        statsService.dashboard(),
        usuarioService.listar({ limit: 5 }),
        rifaService.listar({ limit: 5 })
      ]);
      setStats(statsData.data);
      setUsuarios(usuariosData.data.usuarios);
      setRifas(rifasData.data.rifas);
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

  const handleAccionUsuario = async (id, accion) => {
    try {
      if (accion === 'bloquear') {
        await usuarioService.bloquear(id);
        alert('Usuario bloqueado exitosamente');
      } else if (accion === 'desbloquear') {
        await usuarioService.desbloquear(id);
        alert('Usuario desbloqueado exitosamente');
      } else if (accion === 'eliminar') {
        if (window.confirm('¿Estás seguro de eliminar este usuario?')) {
          await usuarioService.eliminar(id);
          alert('Usuario eliminado exitosamente');
        }
      } else if (accion === 'editar') {
        const usuario = usuarios.find(u => u._id === id);
        if (usuario) {
          const nuevoNombre = window.prompt('Nuevo nombre:', usuario.nombre);
          if (nuevoNombre && nuevoNombre !== usuario.nombre) {
            await usuarioService.actualizar(id, { nombre: nuevoNombre });
            alert('Usuario actualizado exitosamente');
          }
        }
      }
      cargarDatos();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al realizar la acción');
    }
  };

  const handleAccionRifa = async (id, accion) => {
    try {
      if (accion === 'aprobar') {
        await rifaService.aprobar(id);
      } else if (accion === 'rechazar') {
        await rifaService.rechazar(id);
      }
      cargarDatos();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al realizar la acción');
    }
  };

  // Columnas para tabla de usuarios
  const userColumns = [
    { 
      header: 'USUARIO', 
      key: 'nombre',
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500/20 to-secondary-500/20 rounded-full flex items-center justify-center border border-primary-500/30">
            <span className="font-bold text-primary-400 text-sm">{user.nombre?.charAt(0)}</span>
          </div>
          <div>
            <p className="font-medium text-text-primary text-sm">{user.nombre}</p>
            <p className="text-xs text-text-secondary">{user.email}</p>
          </div>
        </div>
      )
    },
    { 
      header: 'EMAIL', 
      key: 'email',
      render: (user) => <span className="text-sm text-text-secondary">{user.email}</span>
    },
    { 
      header: 'ROL', 
      key: 'rol',
      render: (user) => <StatusBadge status={user.rol} type="rol" />
    },
    { 
      header: 'ESTADO', 
      key: 'estado',
      render: (user) => <StatusBadge status={user.estado || 'Activo'} type="default" />
    },
    { 
      header: 'ACCIONES', 
      key: 'acciones',
      render: (user) => (
        <ActionButtons 
          actions={[
            {
              icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              ),
              title: 'Editar',
              variant: 'edit',
              onClick: () => handleAccionUsuario(user._id, 'editar')
            },
            user.estado === 'bloqueado' ? {
              icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
              ),
              title: 'Desbloquear',
              variant: 'approve',
              onClick: () => handleAccionUsuario(user._id, 'desbloquear')
            } : {
              icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
              ),
              title: 'Bloquear',
              variant: 'block',
              onClick: () => handleAccionUsuario(user._id, 'bloquear')
            },
            {
              icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              ),
              title: 'Eliminar',
              variant: 'delete',
              onClick: () => handleAccionUsuario(user._id, 'eliminar')
            }
          ]}
        />
      )
    }
  ];

  // Columnas para tabla de rifas
  const rifaColumns = [
    { 
      header: 'RIFA', 
      key: 'nombre',
      render: (rifa) => (
        <div>
          <p className="font-medium text-text-primary text-sm">{rifa.nombre}</p>
          <p className="text-xs text-text-secondary">{rifa.loteria}</p>
        </div>
      )
    },
    { 
      header: 'CREADOR', 
      key: 'creador',
      render: (rifa) => (
        <span className="text-sm text-text-secondary">{rifa.creador?.nombre || 'N/A'}</span>
      )
    },
    { 
      header: 'ESTADO', 
      key: 'estado',
      render: (rifa) => <StatusBadge status={rifa.estado} type="rifa" />
    },
    { 
      header: 'VENTAS', 
      key: 'ventas',
      render: (rifa) => (
        <span className="text-sm font-medium text-text-primary">
          {rifa.ventasTotales ? formatPrice(rifa.ventasTotales) : '-'}
        </span>
      )
    },
    { 
      header: 'ACCIONES', 
      key: 'acciones',
      render: (rifa) => (
        <ActionButtons 
          actions={[
            {
              icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ),
              title: 'Aprobar',
              variant: 'approve',
              onClick: () => handleAccionRifa(rifa._id, 'aprobar')
            },
            {
              icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ),
              title: 'Rechazar',
              variant: 'delete',
              onClick: () => handleAccionRifa(rifa._id, 'rechazar')
            },
            {
              icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              ),
              title: 'Editar',
              variant: 'edit',
              onClick: () => console.log('Editar rifa', rifa._id)
            }
          ]}
        />
      )
    }
  ];

  if (loading && !stats) {
    return (
      <div className="min-h-screen bg-dark-base flex items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-base flex">
      {/* Sidebar */}
      <AdminSidebar />
      
      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-dark-secondary/50 backdrop-blur-md border-b border-dark-border sticky top-0 z-30">
          <div className="px-8 py-5 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary tracking-tight">
                CONTROL TOTAL DEL SISTEMA
              </h1>
              <p className="text-sm text-text-secondary mt-1">
                Dashboard de Súper Administrador
              </p>
            </div>
            
            {/* Perfil del admin */}
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="font-medium text-text-primary">{usuario?.nombre || 'Admin'}</p>
                <p className="text-xs text-text-secondary">{usuario?.email || 'admin@system.com'}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
          </div>
        </header>
        
        {/* Content */}
        <main className="p-8">
          {/* Stats Cards */}
          <div className="mb-8">
            <StatsCards stats={stats} />
          </div>
          
          {/* Tables Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Gestión de Usuarios */}
            <GestionTable
              title="GESTIÓN DE USUARIOS"
              columns={userColumns}
              data={usuarios}
              loading={loading}
              emptyMessage="No hay usuarios registrados"
              actions={[
                { label: 'VER TODOS LOS USUARIOS', variant: 'primary', onClick: () => console.log('Ver todos') },
                { label: 'BLOQUEAR USUARIO', variant: 'danger', onClick: () => console.log('Bloquear') },
                { label: 'ELIMINAR USUARIO', variant: 'danger', onClick: () => console.log('Eliminar') }
              ]}
            />
            
            {/* Gestión de Rifas */}
            <GestionTable
              title="GESTIÓN DE RIFAS"
              columns={rifaColumns}
              data={rifas}
              loading={loading}
              emptyMessage="No hay rifas registradas"
              actions={[
                { label: 'APROBAR/RECHAZAR RIFAS', variant: 'primary', onClick: () => console.log('Aprobar') },
                { label: 'ELIMINAR RIFAS', variant: 'danger', onClick: () => console.log('Eliminar') },
                { label: 'SUPERVISAR VENTAS', variant: 'success', onClick: () => console.log('Supervisar') }
              ]}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardAdmin;
