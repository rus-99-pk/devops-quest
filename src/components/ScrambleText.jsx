import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../hooks.js';

const CHARS = '!<>-_\\/[]{}—=+*^?#%&01';

// Текст «расшифровывается» из мусора и меняет фразы по кругу
export default function ScrambleText({ phrases, interval = 2800, className = '' }) {
  const [text, setText] = useState(reducedMotion() ? phrases[0] : '');
  const current = useRef('');

  useEffect(() => {
    if (reducedMotion()) {
      const id = setInterval(() => {
        const i = (phrases.indexOf(current.current) + 1) % phrases.length;
        current.current = phrases[i];
        setText(phrases[i]);
      }, interval);
      current.current = phrases[0];
      return () => clearInterval(id);
    }

    let raf = 0;
    let timer = 0;
    let idx = 0;
    let alive = true;

    const scramble = (from, to) =>
      new Promise((resolve) => {
        const len = Math.max(from.length, to.length);
        const queue = Array.from({ length: len }, (_, i) => {
          const start = Math.floor(Math.random() * 18);
          return { from: from[i] || '', to: to[i] || '', start, end: start + 12 + Math.floor(Math.random() * 18), ch: '' };
        });
        let frame = 0;
        const tick = () => {
          let out = '';
          let done = 0;
          for (const q of queue) {
            if (frame >= q.end) {
              done += 1;
              out += q.to;
            } else if (frame >= q.start) {
              if (!q.ch || Math.random() < 0.28) q.ch = CHARS[Math.floor(Math.random() * CHARS.length)];
              out += q.ch;
            } else {
              out += q.from;
            }
          }
          setText(out);
          if (done === queue.length) return resolve();
          frame += 1;
          raf = requestAnimationFrame(tick);
        };
        tick();
      });

    const loop = async () => {
      while (alive) {
        await scramble(current.current, phrases[idx]);
        current.current = phrases[idx];
        idx = (idx + 1) % phrases.length;
        await new Promise((r) => {
          timer = setTimeout(r, interval);
        });
      }
    };
    loop();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [phrases, interval]);

  return (
    <span className={`scramble ${className}`} aria-label={phrases[0]}>
      {text}
      <span className="caret" aria-hidden="true">█</span>
    </span>
  );
}
