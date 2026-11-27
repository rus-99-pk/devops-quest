import { useEffect, useState } from 'react';
import { achieve } from '../hooks.js';
import { crash, coin } from '../sfx.js';
import { useLang } from '../i18n.jsx';

// Через ~25 секунд на странице внезапно «падает под». Совершенно неуместно, так и задумано.
export default function CrashDialog({ delay = 25000 }) {
  const { t } = useLang();
  const c = t.crash;
  const [phase, setPhase] = useState('hidden'); // hidden | error | restarting | done

  useEffect(() => {
    const id = setTimeout(() => {
      setPhase('error');
      crash();
    }, delay);
    return () => clearTimeout(id);
  }, [delay]);

  useEffect(() => {
    if (phase !== 'restarting') return undefined;
    const id = setTimeout(() => setPhase('done'), 2200);
    return () => clearTimeout(id);
  }, [phase]);

  if (phase === 'hidden') return null;

  const close = () => {
    if (phase === 'done') {
      coin();
      achieve('itcrowd');
    }
    setPhase('hidden');
  };

  return (
    <div className="crash-wrap" role="alertdialog" aria-labelledby="crash-title">
      <div className="crash">
        <div className="crash-title" id="crash-title">
          <span>{c.title}</span>
          <button type="button" onClick={close} aria-label={c.close}>✕</button>
        </div>
        <div className="crash-body">
          {phase === 'error' && (
            <>
              <p><b>{c.pod}</b> {c.entered} <code>CrashLoopBackOff</code>.</p>
              <p className="dim">{c.reason}</p>
              <div className="crash-btns">
                <button type="button" className="btn btn-small" onClick={() => setPhase('restarting')}>
                  {c.restart}
                </button>
                <button type="button" className="btn btn-small btn-ghost" onClick={close}>
                  {c.ignore}
                </button>
              </div>
            </>
          )}
          {phase === 'restarting' && (
            <>
              <p>{c.restarting}</p>
              <div className="crash-progress"><i /></div>
            </>
          )}
          {phase === 'done' && (
            <>
              <p>{c.done}</p>
              <p className="dim">{c.fine}</p>
              <div className="crash-btns">
                <button type="button" className="btn btn-small" onClick={close}>{c.ok}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
