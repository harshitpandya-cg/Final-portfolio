import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

const ServicesBackground = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const isInView = useInView(containerRef, { amount: 0.05 });
  const prefersReduced = useReducedMotion();
  const [isTabVisible, setIsTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );

  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const isMobile = window.innerWidth < 768;
    const isTablet = window.innerWidth < 1024;
    const nodeCount = isMobile ? 12 : isTablet ? 20 : 32;
    const maxDist = isMobile ? 120 : isTablet ? 150 : 185;

    let width = (canvas.width = container.offsetWidth);
    let height = (canvas.height = container.offsetHeight);

    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: 1.5,
    }));

    const handleResize = () => {
      if (!container || !canvas) return;
      width = canvas.width = container.offsetWidth;
      height = canvas.height = container.offsetHeight;
    };

    const handlePointerMove = (e) => {
      if (isMobile || e.pointerType !== 'mouse') return;
      const rect = container.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', handleResize, { passive: true });
    container.parentElement?.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.parentElement?.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let rafId = null;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      if (!prefersReduced) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          if (!isMobile && pointerRef.current.active) {
            const dx = pointerRef.current.x - n.x;
            const dy = pointerRef.current.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 150 && dist > 1) {
              n.x -= (dx / dist) * 0.3;
              n.y -= (dy / dist) * 0.3;
            }
          }
        }
      }

      // Draw polygonal/triangular wireframe connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22;
            ctx.strokeStyle = `rgba(230, 228, 222, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw crisp geometric nodes
      ctx.fillStyle = 'rgba(230, 228, 222, 0.38)';
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced && isInView && isTabVisible) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      container.parentElement?.removeEventListener('pointermove', handlePointerMove);
      container.parentElement?.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [isInView, isTabVisible, prefersReduced]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

export default ServicesBackground;
