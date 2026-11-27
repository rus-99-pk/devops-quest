import { useEffect, useRef, useState } from 'react';
import { reducedMotion, achieve } from '../hooks.js';
import { quack } from '../sfx.js';
import { useLang } from '../i18n.jsx';

// Резиновая уточка отскакивает от краёв, как логотип DVD. Клик — кря.
export default function DvdDuck() {
  const { t } = useLang();
  const boxRef = useRef(null);
  const paused = useRef(false);
  const hits = useRef(0);
  const [hit, setHit] = useState(0);
  const [quacks, setQuacks] = useState(0);

  useEffect(() => {
    const el = boxRef.current;
    const parent = el.parentElement;
    let x = 40;
    let y = 80;
    let vx = reducedMotion() ? 0 : 1.3;
    let vy = reducedMotion() ? 0 : 1.0;
    let raf = 0;

    const tick = () => {
      if (!paused.current) {
        const maxX = parent.clientWidth - el.offsetWidth;
        const maxY = parent.clientHeight - el.offsetHeight;
        x += vx;
        y += vy;
        let bounced = false;
        if (x <= 0 || x >= maxX) {
          vx = -vx;
          x = Math.min(Math.max(x, 0), maxX);
          bounced = true;
        }
        if (y <= 0 || y >= maxY) {
          vy = -vy;
          y = Math.min(Math.max(y, 0), maxY);
          bounced = true;
        }
        if (bounced) {
          hits.current += 1;
          setHit(hits.current);
        }
        el.style.transform = `translate(${x}px, ${y}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);

  const onClick = () => {
    quack();
    setQuacks((q) => {
      const next = q + 1;
      if (next === 3) achieve('duck');
      return next;
    });
  };

  const line = t.duckLines[hit % t.duckLines.length];

  return (
    <button
      ref={boxRef}
      type="button"
      className="duck"
      onClick={onClick}
      onPointerEnter={() => { paused.current = true; }}
      onPointerLeave={() => { paused.current = false; }}
      aria-label={t.ui.duckAria}
    >
      <span className="duck-bubble">{quacks > 0 ? `${t.ui.quack} ×${quacks}` : line}</span>
      <span className="duck-emoji" aria-hidden="true">🦆</span>
    </button>
  );
}
