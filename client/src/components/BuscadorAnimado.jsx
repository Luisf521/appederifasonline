import React, { useState, useRef, useEffect } from 'react';

/**
 * Componente BuscadorAnimado
 * Campo de búsqueda con animaciones fluidas y micro-interacciones
 */

/**
 * Iconos SVG para el buscador
 */
const SearchIcon = ({ className = '' }) => (
  <svg 
    className={className} 
    fill="none" 
    stroke="currentColor" 
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
    />
  </svg>
);

const ClearIcon = ({ className = '' }) => (
  <svg 
    className={className} 
    fill="none" 
    stroke="currentColor" 
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M6 18L18 6M6 6l12 12" 
    />
  </svg>
);

/**
 * BuscadorAnimado - Componente principal
 */
const BuscadorAnimado = ({
  value = '',
  onChange = () => {},
  placeholder = 'Buscar...',
  onSearch = () => {},
  onFocus = () => {},
  onBlur = () => {},
  variant = 'default', // 'default' | 'rounded' | 'pill' | 'modern'
  size = 'md', // 'sm' | 'md' | 'lg'
  showIcon = true,
  showClear = true,
  autoFocus = false,
  className = '',
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isFilled, setIsFilled] = useState(false);
  const inputRef = useRef(null);
  
  // Estado para animación de entrada
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    // Animar entrada del componente
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);
  
  useEffect(() => {
    setIsFilled(value.length > 0);
  }, [value]);
  
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);
  
  // Tamaños
  const sizeConfig = {
    sm: {
      input: 'py-2 pl-9 pr-4 text-sm',
      icon: 'w-4 h-4 left-3',
      clear: 'w-4 h-4 right-3',
    },
    md: {
      input: 'py-3 pl-10 pr-4 text-base',
      icon: 'w-5 h-5 left-3',
      clear: 'w-5 h-5 right-3',
    },
    lg: {
      input: 'py-4 pl-12 pr-5 text-lg',
      icon: 'w-6 h-6 left-4',
      clear: 'w-5 h-5 right-4',
    },
  };
  
  const config = sizeConfig[size] || sizeConfig.md;
  
  // Variantes de estilo
  const variantStyles = {
    default: 'rounded-lg border-dark-border',
    rounded: 'rounded-full border-dark-border',
    pill: 'rounded-full border-primary-500/30',
    modern: 'rounded-xl border-dark-border bg-dark-card/50 backdrop-blur-sm',
  };
  
  const handleFocus = (e) => {
    setIsFocused(true);
    onFocus(e);
  };
  
  const handleBlur = (e) => {
    setIsFocused(false);
    onBlur(e);
  };
  
  const handleChange = (e) => {
    onChange(e.target.value);
  };
  
  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };
  
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onSearch(value);
    }
    if (e.key === 'Escape') {
      handleClear();
      inputRef.current?.blur();
    }
  };
  
  return (
    <div 
      className={`relative transition-all duration-300 ease-out ${className}`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(10px)',
      }}
    >
      {/* Contenedor del input */}
      <div className="relative">
        {/* Icono de búsqueda */}
        {showIcon && (
          <div
            className={`absolute ${config.icon} top-1/2 -translate-y-1/2 text-text-muted transition-all duration-300 ${
              isFocused ? 'text-primary-400 scale-110' : ''
            } ${isFilled ? 'text-primary-500' : ''}`}
            aria-hidden="true"
          >
            <SearchIcon />
          </div>
        )}
        
        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`
            w-full
            ${config.input}
            ${variantStyles[variant]}
            bg-dark-card
            text-text-primary
            placeholder:text-text-muted
            border-2
            transition-all
            duration-300
            ease-out
            focus:outline-none
            ${isFocused 
              ? 'border-primary-500 shadow-lg shadow-primary-500/20 scale-[1.02]' 
              : 'hover:border-dark-tertiary'
            }
            ${isFilled && !isFocused ? 'border-primary-500/50' : ''}
          `}
          role="searchbox"
          aria-label="Campo de búsqueda"
          aria-expanded={isFocused}
          {...props}
        />
        
        {/* Efecto de brillo en focus */}
        <div 
          className={`
            absolute inset-0 rounded-inherit pointer-events-none overflow-hidden
            transition-opacity duration-300
            ${variant === 'default' ? 'rounded-lg' : variant === 'rounded' || variant === 'pill' ? 'rounded-full' : 'rounded-xl'}
            ${isFocused ? 'opacity-100' : 'opacity-0'}
          `}
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 via-transparent to-secondary-500/10 animate-shimmer" />
        </div>
        
        {/* Botón de limpiar */}
        {showClear && isFilled && (
          <button
            type="button"
            onClick={handleClear}
            className={`
              absolute ${config.clear} top-1/2 -translate-y-1/2
              text-text-muted hover:text-text-primary
              transition-all duration-200
              hover:scale-110 active:scale-95
              focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
              rounded-full p-1
              hover:bg-dark-tertiary
            `}
            aria-label="Limpiar búsqueda"
          >
            <ClearIcon />
          </button>
        )}
      </div>
      
      {/* Indicador de resultados (opcional) */}
      {isFocused && value && (
        <div 
          className="absolute left-0 right-0 mt-2 py-2 px-3 bg-dark-card border border-dark-border rounded-lg shadow-xl animate-fadeIn"
          role="status"
          aria-live="polite"
        >
          <p className="text-sm text-text-muted">
            Presiona <kbd className="px-1.5 py-0.5 bg-dark-tertiary rounded text-xs font-mono">Enter</kbd> para buscar
          </p>
        </div>
      )}
    </div>
  );
};

