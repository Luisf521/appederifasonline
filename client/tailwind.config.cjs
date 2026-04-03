/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        /* 
         * =============================================
         * COLORES PRINCIPALES - Paleta Dark Mode
         * =============================================
         * Fondos: Tonalidades de slate oscuro
         * Acentos: Azul eléctrico, Púrpura, Cian
         * =============================================
         */
        
        // Fondos - Escala de slate oscuro
        dark: {
          base: '#0f172a',      // Fondo principal - slate-900
          card: '#1e293b',      // Cards/modales - slate-800
          elevated: '#334155',  // Elementos elevados - slate-700
          border: '#475569',    // Bordes sutiles - slate-600
          'border-hover': '#64748b', // Bordes hover - slate-500
        },
        
        // Textos - Escala de grises claros
        text: {
          white: '#ffffff',     // Títulos
          primary: '#e2e8f0',   // Texto principal - slate-200
          secondary: '#94a3b8', // Texto secundario - slate-400
          muted: '#64748b',     // Texto desactivado - slate-500
        },
        
        /* 
         * =============================================
         * COLORES DE MARCA - 3 PRINCIPALES
         * Azul Eléctrico | Púrpura | Cian
         * =============================================
         */
        
        // Primary - Azul Eléctrico (#3b82f6)
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',  // Color base
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          light: 'rgba(59, 130, 246, 0.2)',
        },
        
        // Secondary - Púrpura (#8b5cf6)
        secondary: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#8b5cf6',  // Color base
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          light: 'rgba(139, 92, 246, 0.2)',
        },
        
        // Acent - Cian (#06b6d4)
        accent: {
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',  // Color base
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
          light: 'rgba(6, 182, 212, 0.2)',
        },
        
        // Estados
        success: {
          DEFAULT: '#06b6d4',
          light: 'rgba(6, 182, 212, 0.2)',
          dark: '#0891b2',
        },
        warning: {
          DEFAULT: '#f59e0b',
          light: 'rgba(245, 158, 11, 0.2)',
          dark: '#d97706',
        },
        error: {
          DEFAULT: '#ef4444',
          light: 'rgba(239, 68, 68, 0.2)',
          dark: '#dc2626',
        },
      },
      
      /* 
       * =============================================
       * TIPOGRAFÍA
       * =============================================
       */
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontWeight: {
        light: '300',
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
      
      /* 
       * =============================================
       * COLORES DE FONDO
       * =============================================
       */
      backgroundColor: {
        dark: {
          base: '#0f172a',
          card: '#1e293b',
          elevated: '#334155',
          input: '#1e293b',
        }
      },
      
      /* 
       * =============================================
       * COLORES DE TEXTO
       * =============================================
       */
      textColor: {
        dark: {
          primary: '#e2e8f0',
          secondary: '#94a3b8',
          muted: '#64748b',
          heading: '#ffffff',
        }
      },
      
      /* 
       * =============================================
       * COLORES DE BORDE
       * =============================================
       */
      borderColor: {
        dark: {
          DEFAULT: '#334155',
          hover: '#475569',
          focus: '#3b82f6',
        }
      },
      
      /* 
       * =============================================
       * BORDES REDONDEADOS
       * =============================================
       */
      borderRadius: {
        'sm': '0.375rem',   // 6px
        'DEFAULT': '0.5rem', // 8px
        'md': '0.625rem',   // 10px
        'lg': '0.75rem',    // 12px
        'xl': '1rem',       // 16px
        '2xl': '1.25rem',   // 20px
        'full': '9999px',
      },
      
      /* 
       * =============================================
       * SOMBRAS ADAPTADAS A FONDO OSCURO
       * =============================================
       */
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.3)',
        'DEFAULT': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.2)',
        'md': '0 10px 15px -3px rgba(0, 0, 0, 0.35), 0 4px 6px -4px rgba(0, 0, 0, 0.25)',
        'lg': '0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
        'xl': '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        'inner': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.2)',
        'none': 'none',
        // Sombras de color para botones
        'primary': '0 4px 6px -1px rgba(59, 130, 246, 0.3), 0 2px 4px -2px rgba(59, 130, 246, 0.2)',
        'secondary': '0 4px 6px -1px rgba(139, 92, 246, 0.3), 0 2px 4px -2px rgba(139, 92, 246, 0.2)',
        'accent': '0 4px 6px -1px rgba(6, 182, 212, 0.3), 0 2px 4px -2px rgba(6, 182, 212, 0.2)',
      },
      
      /* 
       * =============================================
       * TRANSICIONES
       * =============================================
       */
      transitionDuration: {
        '150': '150ms',
        '200': '200ms',  // Default
        '300': '300ms',
      },
      transitionTimingFunction: {
        'ease': 'ease',
        'ease-out': 'cubic-bezier(0, 0, 0.2, 1)',
        'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      
      /* 
       * =============================================
       * ESPACIADO
       * =============================================
       */
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      
      /* 
       * =============================================
       * ANIMACIONES PERSONALIZADAS
       * =============================================
       */
      animation: {
        'fade-in': 'fadeIn 300ms ease-out',
        'slide-in': 'slideIn 300ms ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}
