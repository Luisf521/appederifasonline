import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { TarjetaAnimada } from '../../components/TarjetaAnimada';
import { BotonAnimado } from '../../components/BotonAnimado';
import { notificationService, reportService } from '../../services/api';

const AjustesPage = () => {
  const [notificaciones, setNotificaciones] = useState({
    email: true,
    push: true,
    nuevosUsuarios: true,
    nuevasRifas: true,
    ventas: true,
    reportes: false
  });

  const [smtpConfig, setSmtpConfig] = useState({
    host: 'smtp.gmail.com',
    port: '587',
    usuario: 'admin@system.com',
    password: '',
    ssl: true
  });

  const [analitica, setAnalitica] = useState({
    tracking: true,
    cookies: true,
    googleAnalytics: false,
    tiempoReal: true
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  const cargarConfiguracion = async () => {
    try {
      const { data } = await notificationService.configuracion();
      if (data.configuracion) {
        setNotificaciones(data.configuracion.notificaciones || notificaciones);
        setAnalitica(data.configuracion.analitica || analitica);
        if (data.configuracion.smtp?.host) {
          setSmtpConfig({
            host: data.configuracion.smtp.host,
            port: data.configuracion.smtp.port,
            usuario: data.configuracion.smtp.usuario,
            password: '',
            ssl: data.configuracion.smtp.ssl
          });
        }
      }
    } catch (error) {
      console.error('Error cargando configuración:', error);
    }
  };

  const handleToggleNotificacion = (key) => {
    setNotificaciones(prev => ({ ...prev, [key]: !prev[key] }));
    guardarConfiguracion({ notificaciones: { ...notificaciones, [key]: !notificaciones[key] } });
  };

  const guardarConfiguracion = async (updates) => {
    try {
      setLoading(true);
      await notificationService.guardarConfiguracion({
        notificaciones,
        analitica,
        smtp: smtpConfig,
        ...updates
      });
    } catch (error) {
      console.error('Error guardando configuración:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportar = async (formato) => {
    try {
      setLoading(true);
      if (formato === 'pdf') {
        await reportService.pdfUsuarios();
      } else if (formato === 'excel') {
        const response = await reportService.exportarUsuariosCsv();
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `usuarios_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
      alert(`Reporte exportado exitosamente (${formato.toUpperCase()})`);
    } catch (error) {
      console.error('Error exportando:', error);
      alert('Error al exportar el reporte');
    } finally {
      setLoading(false);
    }
  };

  const handleGuardarSMTP = async () => {
    try {
      setLoading(true);
      await guardarConfiguracion({ smtp: smtpConfig });
      alert('Configuración SMTP guardada exitosamente');
    } catch (error) {
      alert('Error al guardar la configuración SMTP');
    } finally {
      setLoading(false);
    }
  };

  const handleProbarSMTP = async () => {
    try {
      setLoading(true);
      const { data } = await notificationService.probarSmtp(smtpConfig);
      alert(data.success ? 'Configuración SMTP válida' : 'Error en la configuración');
    } catch (error) {
      alert('Error al probar la conexión SMTP');
    } finally {
      setLoading(false);
    }
  };

  const ToggleSwitch = ({ checked, onChange, label }) => (
    <div className="flex items-center justify-between py-3">
      <span className="text-text-primary">{label}</span>
      <button
        onClick={onChange}
        className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
          checked ? 'bg-primary-500' : 'bg-dark-tertiary'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform duration-300 ${
            checked ? 'translate-x-7' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-dark-base flex">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-dark-secondary/50 backdrop-blur-md border-b border-dark-border sticky top-0 z-30">
          <div className="px-8 py-5">
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              AJUSTES DEL SISTEMA
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Configuración avanzada del panel administrativo
            </p>
          </div>
        </header>

        <main className="p-8">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Notificaciones en Tiempo Real */}
            <TarjetaAnimada variant="glass" hoverEffect="lift" padding="lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-blue-500/20 rounded-xl">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-text-primary">Notificaciones en Tiempo Real</h3>
                  <p className="text-sm text-text-secondary">Configura alertas del sistema</p>
                </div>
              </div>

              <div className="space-y-1 border-t border-dark-border pt-4">
                <ToggleSwitch
                  checked={notificaciones.email}
                  onChange={() => handleToggleNotificacion('email')}
                  label="Notificaciones por Email"
                />
                <ToggleSwitch
                  checked={notificaciones.push}
                  onChange={() => handleToggleNotificacion('push')}
                  label="Notificaciones Push"
                />
                <ToggleSwitch
                  checked={notificaciones.nuevosUsuarios}
                  onChange={() => handleToggleNotificacion('nuevosUsuarios')}
                  label="Alertas de Nuevos Usuarios"
                />
                <ToggleSwitch
                  checked={notificaciones.nuevasRifas}
                  onChange={() => handleToggleNotificacion('nuevasRifas')}
                  label="Alertas de Nuevas Rifas"
                />
                <ToggleSwitch
                  checked={notificaciones.ventas}
                  onChange={() => handleToggleNotificacion('ventas')}
                  label="Alertas de Ventas"
                />
                <ToggleSwitch
                  checked={notificaciones.reportes}
                  onChange={() => handleToggleNotificacion('reportes')}
                  label="Reportes Automáticos"
                />
              </div>
            </TarjetaAnimada>

            {/* Exportación de Reportes */}
            <TarjetaAnimada variant="glass" hoverEffect="lift" padding="lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-green-500/20 rounded-xl">
                  <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-text-primary">Exportación de Reportes</h3>
                  <p className="text-sm text-text-secondary">Descarga datos en diferentes formatos</p>
                </div>
              </div>

              <div className="space-y-4 border-t border-dark-border pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleExportar('pdf')}
                    className="flex flex-col items-center gap-3 p-6 bg-dark-tertiary/50 rounded-xl hover:bg-dark-tertiary transition-all duration-300 group"
                  >
                    <svg className="w-10 h-10 text-red-400 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <span className="font-medium text-text-primary">Exportar PDF</span>
                  </button>
                  
                  <button
                    onClick={() => handleExportar('excel')}
                    className="flex flex-col items-center gap-3 p-6 bg-dark-tertiary/50 rounded-xl hover:bg-dark-tertiary transition-all duration-300 group"
                  >
                    <svg className="w-10 h-10 text-green-400 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="font-medium text-text-primary">Exportar Excel</span>
                  </button>
                </div>

                <div className="bg-dark-tertiary/30 rounded-lg p-4">
                  <p className="text-sm text-text-secondary mb-2">Reportes disponibles:</p>
                  <ul className="text-sm text-text-primary space-y-1">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-primary-400 rounded-full"></span>
                      Usuarios registrados
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-primary-400 rounded-full"></span>
                      Rifas y ventas
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-primary-400 rounded-full"></span>
                      Estadísticas financieras
                    </li>
                  </ul>
                </div>
              </div>
            </TarjetaAnimada>

            {/* Analítica Avanzada */}
            <TarjetaAnimada variant="glass" hoverEffect="lift" padding="lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-purple-500/20 rounded-xl">
                  <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-text-primary">Panel de Analítica Avanzada</h3>
                  <p className="text-sm text-text-secondary">Configuración de métricas y tracking</p>
                </div>
              </div>

              <div className="space-y-1 border-t border-dark-border pt-4">
                <ToggleSwitch
                  checked={analitica.tracking}
                  onChange={() => setAnalitica(p => ({ ...p, tracking: !p.tracking }))}
                  label="Tracking de Usuarios"
                />
                <ToggleSwitch
                  checked={analitica.cookies}
                  onChange={() => setAnalitica(p => ({ ...p, cookies: !p.cookies }))}
                  label="Cookies de Terceros"
                />
                <ToggleSwitch
                  checked={analitica.googleAnalytics}
                  onChange={() => setAnalitica(p => ({ ...p, googleAnalytics: !p.googleAnalytics }))}
                  label="Google Analytics"
                />
                <ToggleSwitch
                  checked={analitica.tiempoReal}
                  onChange={() => setAnalitica(p => ({ ...p, tiempoReal: !p.tiempoReal }))}
                  label="Estadísticas en Tiempo Real"
                />
              </div>

              <div className="mt-4 p-4 bg-dark-tertiary/30 rounded-lg">
                <p className="text-xs text-text-secondary">
                  <span className="text-primary-400 font-medium">Nota:</span> Los cambios en la configuración de analítica pueden tardar hasta 24 horas en aplicarse completamente.
                </p>
              </div>
            </TarjetaAnimada>

            {/* Integración SMTP */}
            <TarjetaAnimada variant="glass" hoverEffect="lift" padding="lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-orange-500/20 rounded-xl">
                  <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-text-primary">Integración con Correo (SMTP)</h3>
                  <p className="text-sm text-text-secondary">Configuración del servidor de correo</p>
                </div>
              </div>

              <div className="space-y-4 border-t border-dark-border pt-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Servidor SMTP</label>
                  <input
                    type="text"
                    value={smtpConfig.host}
                    onChange={(e) => setSmtpConfig(p => ({ ...p, host: e.target.value }))}
                    className="w-full px-4 py-3 bg-dark-tertiary border border-dark-border rounded-lg text-text-primary focus:outline-none focus:border-primary-500 transition"
                    placeholder="smtp.ejemplo.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Puerto</label>
                    <input
                      type="text"
                      value={smtpConfig.port}
                      onChange={(e) => setSmtpConfig(p => ({ ...p, port: e.target.value }))}
                      className="w-full px-4 py-3 bg-dark-tertiary border border-dark-border rounded-lg text-text-primary focus:outline-none focus:border-primary-500 transition"
                      placeholder="587"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={smtpConfig.ssl}
                        onChange={(e) => setSmtpConfig(p => ({ ...p, ssl: e.target.checked }))}
                        className="w-5 h-5 rounded border-dark-border bg-dark-tertiary text-primary-500 focus:ring-primary-500"
                      />
                      <span className="text-text-primary">Usar SSL/TLS</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Usuario</label>
                  <input
                    type="email"
                    value={smtpConfig.usuario}
                    onChange={(e) => setSmtpConfig(p => ({ ...p, usuario: e.target.value }))}
                    className="w-full px-4 py-3 bg-dark-tertiary border border-dark-border rounded-lg text-text-primary focus:outline-none focus:border-primary-500 transition"
                    placeholder="correo@ejemplo.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Contraseña</label>
                  <input
                    type="password"
                    value={smtpConfig.password}
                    onChange={(e) => setSmtpConfig(p => ({ ...p, password: e.target.value }))}
                    className="w-full px-4 py-3 bg-dark-tertiary border border-dark-border rounded-lg text-text-primary focus:outline-none focus:border-primary-500 transition"
                    placeholder="••••••••"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <BotonAnimado
                    variant="primary"
                    onClick={handleGuardarSMTP}
                    className="flex-1"
                  >
                    Guardar Configuración
                  </BotonAnimado>
                  <BotonAnimado
                    variant="outline"
                    onClick={() => alert('Enviando email de prueba...')}
                  >
                    Probar Conexión
                  </BotonAnimado>
                </div>
              </div>
            </TarjetaAnimada>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AjustesPage;
