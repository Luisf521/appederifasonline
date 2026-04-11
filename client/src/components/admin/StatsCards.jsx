import React, { useEffect, useRef, useState } from 'react';

/**
 * Componente de gráfico de barras animado
 */
const BarChart = ({ 
  data = [30, 45, 35, 50, 40, 55, 45, 60, 50, 65, 55, 70, 60, 75, 65, 70, 60, 65, 55, 60],
  color = '#3b82f6',
  height = 60
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const chartRef = useRef(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    
    if (chartRef.current) {
      observer.observe(chartRef.current);
    }
    
    return () => observer.disconnect();
  }, []);
  
  const maxValue = Math.max(...data);
  
  return (
    <div ref={chartRef} className="flex items-end gap-1" style={{ height }}>
      {data.map((value, index) => (
        <div
          key={index}
          className="flex-1 rounded-t-sm transition-all duration-700 ease-out"
          style={{
            backgroundColor: color,
            height: isVisible ? `${(value / maxValue) * 100}%` : '0%',
            transitionDelay: `${index * 30}ms`,
            opacity: 0.8 + (index / data.length) * 0.2
          }}
        />
      ))}
    </div>
  );
};

/**
 * Tarjeta de estadística con borde brillante
 */
const StatCard = ({ 
  title, 
  value, 
  subtitle, 
  percentage,
  icon,
  chartData,
  color,
  borderColor,
  delay = 0
}) => {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);
  
  const colorMap = {
    blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/50', text: 'text-blue-400', glow: 'shadow-blue-500/20' },
    orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/50', text: 'text-orange-400', glow: 'shadow-orange-500/20' },
    green: { bg: 'bg-green-500/10', border: 'border-green-500/50', text: 'text-green-400', glow: 'shadow-green-500/20' },
    purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/50', text: 'text-purple-400', glow: 'shadow-purple-500/20' },
  };
  
  const colors = colorMap[color] || colorMap.blue;
  
  return (
    <div
      className={`
        relative rounded-2xl p-5 bg-dark-card/80 backdrop-blur-sm border-2 ${colors.border}
        transition-all duration-500 ease-out
        hover:shadow-lg ${colors.glow} hover:scale-[1.02]
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
      `}
      style={{
        background: `linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.9) 100%)`,
        boxShadow: `0 0 30px ${borderColor}20, inset 0 1px 0 rgba(255,255,255,0.1)`
      }}
    >
      {/* Efecto de brillo en el borde */}
      <div 
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          background: `linear-gradient(135deg, ${borderColor}10 0%, transparent 50%, ${borderColor}10 100%)`
        }}
      />
      
      <div className="relative z-10">
        {/* Título */}
        <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">
          {title}
        </h3>
        
        {/* Contenido principal */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            {/* Valor principal */}
            <div className="text-2xl font-bold text-white mb-1">
              {value}
            </div>
            
            {/* Porcentaje */}
            {percentage && (
              <div className={`text-sm font-medium ${percentage > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {percentage > 0 ? '+' : ''}{percentage}%
              </div>
            )}
            
            {/* Subtítulo */}
            {subtitle && (
              <p className="text-sm text-text-secondary mt-2">
                {subtitle}
              </p>
            )}
          </div>
          
          {/* Icono o gráfico */}
          {icon ? (
            <div className={`w-14 h-14 rounded-xl ${colors.bg} flex items-center justify-center border ${colors.border}`}>
              {icon}
            </div>
          ) : chartData ? (
            <div className="w-32">
              <BarChart data={chartData} color={borderColor} height={60} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/**
 * Componente StatsCards - Conjunto de tarjetas de estadísticas
 */
const StatsCards = ({ stats }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Generar datos de gráfico basados en datos reales (últimos 20 días simulados)
  const ventasData = stats?.ventas?.ventasTotales 
    ? Array.from({ length: 20 }, (_, i) => Math.floor((stats.ventas.ventasTotales / 20) * (0.5 + Math.random())))
    : [30, 45, 35, 50, 40, 55, 45, 60, 50, 65, 55, 70, 60, 75, 65, 70, 60, 65, 55, 60];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Total de Ventas */}
      <StatCard
        title="TOTAL DE VENTAS"
        value={formatPrice(stats?.ventas?.ventasTotales || 0)}
        subtitle={`${stats?.ventas?.comprasTotales || 0} compras realizadas`}
        chartData={ventasData}
        color="blue"
        borderColor="#3b82f6"
        delay={0}
      />
      
      {/* Rifas Activas */}
      <StatCard
        title="RIFAS ACTIVAS"
        value={`${stats?.rifas?.activas || 0} Rifas`}
        subtitle={`${stats?.rifas?.pendientes || 0} en espera • ${stats?.rifas?.totales || 0} totales`}
        icon={
          <svg className="w-7 h-7 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
          </svg>
        }
        color="orange"
        borderColor="#f97316"
        delay={100}
      />
      
      {/* Usuarios Registrados */}
      <StatCard
        title="USUARIOS REGISTRADOS"
        value={(stats?.usuarios?.totales || 0).toLocaleString()}
        subtitle={`${stats?.usuarios?.compradores || 0} compradores • ${stats?.usuarios?.creadores || 0} creadores`}
        icon={
          <svg className="w-7 h-7 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        }
        color="green"
        borderColor="#22c55e"
        delay={200}
      />
    </div>
  );
};

export default StatsCards;
