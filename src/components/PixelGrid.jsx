import { useEffect, useRef } from 'react';
import { reducedMotion } from '../hooks.js';

// Фон-сетка из клеток: медленно ползёт по диагонали, клетки под курсором вспыхивают и гаснут
export default function PixelGrid({ size = 44, speed = 0.18 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = reducedMotion();
    const glow = new Map(); // "cx,cy" -> alpha
    const colors = ['57,255,136', '255,62,165', '56,232,255'];
    let w = 0;
    let h = 0;
    let off = 0;
    let raf = 0;
    let mouse = null;
    let colorIdx = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
      const cx = Math.floor((mouse.x - off) / size);
      const cy = Math.floor((mouse.y - off) / size);
      const key = `${cx},${cy}`;
      if (!glow.has(key) || glow.get(key).a < 0.5) {
        colorIdx = (colorIdx + 1) % colors.length;
        glow.set(key, { a: 1, c: colors[colorIdx] });
      }
    };

    const draw = () => {
      if (!still) off = (off + speed) % size;
      ctx.clearRect(0, 0, w, h);

      glow.forEach((v, key) => {
        const [cx, cy] = key.split(',').map(Number);
        ctx.fillStyle = `rgba(${v.c},${v.a * 0.28})`;
        ctx.fillRect(cx * size + off, cy * size + off, size, size);
        v.a -= 0.012;
        if (v.a <= 0) glow.delete(key);
      });

      ctx.strokeStyle = 'rgba(160,160,255,0.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = off; x < w; x += size) {
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, h);
      }
      for (let y = off; y < h; y += size) {
        ctx.moveTo(0, Math.round(y) + 0.5);
        ctx.lineTo(w, Math.round(y) + 0.5);
      }
      ctx.stroke();
      raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [size, speed]);

  return <canvas ref={ref} className="pixel-grid" aria-hidden="true" />;
}
