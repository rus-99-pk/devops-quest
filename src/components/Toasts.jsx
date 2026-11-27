import { useEffect, useRef, useState } from 'react';
import { coin } from '../sfx.js';
import { useLang } from '../i18n.jsx';

// Ачивки: слушает событие 'achieve', показывает тост и считает прогресс.
// Тексты берутся из текущего языка при отрисовке, поэтому переключатель языка работает и на тостах.
export default function Toasts({ onCount }) {
  const { t } = useLang();
  const [list, setList] = useState([]);
  const got = useRef(new Set());

  useEffect(() => {
    const handler = (e) => {
      const { id } = e.detail;
      if (got.current.has(id)) return;
      got.current.add(id);
      onCount(got.current.size);
      coin();
      const key = `${id}-${Date.now()}`;
      setList((l) => [...l, { key, id }]);
      setTimeout(() => setList((l) => l.filter((x) => x.key !== key)), 4800);
    };
    window.addEventListener('achieve', handler);
    return () => window.removeEventListener('achieve', handler);
  }, [onCount]);

  return (
    <div className="toasts" aria-live="polite">
      {list.map(({ key, id }) => {
        const [title, text] = t.achievements[id] || [id, ''];
        return (
          <div className="toast" key={key}>
            <span className="toast-trophy">🏆</span>
            <div>
              <small>{t.ui.achievementUnlocked}</small>
              <b>{title}</b>
              <span>{text}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
