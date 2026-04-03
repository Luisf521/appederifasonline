import { useState, useEffect } from 'react';
import { statsService } from '../../services/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { BarChart, PieChart, LineChart, StatCard } from '../../components/admin/ChartComponent';

const EstadisticasPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState('mes');

  useEffect(() => {
    cargarStats();
  }, [periodo]);

  const cargarStats = async () => {
    try {
      setLoading(true);
      const response = await statsService.dashboard();
      setStats(response.data);
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  // Datos de ejemplo para gráficos (en producción vendrían del backend)
  const ventasPorMes = {
    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
    data: [45000, 52000, 48000, 61000, 55000, 67000, 72000, 69000, 75000, 82000, 78000, 85000]
  };

  const usuariosPorRol = {
    labels: ['Compradores', 'Creadores', 'Admin'],
    data: [
      stats?.usuarios?.compradores || 850,
      stats?.usuarios?.creadores || 120,
      stats?.usuarios?.admins || 15
    ]
  };

  const rifasPorEstado = {
    labels: ['Activas', 'Pendientes', 'Rechazadas', 'Jugadas'],
    data: [
      stats?.rifas?.activas || 158,
      stats?.rifas?.pendientes || 23,
      stats?.rifas?.rechazadas || 12,
      stats?.rifas?.jugadas || 45
    ]
  };

  const crecimientoUsuarios = {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    data: [120, 180, 250, 310]
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-dark-base flex">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-dark-secondary/50 backdrop-blur-md border-b border-dark-border sticky top-0 z-30">
          <div className="px-8 py-5 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary tracking-tight">
                ESTADÍSTICAS DEL SISTEMA
              </h1>
              <p className="text-sm text-text-secondary mt-1">
                Análisis de usuarios, rifas y ventas
              </p>
            </div>
            
            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              className="px-4 py-2 bg-dark-card border border-dark-border rounded-lg text-text-primary focus:outline-none focus:border-primary-500"
            >
              <option value="semana">Última Semana</option>
              <option value="mes">Último Mes</option>
              <option value="trimestre">Último Trimestre</option>
              <option value="anio">Último Año</option>
            </select>
          </div>
        </header>

        <main className="p-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              icon={
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              value={formatPrice(stats?.ventas?.ventasTotales || 8500000)}
              label="Ventas Totales"
              color="blue"
              trend={8.5}
            />
            
            <StatCard
              icon={
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
              value={(stats?.usuarios?.totales || 12456).toLocaleString()}
              label="Usuarios Registrados"
              color="green"
              trend={12.3}
            />
            
            <StatCard
              icon={
                <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
              }
              value={stats?.rifas?.totales || 238}
              label="Rifas Creadas"
              color="orange"
              trend={5.2}
            />
            
            <StatCard
              icon={
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              }
              value={`${stats?.ventas?.promedio || 85}%`}
              label="Tasa de Conversión"
              color="purple"
              trend={-2.1}
            />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <BarChart
              data={ventasPorMes.data}
              labels={ventasPorMes.labels}
              color="#3b82f6"
              title="Ventas por Mes"
              height={250}
            />
            
            <LineChart
              data={crecimientoUsuarios.data}
              labels={crecimientoUsuarios.labels}
              color="#22c55e"
              title="Crecimiento de Usuarios"
              height={250}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PieChart
              data={usuariosPorRol.data}
              labels={usuariosPorRol.labels}
              colors={['#3b82f6', '#f97316', '#8b5cf6']}
              title="Distribución de Usuarios por Rol"
            />
            
            <PieChart
              data={rifasPorEstado.data}
              labels={rifasPorEstado.labels}
              colors={['#22c55e', '#fbbf24', '#ef4444', '#6b7280']}
              title="Estado de las Rifas"
            />
          </div>

          {/* Additional Stats */}
          <div className="mt-8 bg-dark-card/80 backdrop-blur-sm rounded-xl p-6 border border-dark-border">
            <h3 className="text-lg font-bold text-text-primary mb-4">Resumen del Período</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-text-secondary">Nuevos Usuarios</p>
                <p className="text-xl font-bold text-green-400">+{(stats?.usuarios?.nuevos || 156).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary">Rifas Aprobadas</p>
                <p className="text-xl font-bold text-blue-400">+{stats?.rifas?.aprobadas || 45}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary">Tickets Vendidos</p>
                <p className="text-xl font-bold text-orange-400">{(stats?.ventas?.tickets || 3847).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary">Ticket Promedio</p>
                <p className="text-xl font-bold text-purple-400">{formatPrice(stats?.ventas?.ticketPromedio || 25000)}</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EstadisticasPage;
