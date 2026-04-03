import React, { useState, useRef, useEffect } from 'react';

/**
 * Componente TarjetaAnimada
 * Tarjetas de contenido con animaciones hover avanzadas,
 * efectos de elevación y micro-interacciones
 */

/**
 * Variantes de tarjeta
 */
const TARJETA_VARIANTS = {
  default: 'bg-dark-card border-dark-border',
  glow: 'card-glow bg-dark-card/80',
  glass: 'bg-dark-card/60 backdrop-blur-md border-dark-border/50',
  gradient: 'bg-gradient-to-br from-dark-card to-dark-secondary border-transparent',
};

/**
 * Tipos de hover animation
 */
const HOVER_EFFECTS = {
  lift: 'translateY(-8px)',
  scale: 'scale(1.02)',
  glow: 'shadow-glow',
  border: 'border-primary-500',
 组合: 'translateY(-4px) scale(1.01)',
};

/**
 * TarjetaAnimada - Componente principal
 */
export const TarjetaAnimada = ({
  children,
  variant = 'default',
  hoverEffect = 'lift',
  padding = 'md', // 'none' | 'sm' | 'md' | 'lg'
  borderRadius = 'lg', // 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
  showBorderGradient = false,
  disabled = false,
  onClick,
  className = '',
  ...props
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef(null);
  
  // Animación de entrada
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
    
    if (cardRef.current) {
      observer.observe(cardRef.current);
    }
    
    return () => observer.disconnect();
  }, []);
  
  // Configuración de padding
  const paddingConfig = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };
  
  // Configuración de border radius
  const radiusConfig = {
    none: 'rounded-none',
    sm: 'rounded',
    md: 'rounded-lg',
    lg: 'rounded-xl',
    xl: 'rounded-2xl',
    full: 'rounded-full',
  };
  
  // Determinar si es clickeable
  const isClickable = !!onClick || props.href;
  
  // Estilos base
  const baseStyles = `
    ${paddingConfig[padding]}
    ${radiusConfig[borderRadius]}
    ${TARJETA_VARIANTS[variant]}
    border
    transition-all
    duration-300
    ease-out
    ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
  `;
  
  // Efectos hover según el tipo
  const getHoverTransform = () => {
    if (disabled) return '';
    
    switch (hoverEffect) {
      case 'lift':
        return isHovered ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)';
      case 'scale':
        return isHovered ? 'scale(1.03)' : 'scale(1)';
      case 'glow':
        return isHovered ? 'translateY(-4px)' : 'translateY(0)';
      case 'border':
        return isHovered ? 'translateY(-2px) scale(1.01) border-primary-500' : 'translateY(0) scale(1)';
      default:
        return isHovered ? 'translateY(-4px) scale(1.01)' : 'translateY(0) scale(1)';
    }
  };
  
  // Efecto de sombra
  const getShadowEffect = () => {
    if (disabled) return '';
    
    if (isHovered) {
      return 'shadow-xl shadow-primary-500/10';
    }
    return 'shadow-md';
  };
  
  // Efecto de borde brillante
  const renderBorderGradient = () => {
    if (!showBorderGradient && !isHovered) return null;
    
    return (
      <div 
        className={`
          absolute inset-0 ${radiusConfig[borderRadius]} pointer-events-none
          transition-opacity duration-300
          ${isHovered ? 'opacity-100' : showBorderGradient ? 'opacity-100' : 'opacity-0'}
        `}
        aria-hidden="true"
      >
        <div className={`absolute inset-0 ${radiusConfig[borderRadius]} p-[2px]`}>
          <div className={`w-full h-full ${radiusConfig[borderRadius]} bg-gradient-to-br from-primary-500 via-secondary-500 to-accent-500`} />
        </div>
      </div>
    );
  };
  
  const content = (
    <div
      ref={cardRef}
      className={`
        relative
        ${baseStyles}
        ${getHoverTransform()}
        ${getShadowEffect()}
        ${isClickable && !disabled ? 'cursor-pointer' : ''}
        ${isPressed ? 'scale-[0.99]' : ''}
        ${className}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onClick={disabled ? undefined : onClick}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? getHoverTransform() : 'translateY(20px)',
        transitionDelay: '0ms',
      }}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable && !disabled ? 0 : undefined}
      aria-disabled={disabled}
      {...props}
    >
      {/* Borde con gradiente */}
      {renderBorderGradient()}
      
      {/* Contenido */}
      <div className="relative z-10">
        {children}
      </div>
      
      {/* Efecto shimmer en hover */}
      {isHovered && !disabled && (
        <div 
          className={`absolute inset-0 ${radiusConfig[borderRadius]} pointer-events-none overflow-hidden`}
          aria-hidden="true"
        >
          <div 
            className="absolute -inset-full bg-gradient-to-r from-transparent via-white/5 to-transparent"
            style={{
              animation: 'shimmer 2s ease-in-out infinite',
              transform: 'skewX(-20deg)',
            }}
          />
        </div>
      )}
    </div>
  );
  
  // Si es un enlace
  if (props.href) {
    return (
      <a 
        {...props}
        className={`block ${disabled ? 'pointer-events-none' : ''}`}
      >
        {content}
      </a>
    );
  }
  
  return content;
};

/**
 * TarjetaImagen - Tarjeta con imagen y overlay
 */
export const TarjetaImagen = ({
  imageSrc,
  imageAlt = '',
  overlay,
  overlayPosition = 'bottom', // 'bottom' | 'top' | 'full'
  children,
  aspectRatio = 'video', // 'video' | 'square' | 'portrait' | 'auto'
  ...props
}) => {
  const aspectConfig = {
    video: 'aspect-video',
    square: 'aspect-square',
    portrait: 'aspect-[3/4]',
    auto: '',
  };
  
  return (
    <TarjetaAnimada padding="none" {...props}>
      <div className={`relative ${aspectConfig[aspectRatio]}`}>
        {/* Imagen */}
        <img
          src={imageSrc}
          alt={imageAlt}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Overlay */}
        {overlay && (
          <div 
            className={`
              absolute left-0 right-0 p-4
              ${overlayPosition === 'bottom' ? 'bottom-0' : overlayPosition === 'top' ? 'top-0' : 'inset-0'}
              bg-gradient-to-t from-black/80 via-black/40 to-transparent
            `}
          >
            {overlay}
          </div>
        )}
        
        {/* Overlay para hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary-500/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
      </div>
      
      {/* Contenido adicional */}
      {children && (
        <div className="p-4">
          {children}
        </div>
      )}
    </TarjetaAnimada>
  );
};

/**
 * TarjetaEstadistica - Tarjeta para mostrar estadísticas
 */
export const TarjetaEstadistica = ({
  valor,
  label,
  icono,
 趋势, // 'up' | 'down' | 'neutral'
  cambio,
  color = 'primary', // 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error'
  ...props
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const colorConfig = {
    primary: 'from-primary-500 to-primary-600 text-primary-400',
    secondary: 'from-secondary-500 to-secondary-600 text-secondary-400',
    accent: 'from-accent-500 to-accent-600 text-accent-400',
    success: 'from-success-500 to-success-600 text-success-400',
    warning: 'from-warning-500 to-warning-600 text-warning-400',
    error: 'from-error-500 to-error-600 text-error-400',
  };
  
  const trendIcons = {
    up: '↑',
    down: '↓',
    neutral: '→',
  };
  
  const trendColors = {
    up: 'text-success-400',
    down: 'text-error-400',
    neutral: 'text-text-muted',
  };
  
  return (
    <TarjetaAnimada
      hoverEffect="lift"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Label */}
          <p className="text-sm text-text-muted mb-1">{label}</p>
          
          {/* Valor */}
          <p className={`text-2xl font-bold bg-gradient-to-r ${colorConfig[color]} bg-clip-text text-transparent`}>
            {valor}
          </p>
          
          {/* Cambio */}
          {cambio && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trendColors[trend] || trendColors.neutral}`}>
              <span>{trendIcons[trend] || trendIcons.neutral}</span>
              <span>{cambio}</span>
            </div>
          )}
        </div>
        
        {/* Icono */}
        {icono && (
          <div 
            className={`
              p-3 rounded-xl bg-gradient-to-br ${colorConfig[color]}
              transition-all duration-300
              ${isHovered ? 'scale-110 rotate-3' : ''}
            `}
          >
            {icono}
          </div>
        )}
      </div>
    </TarjetaAnimada>
  );
};

/**
 * TarjetaSkeleton - Estado de carga
 */
export const TarjetaSkeleton = ({ 
  showImage = true, 
  lines = 3,
  className = '',
}) => {
  return (
    <div className={`bg-dark-card rounded-xl border border-dark-border overflow-hidden ${className}`}>
      {/* Imagen */}
      {showImage && (
        <div className="aspect-video skeleton" />
      )}
      
      {/* Contenido */}
      <div className="p-4 space-y-3">
        {/* Título */}
        <div className="h-5 w-3/4 skeleton" />
        
        {/* Líneas de texto */}
        {Array.from({ length: lines }).map((_, index) => (
          <div 
            key={index} 
            className="h-4 skeleton"
            style={{ width: `${Math.random() * 40 + 60}%` }}
          />
        ))}
        
        {/* Botón */}
        <div className="h-10 w-full skeleton mt-4" />
      </div>
    </div>
  );
};

export default TarjetaAnimada;
