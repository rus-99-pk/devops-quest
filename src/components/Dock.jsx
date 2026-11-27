import { useRef } from 'react';
import { coin } from '../sfx.js';
import { useLang } from '../i18n.jsx';

// Док с «магнитным» увеличением иконок, как в macOS (по мотивам Dock из React Bits)
export default function Dock({ items }) {
  const { t } = useLang();
  const refs = useRef([]);

  const onMove = (e) => {
    refs.current.forEach((el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dist = Math.abs(e.clientX - (r.left + r.width / 2));
      const k = Math.max(0, 1 - dist / 150);
      el.style.setProperty('--s', (1 + 0.95 * k * k).toFixed(3));
    });
  };

  const onLeave = () => {
    refs.current.forEach((el) => el && el.style.setProperty('--s', '1'));
  };

  return (
    <nav className="dock" onPointerMove={onMove} onPointerLeave={onLeave} aria-label={t.ui.socialsLabel}>
      {items.map((s, i) => (
        <a
          key={s.label}
          ref={(el) => { refs.current[i] = el; }}
          href={s.href}
          className="dock-item"
          target={s.href.startsWith('http') || s.href.endsWith('.pdf') ? '_blank' : undefined}
          rel="noreferrer noopener"
          onClick={coin}
          aria-label={s.label}
        >
          <span className="dock-icon" aria-hidden="true">{s.icon}</span>
          <span className="dock-label">{s.label}</span>
        </a>
      ))}
    </nav>
  );
}
