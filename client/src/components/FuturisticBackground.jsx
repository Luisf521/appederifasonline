import React, { useEffect, useRef, useState } from 'react';

/**
 * Componente de fondo dinámico futurista
 * Proporciona efectos visuales animados con partículas,
 * formas geométricas y gradientes para toda la aplicación
 */
const FuturisticBackground = () => {
  const canvasRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Detectar preferencia de movimiento reducido
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    
    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    let connectionLines = [];
    
    // Configuración responsive
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };
    
    // Clase Partícula
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.color = this.getRandomColor();
        this.opacity = Math.random() * 0.5 + 0.2;
        this.pulseSpeed = Math.random() * 0.02 + 0.01;
        this.pulseOffset = Math.random() * Math.PI * 2;
      }
      
      getRandomColor() {
        const colors = [
          '59, 130, 246',  // Azul
          '139, 92, 246',  // Púrpura
          '6, 182, 212',   // Cian
          '168, 85, 247',  // Violeta
        ];
        return colors[Math.floor(Math.random() * colors.length)];
      }
      
      update(time) {
        this.x += this.speedX;
        this.y += this.speedY;
        
        // Efecto de pulso
        this.currentOpacity = this.opacity + Math.sin(time * this.pulseSpeed + this.pulseOffset) * 0.2;
        
        // Rebote en los bordes
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
      }
      
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color}, ${this.currentOpacity || this.opacity})`;
        ctx.fill();
        
        // Glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = `rgba(${this.color}, 0.5)`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    
    // Inicializar partículas
    const initParticles = () => {
      const particleCount = Math.min(Math.floor(window.innerWidth / 20), 80);
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };
    
    // Dibujar línea de conexión entre partículas cercanas
    const drawConnections = () => {
      const maxDistance = 150;
      
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < maxDistance) {
            const opacity = (1 - distance / maxDistance) * 0.15;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(59, 130, 246, ${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };
    
    // Animación del grid futurista
    const drawGrid = (time) => {
      const gridSize = 60;
      const offset = (time * 0.01) % gridSize;
      
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.03)';
      ctx.lineWidth = 1;
      
      // Líneas verticales
      for (let x = -offset; x < canvas.width + gridSize; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      
      // Líneas horizontales
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    };
    
    // Dibujar formas geométricas
    const drawGeometricShapes = (time) => {
      const shapes = [
        { x: canvas.width * 0.1, y: canvas.height * 0.2, size: 100, type: 'hexagon', color: '59, 130, 246', rotation: time * 0.0002 },
        { x: canvas.width * 0.85, y: canvas.height * 0.7, size: 80, type: 'triangle', color: '139, 92, 246', rotation: -time * 0.0003 },
        { x: canvas.width * 0.7, y: canvas.height * 0.15, size: 60, type: 'circle', color: '6, 182, 212', rotation: time * 0.0001 },
        { x: canvas.width * 0.2, y: canvas.height * 0.8, size: 70, type: 'diamond', color: '168, 85, 247', rotation: -time * 0.0002 },
      ];
      
      shapes.forEach(shape => {
        ctx.save();
        ctx.translate(shape.x, shape.y);
        ctx.rotate(shape.rotation);
        ctx.strokeStyle = `rgba(${shape.color}, 0.08)`;
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        if (shape.type === 'hexagon') {
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            const x = Math.cos(angle) * shape.size;
            const y = Math.sin(angle) * shape.size;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
        } else if (shape.type === 'triangle') {
          ctx.moveTo(0, -shape.size);
          ctx.lineTo(shape.size * 0.866, shape.size * 0.5);
          ctx.lineTo(-shape.size * 0.866, shape.size * 0.5);
          ctx.closePath();
        } else if (shape.type === 'circle') {
          ctx.arc(0, 0, shape.size, 0, Math.PI * 2);
        } else if (shape.type === 'diamond') {
          ctx.moveTo(0, -shape.size);
          ctx.lineTo(shape.size * 0.7, 0);
          ctx.lineTo(0, shape.size);
          ctx.lineTo(-shape.size * 0.7, 0);
          ctx.closePath();
        }
        ctx.stroke();
        ctx.restore();
      });
    };
    
    // Gradientes de fondo animados
    const drawGradients = (time) => {
      // Gradiente superior izquierdo
      const gradient1 = ctx.createRadialGradient(
        canvas.width * 0.2, canvas.height * 0.2, 0,
        canvas.width * 0.2, canvas.height * 0.2, canvas.width * 0.5
      );
      gradient1.addColorStop(0, `rgba(59, 130, 246, ${0.05 + Math.sin(time * 0.001) * 0.02})`);
      gradient1.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Gradiente inferior derecho
      const gradient2 = ctx.createRadialGradient(
        canvas.width * 0.8, canvas.height * 0.8, 0,
        canvas.width * 0.8, canvas.height * 0.8, canvas.width * 0.5
      );
      gradient2.addColorStop(0, `rgba(139, 92, 246, ${0.05 + Math.cos(time * 0.001) * 0.02})`);
      gradient2.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Gradiente central
      const gradient3 = ctx.createRadialGradient(
        canvas.width * 0.5, canvas.height * 0.5, 0,
        canvas.width * 0.5, canvas.height * 0.5, canvas.width * 0.4
      );
      gradient3.addColorStop(0, 'rgba(6, 182, 212, 0.03)');
      gradient3.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient3;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    
    // Loop de animación
    const animate = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Dibujar elementos del fondo
      drawGradients(time);
      drawGrid(time);
      drawGeometricShapes(time);
      
      // Actualizar y dibujar partículas
      particles.forEach(particle => {
        particle.update(time);
        particle.draw();
      });
      
      // Dibujar conexiones
      drawConnections();
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    // Event listeners
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    animate(0);
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReducedMotion]);

  return (
    <>
      {/* Canvas para partículas y efectos animados */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: -1 }}
        aria-hidden="true"
      />
      
      {/* Overlay con gradientesCSS para dispositivos sin soporte de canvas */}
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: -1,
          background: `
            radial-gradient(ellipse at 20% 20%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 80%, rgba(139, 92, 246, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(6, 182, 212, 0.04) 0%, transparent 70%)
          `,
        }}
        aria-hidden="true"
      />
    </>
  );
};

export default FuturisticBackground;
