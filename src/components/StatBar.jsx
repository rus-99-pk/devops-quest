import { useEffect, useState } from 'react';
import { useInView, reducedMotion } from '../hooks.js';
import { useLang } from '../i18n.jsx';

const SEGMENTS = 20;

// Сегментированная полоска навыка с анимированным счётчиком
export default function StatBar({ label, value, note, index = 0 }) {
  const { t } = useLang();
  const [ref, inView] = useInView(0.4);
  const [n, setN] = useState(reducedMotion() ? value : 0);
  const filled = Math.round((value / 100) * SEGMENTS);

  useEffect(() => {
    if (!inView || reducedMotion()) {
      if (inView) setN(value);
      return undefined;
    }
    let raf = 0;
    const start = performance.now() + index * 60;
    const dur = 1300;
    const tick = (t) => {
      const p = Math.min(Math.max((t - start) / dur, 0), 1);
      setN(Math.round((1 - (1 - p) ** 3) * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, index]);

  return (
    <div ref={ref} className="stat">
      <div className="stat-head">
        <span>{label}</span>
        <span className="stat-num">{String(n).padStart(2, '0')}</span>
      </div>
      <div className="bar" role="img" aria-label={`${label}: ${value} ${t.ui.outOf}`}>
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <i
            key={i}
            className={inView && i < filled ? 'on' : ''}
            style={{ transitionDelay: `${i * 35 + index * 60}ms` }}
          />
        ))}
      </div>
      {note && <small>{note}</small>}
    </div>
  );
}
