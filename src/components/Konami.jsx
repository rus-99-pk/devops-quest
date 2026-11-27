import { useEffect, useState } from 'react';
import { achieve, reducedMotion } from '../hooks.js';

const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const RAIN = ['🐳', '☸️', '🔥', '🦆', '💾', '🐧', '☕', '🧱', '📦'];

// ↑↑↓↓←→←→BA — включает «режим бога»: радуга и дождь из эмодзи
export default function Konami() {
  const [rain, setRain] = useState([]);

  useEffect(() => {
    let pos = 0;
    const onKey = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = k === CODE[pos] ? pos + 1 : k === CODE[0] ? 1 : 0;
      if (pos === CODE.length) {
        pos = 0;
        const on = document.body.classList.toggle('god-mode');
        if (on) {
          achieve('konami');
          if (!reducedMotion()) {
            setRain(
              Array.from({ length: 36 }, (_, i) => ({
                id: i,
                e: RAIN[i % RAIN.length],
                left: Math.random() * 100,
                delay: Math.random() * 2.5,
                dur: 3 + Math.random() * 3,
                size: 1.2 + Math.random() * 1.6,
              })),
            );
            setTimeout(() => setRain([]), 7000);
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="rain" aria-hidden="true">
      {rain.map((r) => (
        <span
          key={r.id}
          style={{
            left: `${r.left}%`,
            animationDelay: `${r.delay}s`,
            animationDuration: `${r.dur}s`,
            fontSize: `${r.size}rem`,
          }}
        >
          {r.e}
        </span>
      ))}
    </div>
  );
}
