import { useEffect, useRef, useState } from 'react';
import { useInView, reducedMotion } from '../hooks.js';

function Line({ text }) {
  const comment = text.indexOf('#');
  const body = comment >= 0 ? text.slice(0, comment) : text;
  const note = comment >= 0 ? text.slice(comment) : '';
  const colon = body.indexOf(':');
  if (colon < 0) {
    return (
      <div>
        <span className="t-val">{body}</span>
        <span className="t-note">{note}</span>
      </div>
    );
  }
  return (
    <div>
      <span className="t-key">{body.slice(0, colon + 1)}</span>
      <span className="t-val">{body.slice(colon + 1)}</span>
      <span className="t-note">{note}</span>
    </div>
  );
}

// Окно терминала: печатает команду, потом по строке выводит YAML
export default function Terminal({ command, lines }) {
  const [ref, inView] = useInView(0.3);
  const [typed, setTyped] = useState(reducedMotion() ? command : '');
  const [shown, setShown] = useState(reducedMotion() ? lines.length : 0);
  const played = useRef(false);

  useEffect(() => {
    // Анимация проигрывается один раз; при смене языка текст просто подменяется
    if (!inView || reducedMotion() || played.current) {
      if (inView) {
        setTyped(command);
        setShown(lines.length);
      }
      return undefined;
    }
    played.current = true;
    let i = 0;
    let timer = 0;
    const typeNext = () => {
      i += 1;
      setTyped(command.slice(0, i));
      if (i < command.length) {
        timer = setTimeout(typeNext, 45 + Math.random() * 50);
      } else {
        let n = 0;
        const reveal = () => {
          n += 1;
          setShown(n);
          if (n < lines.length) timer = setTimeout(reveal, 90);
        };
        timer = setTimeout(reveal, 350);
      }
    };
    timer = setTimeout(typeNext, 300);
    return () => clearTimeout(timer);
  }, [inView, command, lines]);

  return (
    <div ref={ref} className="term">
      <div className="term-bar">
        <i style={{ background: '#ff5f57' }} />
        <i style={{ background: '#febc2e' }} />
        <i style={{ background: '#28c840' }} />
        <span>ruslan@prod-cluster:~</span>
      </div>
      <div className="term-body">
        <div>
          <span className="t-prompt">$ </span>
          <span>{typed}</span>
          {shown === 0 && <span className="caret">█</span>}
        </div>
        {lines.slice(0, shown).map((l, i) => (
          <Line key={i} text={l} />
        ))}
        {shown >= lines.length && lines.length > 0 && (
          <div>
            <span className="t-prompt">$ </span>
            <span className="caret">█</span>
          </div>
        )}
      </div>
    </div>
  );
}
