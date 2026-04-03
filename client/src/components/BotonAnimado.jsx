import React, { useState, useRef, useEffect } from 'react';

/**
 * Componente BotonAnimado
 * Botones con efectos hover transformativos y 
 * respuestas táctiles animadas al hacer click
 */

/**
 * Variantes de botón
 */
const BUTTON_VARIANTS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  accent: 'btn-accent',
  outline: 'btn-outline',
  gradient: 'btn-gradient-animated',
  ghost: 'bg-transparent hover:bg-dark-tertiary text-text-primary',
};

/**
 * Tamaños de botón
 */
const BUTTON_SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
  xl: 'px-8 py-4 text-xl',
};

/**
 * Iconos para estados
 */
const LoadingIcon = () => (
  <svg 
    className="animate-spin w-5 h-5" 
    fill="none" 
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle 
      className="opacity-25" 
      cx="12" 
      cy="12" 
      r="10" 
      stroke="currentColor" 
      strokeWidth="4" 
    />
    <path 
      className="opacity-75" 
      fill="currentColor" 
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

const CheckIcon = () => (
  <svg 
    className="w-5 h-5" 
    fill="none" 
    stroke="currentColor" 
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M5 13l4 4L19 7" 
    />
  </svg>
);

/**
 * BotonAnimado - Componente principal
 */
const BotonAnimado = ({
  children,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  isLoading = false,
  isSuccess = false,
  disabled = false,
  fullWidth = false,
  onClick,
  className = '',
  ripple = true,
  type = 'button',
  ...props
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState([]);
  const buttonRef = useRef(null);
  
  // Generar onda ripple
  const createRipple = (event) => {
    if (!ripple || disabled || isLoading) return;
    
    const button = buttonRef.current;
    if (!button) return;
    
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    const newRipple = {
      id: Date.now(),
      x,
      y,
      size,
    };
    
    setRipples((prev) => [...prev, newRipple]);
    
    // Eliminar el ripple después de la animación
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 600);
  };
  
  const handleClick = (event) => {
    createRipple(event);
    if (onClick && !disabled && !isLoading) {
      onClick(event);
    }
  };
  
  // Determinar contenido del botón
  const renderContent = () => {
    if (isLoading) {
      return (
        <span className="flex items-center justify-center gap-2">
          <LoadingIcon />
          <span>Cargando...</span>
        </span>
      );
    }
    
    if (isSuccess) {
      return (
        <span className="flex items-center justify-center gap-2">
          <CheckIcon />
          <span>Completado</span>
        </span>
      );
    }
    
    return (
      <span className="flex items-center justify-center gap-2">
        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </span>
    );
  };
  
  // Clases base
  const baseClasses = `
    ${BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary}
    ${BUTTON_SIZES[size] || BUTTON_SIZES.md}
    ${fullWidth ? 'w-full' : ''}
    relative
    overflow-hidden
    font-medium
    select-none
    transition-all
    duration-300
    ease-out
    focus:outline-none
    focus-visible:ring-2
    focus-visible:ring-primary-500
    focus-visible:ring-offset-2
    focus-visible:ring-offset-dark-primary
  `;
  
  // Efectos según estado
  const getStateStyles = () => {
    if (disabled || isLoading) {
      return 'opacity-50 cursor-not-allowed';
    }
    
    if (isPressed) {
      return 'scale-[0.97]';
    }
    
    return '';
  };
  
  return (
    <button
      ref={buttonRef}
      type={type}
      className={`${baseClasses} ${getStateStyles()} ${className}`}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      aria-disabled={disabled}
      {...props}
    >
      {/* Contenido principal */}
      <span className="relative z-10 flex items-center justify-center gap-2">
        {renderContent()}
      </span>
      
      {/* Efectos de ripple */}
      {ripple && ripples.map((rippleItem) => (
        <span
          key={rippleItem.id}
          className="absolute rounded-full bg-white/30 pointer-events-none animate-ripple"
          style={{
            left: rippleItem.x,
            top: rippleItem.y,
            width: rippleItem.size,
            height: rippleItem.size,
            marginLeft: -rippleItem.size / 2,
            marginTop: -rippleItem.size / 2,
          }}
          aria-hidden="true"
        />
      ))}
      
      {/* Efecto de brillo en hover */}
      {isHovered && !disabled && !isLoading && (
        <span 
          className="absolute inset-0 pointer-events-none overflow-hidden rounded-inherit"
          aria-hidden="true"
        >
          <span 
            className="absolute -inset-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"
            style={{
              transform: 'skewX(-20deg)',
            }}
          />
        </span>
      )}
    </button>
  );
};

/**
 * BotonIcono - Botón solo con icono
 */
const BotonIcono = ({
  icon,
  variant = 'ghost',
  size = 'md',
  ariaLabel,
  ...props
}) => {
  const sizeConfig = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-14 h-14',
  };
  
  const iconSizeConfig = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-7 h-7',
  };
  
  return (
    <BotonAnimado
      variant={variant}
      size={size}
      className={`${sizeConfig[size]} p-0 flex items-center justify-center rounded-full`}
      aria-label={ariaLabel}
      {...props}
    >
      <span className={iconSizeConfig[size]}>{icon}</span>
    </BotonAnimado>
  );
};

