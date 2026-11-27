import { useEffect, useRef } from 'react';
import { reducedMotion } from '../hooks.js';

// Шлейф из пикселей за курсором (только для мыши)
export default function PixelTrail() {
  const ref = useRef(null);

  useEffect(() => {
    if (reducedMotion() || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const cell = 10;
    const palette = ['#39ff88', '#ff3ea5', '#38e8ff', '#ffd33d'];
    let parts = [];
    let raf = 0;
    let running = false;
    let last = '';

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const frame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, cell, cell);
        p.life -= 0.035;
      }
      ctx.globalAlpha = 1;
      if (parts.length) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const onMove = (e) => {
      const x = Math.floor(e.clientX / cell) * cell;
      const y = Math.floor(e.clientY / cell) * cell;
      const key = `${x},${y}`;
      if (key === last) return;
      last = key;
      parts.push({ x, y, life: 1, color: palette[Math.floor(Math.random() * palette.length)] });
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={ref} className="pixel-trail" aria-hidden="true" />;
}
