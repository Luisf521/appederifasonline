import React, { useState } from 'react';

/**
 * Componente LogoAnimado
 * Proporciona logotipos animados con efectos minimalistas
 * que refuerzan la identidad de marca sin distraer
 */

/**
 * Variantes de animación disponibles
 */
const ANIMATION_VARIANTS = {
  scale: 'scale',
  rotate: 'rotate',
  glow: 'glow',
  shimmer: 'shimmer',
  float: 'float',
};

/**
 * Icono SVG del logo
 */
const LogoIcon = ({ size = 32, variant = 'default' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
    xl: 'w-12 h-12',
  };
  
  const iconSize = sizeClasses[size] || sizeClasses.md;
  
  return (
    <svg 
      className={`${iconSize} logo-svg-transition`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="50%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
        stroke="url(#logoGradient)"
        filter={variant === 'glow' ? 'url(#glow)' : undefined}
      />
    </svg>
  );
};

/**
 * Logo principal animado con texto
 */
export const LogoPrincipal = ({ 
  size = 'md', 
  showText = true,
  animationVariant = 'scale',
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const sizeConfig = {
    sm: { icon: 24, text: 'text-lg' },
    md: { icon: 32, text: 'text-xl' },
    lg: { icon: 40, text: 'text-2xl' },
    xl: { icon: 48, text: 'text-3xl' },
  };
  
  const config = sizeConfig[size] || sizeConfig.md;
  
  const getAnimationStyle = () => {
    switch (animationVariant) {
      case ANIMATION_VARIANTS.rotate:
        return isHovered ? { transform: 'rotate(360deg)' } : {};
      case ANIMATION_VARIANTS.glow:
        return isHovered ? { filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.8))' } : {};
      case ANIMATION_VARIANTS.shimmer:
        return {};
      case ANIMATION_VARIANTS.float:
        return isHovered ? { transform: 'translateY(-3px)' } : {};
      case ANIMATION_VARIANTS.scale:
      default:
        return isHovered ? { transform: 'scale(1.1)' } : {};
    }
  };
  
  return (
    <div
      className={`flex items-center gap-2 logo-animated ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="img"
      aria-label="App2Rifas - Logo de la aplicación"
    >
      {/* Icono del logo */}
      <div 
        className="relative flex items-center justify-center p-2 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-600 transition-all duration-300"
        style={{
          ...getAnimationStyle(),
          transition: 'all 300ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {/* Efecto de brillo en hover */}
        <div 
          className={`absolute inset-0 rounded-lg bg-gradient-to-br from-primary-400/30 to-secondary-400/30 opacity-0 transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : ''
          }`}
          aria-hidden="true"
        />
        <LogoIcon size={config.icon} variant={animationVariant === 'glow' ? 'glow' : 'default'} />
      </div>
      
      {/* Texto del logo */}
      {showText && (
        <span 
          className={`font-bold ${config.text} text-gradient-animated transition-all duration-300 ${
            isHovered ? 'scale-105' : ''
          }`}
        >
          App2Rifas
        </span>
      )}
    </div>
  );
};

/**
 * LogoIconSimple - Solo el icono sin texto
 */
export const LogoIconSimple = ({ 
  size = 'md', 
  animationVariant = 'scale',
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const sizeConfig = {
    sm: 24,
    md: 32,
    lg: 40,
    xl: 48,
  };
  
  const iconSize = sizeConfig[size] || sizeConfig.md;
  
  const getAnimationStyle = () => {
    switch (animationVariant) {
      case ANIMATION_VARIANTS.rotate:
        return isHovered ? { transform: 'rotate(360deg)' } : {};
      case ANIMATION_VARIANTS.glow:
        return isHovered ? { filter: 'drop-shadow(0 0 15px rgba(59, 130, 246, 0.8))' } : {};
      case ANIMATION_VARIANTS.float:
        return isHovered ? { transform: 'translateY(-5px)' } : {};
      case ANIMATION_VARIANTS.scale:
      default:
        return isHovered ? { transform: 'scale(1.15)' } : {};
    }
  };
  
  return (
    <div
      className={`flex items-center justify-center p-2 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-600 cursor-pointer ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="img"
      aria-label="Logo App2Rifas"
      style={{
        ...getAnimationStyle(),
        transition: 'all 300ms cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      <LogoIcon size={iconSize} variant={animationVariant === 'glow' ? 'glow' : 'default'} />
    </div>
  );
};

/**
 * LogoMinimalista - Versión compacta para espacios pequeños
 */
export const LogoMinimalista = ({ className = '' }) => {
  return (
    <div
      className={`flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-600 ${className}`}
      role="img"
      aria-label="App2Rifas"
    >
      <svg 
        className="w-6 h-6 text-white transition-transform duration-300 hover:scale-110" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
        />
      </svg>
    </div>
  );
};

/**
 * LogoAnimadoSVG - Logo con SVG animado usando keyframes
 */
export const LogoAnimadoSVG = ({ className = '' }) => {
  return (
    <svg
      className={`logo-animated-svg ${className}`}
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="App2Rifas Logo"
    >
      <defs>
        <linearGradient id="animatedGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6">
            <animate attributeName="stop-color" values="#3b82f6;#8b5cf6;#06b6d4;#3b82f6" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="50%" stopColor="#8b5cf6">
            <animate attributeName="stop-color" values="#8b5cf6;#06b6d4;#3b82f6;#8b5cf6" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stopColor="#06b6d4">
            <animate attributeName="stop-color" values="#06b6d4;#3b82f6;#8b5cf6;#06b6d4" dur="4s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
        <filter id="animatedGlow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {/* Fondo con gradiente */}
      <rect 
        x="2" 
        y="2" 
        width="36" 
        height="36" 
        rx="8" 
        fill="url(#animatedGradient)"
      >
        <animate 
          attributeName="opacity" 
          values="0.9;1;0.9" 
          dur="2s" 
          repeatCount="indefinite" 
        />
      </rect>
      
      {/* Icono del ticket */}
      <path 
        d="M12 12h.02M12 8h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 018 16V12a4 4 0 014-4z"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        filter="url(#animatedGlow)"
      >
        <animate 
          attributeName="d" 
          values="M12 12h.02M12 8h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 018 16V12a4 4 0 014-4z;M12 12h.02M12 8h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 018 16V12a4 4 0 014-4z;M12 12h.02M12 8h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 018 16V12a4 4 0 014-4z"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>
      
      {/* Partículas decorativas */}
      <circle cx="8" cy="8" r="1.5" fill="white" opacity="0.6">
        <animate attributeName="opacity" values="0.6;1;0.6" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="cy" values="8;6;8" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx="32" cy="32" r="1.5" fill="white" opacity="0.6">
        <animate attributeName="opacity" values="0.6;1;0.6" dur="1.5s" repeatCount="indefinite" begin="0.5s" />
        <animate attributeName="cy" values="32;34;32" dur="2s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
};

export default LogoPrincipal;