/**
 * BotonGrupo - Grupo de botones relacionados
 */
const BotonGrupo = ({
  children,
  variant = 'outline',
  size = 'md',
  className = '',
}) => {
  const [activeIndex, setActiveIndex] = useState(null);
  
  // Clonar children con props adicionales
  const childrenWithProps = React.Children.map(children, (child, index) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        variant: index === activeIndex ? 'primary' : variant,
        size,
        onClick: (...args) => {
          setActiveIndex(index);
          if (child.props.onClick) {
            child.props.onClick(...args);
          }
        },
        className: `
          ${index === 0 ? 'rounded-r-none border-r-0' : ''}
          ${index === React.Children.count(children) - 1 ? 'rounded-l-none' : ''}
          ${index !== activeIndex ? 'hover:scale-100' : ''}
          ${child.props.className || ''}
        `,
      });
    }
    return child;
  });
  
  return (
    <div className={`flex ${className}`}>
      {childrenWithProps}
    </div>
  );
};

/**
 * BotonDesplegable - Botón con menú desplegable
 */
const BotonDesplegable = ({
  children,
  opciones = [],
  onSelect = () => {},
  variant = 'primary',
  size = 'md',
  icon,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  // Cerrar al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  // Cerrar con Escape
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen]);
  
  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <BotonAnimado
        variant={variant}
        size={size}
        rightIcon={
          <svg 
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        }
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {children || 'Opciones'}
      </BotonAnimado>
      
      {/* Menú desplegable */}
      {isOpen && (
        <div 
          className="absolute left-0 mt-2 w-48 bg-dark-card border border-dark-border rounded-lg shadow-xl z-50 overflow-hidden animate-fadeInScale"
          role="menu"
        >
          {opciones.map((opcion, index) => (
            <button
              key={index}
              className="w-full px-4 py-2 text-left text-text-primary hover:bg-dark-tertiary transition-colors duration-150 flex items-center gap-2"
              onClick={() => {
                onSelect(opcion);
                setIsOpen(false);
              }}
              role="menuitem"
            >
              {opcion.icon && <span className="w-5 h-5">{opcion.icon}</span>}
              {opcion.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/**
 * BotonFlotante - Botón flotante para acciones principales
 */
const BotonFlotante = ({
  icon,
  variant = 'primary',
  size = 'lg',
  position = 'bottom-right', // 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  onClick,
  ariaLabel,
  className = '',
  ...props
}) => {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 500);
    return () => clearTimeout(timer);
  }, []);
  
  const positionConfig = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
  };
  
  return (
    <div
      className={`
        fixed ${positionConfig[position]}
        transition-all duration-500 ease-out
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
        ${className}
      `}
    >
      <BotonAnimado
        variant={variant}
        size={size}
        onClick={onClick}
        ariaLabel={ariaLabel}
        className="rounded-full shadow-xl hover:shadow-2xl"
        {...props}
      >
        {icon}
      </BotonAnimado>
    </div>
  );
};

export { 
  BotonAnimado as default, 
  BotonAnimado, 
  BotonIcono, 
  BotonGrupo, 
  BotonDesplegable, 
  BotonFlotante,
  BUTTON_VARIANTS,
  BUTTON_SIZES,
};
