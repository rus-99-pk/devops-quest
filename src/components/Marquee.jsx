import { useEffect, useRef } from 'react';
import { reducedMotion } from '../hooks.js';

// Бегущая строка, которая разгоняется при скролле страницы (в духе ScrollVelocity)
export default function Marquee({ items, reverse = false, base = 0.7 }) {
  const trackRef = useRef(null);

  useEffect(() => {
    const el = trackRef.current;
    if (reducedMotion()) return undefined;
    let x = null;
    let vel = 0;
    let lastY = window.scrollY;
    let raf = 0;

    const tick = () => {
      const half = el.scrollWidth / 2;
      if (x === null) x = reverse ? -half : 0;
      const y = window.scrollY;
      vel = vel * 0.9 + (y - lastY) * 0.1;
      lastY = y;
      const dir = reverse ? 1 : -1;
      x += dir * (base + Math.min(Math.abs(vel) * 0.8, 24));
      if (!reverse && x <= -half) x += half;
      if (reverse && x >= 0) x -= half;
      el.style.transform = `translateX(${x}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reverse, base]);

  const row = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track" ref={trackRef}>
        {[...row, ...row].map((t, i) => (
          <span key={i} className="marquee-item">
            {t}
            <b>◆</b>
          </span>
        ))}
      </div>
    </div>
  );
}
