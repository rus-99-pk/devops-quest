import { useRef, useState } from 'react';
import { achieve } from '../hooks.js';
import { crash, coin } from '../sfx.js';
import { useLang } from '../i18n.jsx';

// Инвентарь. Красная кнопка роняет все предметы на пол секции (простая физика на rAF).
export default function Inventory({ items }) {
  const { t } = useLang();
  const slots = useRef([]);
  const raf = useRef(0);
  const [fallen, setFallen] = useState(false);

  const drop = () => {
    crash();
    achieve('chaos');
    const section = slots.current[0].closest('section');
    const floor = section.getBoundingClientRect().bottom - 20;

    const bodies = slots.current.map((el) => {
      const r = el.getBoundingClientRect();
      el.style.transition = 'none';
      el.style.zIndex = 5;
      return {
        el,
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 5,
        vy: -Math.random() * 6,
        rot: 0,
        vr: (Math.random() - 0.5) * 14,
        maxY: Math.max(floor - r.bottom - Math.random() * 46, 0),
        done: false,
      };
    });

    cancelAnimationFrame(raf.current);
    const step = () => {
      let alive = false;
      for (const b of bodies) {
        if (b.done) continue;
        b.vy += 0.65;
        b.y += b.vy;
        b.x += b.vx;
        b.rot += b.vr;
        if (b.y >= b.maxY) {
          b.y = b.maxY;
          b.vy *= -0.42;
          b.vx *= 0.7;
          b.vr *= 0.6;
          if (Math.abs(b.vy) < 1.8) {
            b.vy = 0;
            b.vx = 0;
            b.vr = 0;
            b.done = true;
          }
        }
        b.el.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${b.rot}deg)`;
        if (!b.done) alive = true;
      }
      if (alive) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    setFallen(true);
  };

  const restore = () => {
    coin();
    cancelAnimationFrame(raf.current);
    slots.current.forEach((el, i) => {
      el.style.transition = `transform .7s cubic-bezier(.2,.9,.25,1.1) ${i * 25}ms`;
      el.style.transform = '';
      setTimeout(() => {
        el.style.transition = '';
        el.style.zIndex = '';
      }, 1200 + i * 25);
    });
    setFallen(false);
  };

  return (
    <>
      <div className="inv-grid">
        {items.map((it, i) => (
          <div
            key={it.name}
            ref={(el) => { slots.current[i] = el; }}
            className={`slot rarity-${it.rarity}`}
            tabIndex={0}
          >
            <span className="slot-icon" aria-hidden="true">{it.icon}</span>
            <span className="slot-name">{it.name}</span>
            <span className="slot-tip">
              <b>{it.name}</b>
              <em>{it.rarity.toUpperCase()}</em>
              {it.desc}
            </span>
          </div>
        ))}
      </div>
      <div className="inv-actions">
        {fallen ? (
          <button type="button" className="btn btn-ghost" onClick={restore}>
            {t.ui.undo}
          </button>
        ) : (
          <button type="button" className="btn btn-danger" onClick={drop}>
            {t.ui.dontPush}
          </button>
        )}
      </div>
    </>
  );
}
