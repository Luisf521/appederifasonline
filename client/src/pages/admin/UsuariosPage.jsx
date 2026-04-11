import { useState, useEffect } from 'react';
import { usuarioService } from '../../services/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import GestionTable, { StatusBadge, ActionButtons } from '../../components/admin/GestionTable';
import { BuscadorAnimado } from '../../components/BuscadorAnimado';

const UsuariosPage = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [creadores, setCreadores] = useState([]);
  const [compradores, setCompradores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response = await usuarioService.listar({ limit: 100 });
      const todosUsuarios = response.data.usuarios || [];
      
      setUsuarios(todosUsuarios);
      setCreadores(todosUsuarios.filter(u => u.rol === 'creador'));
      setCompradores(todosUsuarios.filter(u => u.rol === 'comprador'));
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    } finally {
      setLoading(false);
    }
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
      cargarUsuarios();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al realizar la acción');
    }
  };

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
      header: 'ESTADO', 
      key: 'estado',
      render: (user) => <StatusBadge status={user.estado || 'Activo'} type="default" />
    },
    { 
      header: 'REGISTRO', 
      key: 'fechaRegistro',
      render: (user) => (
        <span className="text-sm text-text-secondary">
          {new Date(user.fechaRegistro).toLocaleDateString('es-CO')}
        </span>
      )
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

  const usuariosFiltrados = usuarios.filter(u => 
    u.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
    u.email?.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-dark-base flex">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-dark-secondary/50 backdrop-blur-md border-b border-dark-border sticky top-0 z-30">
          <div className="px-8 py-5">
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              GESTIÓN DE USUARIOS
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Administrar creadores y compradores de rifas
            </p>
          </div>
        </header>

        <main className="p-8">
          {/* Buscador */}
          <div className="mb-6 max-w-md">
            <BuscadorAnimado
              value={busqueda}
              onChange={setBusqueda}
              placeholder="Buscar usuarios..."
              variant="modern"
              size="md"
            />
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-dark-card/80 backdrop-blur-sm rounded-xl p-4 border border-dark-border">
              <p className="text-sm text-text-secondary">Total Usuarios</p>
              <p className="text-2xl font-bold text-primary-400">{usuarios.length}</p>
            </div>
            <div className="bg-dark-card/80 backdrop-blur-sm rounded-xl p-4 border border-dark-border">
              <p className="text-sm text-text-secondary">Creadores</p>
              <p className="text-2xl font-bold text-orange-400">{creadores.length}</p>
            </div>
            <div className="bg-dark-card/80 backdrop-blur-sm rounded-xl p-4 border border-dark-border">
              <p className="text-sm text-text-secondary">Compradores</p>
              <p className="text-2xl font-bold text-green-400">{compradores.length}</p>
            </div>
          </div>

          {/* Tablas de Usuarios */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Compradores - Izquierda */}
            <GestionTable
              title="COMPRADORES"
              columns={userColumns}
              data={usuariosFiltrados.filter(u => u.rol === 'comprador')}
              loading={loading}
              emptyMessage="No hay compradores registrados"
            />

            {/* Creadores - Derecha */}
            <GestionTable
              title="CREADORES DE RIFAS"
              columns={userColumns}
              data={usuariosFiltrados.filter(u => u.rol === 'creador')}
              loading={loading}
              emptyMessage="No hay creadores registrados"
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default UsuariosPage;