/**
 * BuscadorAvanzado - Con sugerencias y historial
 */
const BuscadorAvanzado = ({
  suggestions = [],
  recentSearches = [],
  onSelectSuggestion = () => {},
  ...props
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const allSuggestions = [
    ...recentSearches.map(s => ({ text: s, type: 'recent' })),
    ...suggestions.map(s => ({ text: s, type: 'suggestion' })),
  ];
  
  const handleKeyDown = (e, value) => {
    if (!showSuggestions || allSuggestions.length === 0) return;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < allSuggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : allSuggestions.length - 1
        );
        break;
      case 'Enter':
        if (selectedIndex >= 0) {
          onSelectSuggestion(allSuggestions[selectedIndex].text);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };
  
  return (
    <div className="relative">
      <BuscadorAnimado
        {...props}
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        onKeyDown={(e) => handleKeyDown(e, props.value)}
      />
      
      {/* Sugerencias */}
      {showSuggestions && allSuggestions.length > 0 && (
        <div 
          className="absolute left-0 right-0 mt-2 bg-dark-card border border-dark-border rounded-lg shadow-xl overflow-hidden z-50 animate-fadeInScale"
          role="listbox"
          aria-label="Sugerencias de búsqueda"
        >
          {recentSearches.length > 0 && (
            <>
              <div className="px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider bg-dark-tertiary/50">
                Búsquedas recientes
              </div>
              {recentSearches.map((search, index) => (
                <button
                  key={`recent-${index}`}
                  className={`
                    w-full px-4 py-2 text-left text-text-primary hover:bg-dark-tertiary
                    transition-colors duration-150
                    ${selectedIndex === index ? 'bg-primary-500/20 text-primary-400' : ''}
                  `}
                  onClick={() => {
                    onSelectSuggestion(search);
                    setShowSuggestions(false);
                  }}
                  role="option"
                  aria-selected={selectedIndex === index}
                >
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {search}
                  </span>
                </button>
              ))}
            </>
          )}
          
          {suggestions.length > 0 && (
            <>
              <div className="px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider bg-dark-tertiary/50">
                Sugerencias
              </div>
              {suggestions.map((suggestion, index) => {
                const actualIndex = recentSearches.length + index;
                return (
                  <button
                    key={`suggestion-${index}`}
                    className={`
                      w-full px-4 py-2 text-left text-text-primary hover:bg-dark-tertiary
                      transition-colors duration-150
                      ${selectedIndex === actualIndex ? 'bg-primary-500/20 text-primary-400' : ''}
                    `}
                    onClick={() => {
                      onSelectSuggestion(suggestion);
                      setShowSuggestions(false);
                    }}
                    role="option"
                    aria-selected={selectedIndex === actualIndex}
                  >
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      {suggestion}
                    </span>
                  </button>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export { BuscadorAnimado as default, BuscadorAnimado, BuscadorAvanzado };
