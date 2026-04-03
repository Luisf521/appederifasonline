import React, { useEffect, useRef, useState } from 'react';

/**
 * Componente de gráfico de barras animado
 */
export const BarChart = ({ 
  data = [],
  labels = [],
  color = '#3b82f6',
  title = '',
  height = 300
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
  
  const maxValue = Math.max(...data, 1);
  
  return (
    <div ref={chartRef} className="bg-dark-card/80 backdrop-blur-sm rounded-xl p-6 border border-dark-border">
      {title && <h3 className="text-lg font-bold text-text-primary mb-4">{title}</h3>}
      <div className="flex items-end gap-2" style={{ height }}>
        {data.map((value, index) => (
          <div key={index} className="flex-1 flex flex-col items-center gap-2">
            <div className="relative w-full group">
              <div
                className="w-full rounded-t-lg transition-all duration-700 ease-out hover:opacity-80"
                style={{
                  backgroundColor: color,
                  height: isVisible ? `${(value / maxValue) * 100}%` : '0%',
                  transitionDelay: `${index * 50}ms`,
                  minHeight: isVisible ? '4px' : '0px'
                }}
              />
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-dark-tertiary px-2 py-1 rounded text-xs text-text-primary opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {value}
              </div>
            </div>
            <span className="text-xs text-text-secondary text-center rotate-0 truncate w-full">
              {labels[index]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Componente de gráfico circular (Pie Chart)
 */
export const PieChart = ({ 
  data = [],
  labels = [],
  colors = ['#3b82f6', '#22c55e', '#f97316', '#8b5cf6', '#ef4444'],
  title = ''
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
  
  const total = data.reduce((sum, val) => sum + val, 0);
  let currentAngle = 0;
  
  return (
    <div ref={chartRef} className="bg-dark-card/80 backdrop-blur-sm rounded-xl p-6 border border-dark-border">
      {title && <h3 className="text-lg font-bold text-text-primary mb-4">{title}</h3>}
      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="relative w-48 h-48">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            {data.map((value, index) => {
              const percentage = value / total;
              const angle = percentage * 360;
              const x1 = 50 + 40 * Math.cos((currentAngle * Math.PI) / 180);
              const y1 = 50 + 40 * Math.sin((currentAngle * Math.PI) / 180);
              const x2 = 50 + 40 * Math.cos(((currentAngle + angle) * Math.PI) / 180);
              const y2 = 50 + 40 * Math.sin(((currentAngle + angle) * Math.PI) / 180);
              const largeArc = angle > 180 ? 1 : 0;
              
              const pathData = `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`;
              
              const startAngle = currentAngle;
              currentAngle += angle;
              
              return (
                <path
                  key={index}
                  d={pathData}
                  fill={colors[index % colors.length]}
                  stroke="rgba(15, 23, 42, 0.8)"
                  strokeWidth="2"
                  className="transition-all duration-500 hover:opacity-80 cursor-pointer"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'scale(1)' : 'scale(0.8)',
                    transformOrigin: 'center',
                    transitionDelay: `${index * 100}ms`
                  }}
                >
                  <title>{`${labels[index]}: ${value} (${((value/total)*100).toFixed(1)}%)`}</title>
                </path>
              );
            })}
            <circle cx="50" cy="50" r="25" fill="rgba(15, 23, 42, 0.9)" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold text-text-primary">{total}</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {labels.map((label, index) => (
            <div key={index} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: colors[index % colors.length] }}
              />
              <span className="text-sm text-text-secondary">
                {label}: {data[index]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * Componente de gráfico de líneas
 */
export const LineChart = ({ 
  data = [],
  labels = [],
  color = '#3b82f6',
  title = '',
  height = 300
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
  
  const maxValue = Math.max(...data, 1);
  const minValue = Math.min(...data, 0);
  const range = maxValue - minValue || 1;
  
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1 || 1)) * 100;
    const y = 100 - ((value - minValue) / range) * 100;
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <div ref={chartRef} className="bg-dark-card/80 backdrop-blur-sm rounded-xl p-6 border border-dark-border">
      {title && <h3 className="text-lg font-bold text-text-primary mb-4">{title}</h3>}
      <div className="relative" style={{ height }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map(y => (
            <line
              key={y}
              x1="0" y1={y} x2="100" y2={y}
              stroke="rgba(148, 163, 184, 0.1)"
              strokeWidth="0.5"
            />
          ))}
          
          {/* Area under line */}
          <polygon
            points={`0,100 ${points} 100,100`}
            fill={color}
            fillOpacity="0.1"
            className="transition-all duration-1000"
            style={{ opacity: isVisible ? 1 : 0 }}
          />
          
          {/* Line */}
          <polyline
            points={points}
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-1000"
            style={{ 
              opacity: isVisible ? 1 : 0,
              strokeDasharray: isVisible ? 'none' : '1000',
              strokeDashoffset: isVisible ? '0' : '1000'
            }}
          />
          
          {/* Data points */}
          {data.map((value, index) => {
            const x = (index / (data.length - 1 || 1)) * 100;
            const y = 100 - ((value - minValue) / range) * 100;
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="1.5"
                fill={color}
                className="transition-all duration-300 hover:r-3"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transitionDelay: `${index * 50}ms`
                }}
              >
                <title>{`${labels[index]}: ${value}`}</title>
              </circle>
            );
          })}
        </svg>
        
        {/* X-axis labels */}
        <div className="flex justify-between mt-2">
          {labels.filter((_, i) => i % Math.ceil(labels.length / 6) === 0).map((label, index) => (
            <span key={index} className="text-xs text-text-secondary">
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * Componente de estadística con icono
 */
export const StatCard = ({ icon, value, label, color = 'blue', trend }) => {
  const colors = {
    blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-400',
    green: 'from-green-500/20 to-green-600/20 border-green-500/30 text-green-400',
    orange: 'from-orange-500/20 to-orange-600/20 border-orange-500/30 text-orange-400',
    purple: 'from-purple-500/20 to-purple-600/20 border-purple-500/30 text-purple-400',
  };
  
  return (
    <div className={`bg-gradient-to-br ${colors[color]} rounded-xl p-6 border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02]`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-3xl font-bold text-white">{value}</p>
          <p className="text-sm text-text-secondary mt-1">{label}</p>
          {trend && (
            <p className={`text-xs mt-2 ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs mes anterior
            </p>
          )}
        </div>
        <div className="p-3 bg-white/10 rounded-lg">
          {icon}
        </div>
      </div>
    </div>
  );
};
