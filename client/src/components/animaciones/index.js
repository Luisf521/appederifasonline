/**
 * Módulo de exportación centralizada de componentes animados
 * Proporciona una interfaz unificada para importar todos los 
 * componentes de animación y efectos visuales
 */

// Fondo dinámico
export { default as FuturisticBackground } from './FuturisticBackground';

// Logo animado
export { 
  default as LogoAnimado, 
  LogoPrincipal, 
  LogoIconSimple, 
  LogoMinimalista, 
  LogoAnimadoSVG 
} from './LogoAnimado';

// Campo de búsqueda animado
export { 
  default as BuscadorAnimado, 
  BuscadorAvanzado 
} from './BuscadorAnimado';

// Tarjeta animada
export { 
  default as TarjetaAnimada, 
  TarjetaImagen, 
  TarjetaEstadistica, 
  TarjetaSkeleton 
} from './TarjetaAnimada';

// Botón animado
export { 
  default as BotonAnimado, 
  BotonIcono, 
  BotonGrupo, 
  BotonDesplegable, 
  BotonFlotante,
  BUTTON_VARIANTS,
  BUTTON_SIZES 
} from './BotonAnimado';

/**
 * Ejemplo de uso:
 * 
 * import { 
 *   FuturisticBackground,
 *   LogoPrincipal,
 *   BuscadorAnimado,
 *   TarjetaAnimada,
 *   BotonAnimado
 * } from './components/animaciones';
 */
