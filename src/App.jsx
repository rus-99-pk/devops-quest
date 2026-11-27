import { useCallback, useEffect, useState } from 'react';
import { LANGS } from './content.js';
import { useLang } from './i18n.jsx';
import { useInView, achieve } from './hooks.js';
import { setSfx, isSfxOn, blip } from './sfx.js';
import PixelGrid from './components/PixelGrid.jsx';
import GlitchText from './components/GlitchText.jsx';
import ScrambleText from './components/ScrambleText.jsx';
import PixelTrail from './components/PixelTrail.jsx';
import DvdDuck from './components/DvdDuck.jsx';
import TiltCard from './components/TiltCard.jsx';
import StatBar from './components/StatBar.jsx';
import Marquee from './components/Marquee.jsx';
import Inventory from './components/Inventory.jsx';
import Terminal from './components/Terminal.jsx';
import Dock from './components/Dock.jsx';
import CrashDialog from './components/CrashDialog.jsx';
import Toasts from './components/Toasts.jsx';
import Konami from './components/Konami.jsx';

const QUEST_COLORS = ['var(--magenta)', 'var(--cyan)', 'var(--yellow)'];

function Reveal({ children, className = '', delay = 0 }) {
  const [ref, inView] = useInView(0.15);
  return (
    <div
      ref={ref}
      className={`reveal ${inView ? 'in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionTitle({ title: [world, title] }) {
  return (
    <Reveal>
      <p className="world">{world}</p>
      <h2 className="section-title">{title}</h2>
    </Reveal>
  );
}

function LangSwitch() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="lang" role="group" aria-label={t.ui.langLabel}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          className={l === lang ? 'on' : ''}
          aria-pressed={l === lang}
          onClick={() => {
            setLang(l);
            blip(740, 0.06, 'square');
          }}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function Nav({ count, total }) {
  const { t } = useLang();
  const [sound, setSound] = useState(isSfxOn());
  const toggle = () => {
    setSfx(!sound);
    setSound(!sound);
  };
  return (
    <header className="nav">
      <a href="#top" className="nav-logo">▶ {t.name.first}</a>
      <nav className="nav-links" aria-label={t.ui.sectionsLabel}>
        <a href="#stats">{t.nav.stats}</a>
        <a href="#quests">{t.nav.quests}</a>
        <a href="#inventory">{t.nav.items}</a>
        <a href="#about">{t.nav.about}</a>
        <a href="#party">{t.nav.party}</a>
      </nav>
      <div className="nav-right">
        <span className="nav-trophy" title={t.ui.achievementsTitle}>🏆 {count}/{total}</span>
        <LangSwitch />
        <button type="button" className="nav-sfx" onClick={toggle} aria-pressed={sound} title={t.ui.soundTitle}>
          {sound ? '🔊' : '🔇'}
        </button>
      </div>
    </header>
  );
}

export default function App() {
  const { t, shared } = useLang();
  const [count, setCount] = useState(0);
  const onCount = useCallback((n) => setCount(n), []);
  const [footRef, footSeen] = useInView(0.6);
  const total = Object.keys(t.achievements).length;

  useEffect(() => {
    if (footSeen) achieve('end');
  }, [footSeen]);

  const stats = Object.entries(t.stats).map(([id, [label, note]]) => ({
    label,
    note,
    value: shared.skills[id],
  }));
  const socials = shared.socials.map((s) => ({ ...s, label: t.socials[s.id] }));

  return (
    <>
      <PixelTrail />
      <Nav count={count} total={total} />

      <main id="top">
        {/* ───────── HERO / TITLE SCREEN ───────── */}
        <section className="hero">
          <PixelGrid />
          <DvdDuck />
          <div className="hero-inner">
            <div className="avatar" title={`${t.name.first} ${t.name.last}`}>
              <span className="avatar-frame">
                <img src={shared.avatar} alt={t.ui.avatarAlt} width="120" height="120" />
              </span>
              <span className="avatar-tag">P1</span>
            </div>
            <p className="insert">
              {t.ui.insertCoin} <span className="blink">▮</span> {t.ui.onePlayer}
            </p>
            <h1 className="hero-title" aria-label={`${t.name.first} ${t.name.last}`}>
              <GlitchText>{t.name.first}</GlitchText>
              <br />
              <GlitchText>{t.name.last}</GlitchText>
            </h1>
            <p className="hero-class">
              {t.ui.classLabel}: {t.className} <span className="sep">•</span> {t.ui.lvl} {shared.level}
            </p>
            <p className="hero-phrase">
              <ScrambleText phrases={t.phrases} />
            </p>
            <a
              href="#stats"
              className="btn btn-start"
              onClick={() => blip(520, 0.12, 'square', 880)}
            >
              {t.ui.pressStart}
            </a>
          </div>
          <div className="hero-fade" />
        </section>

        {/* ───────── STATS ───────── */}
        <section id="stats" className="section">
          <div className="wrap">
            <SectionTitle title={t.sections.stats} />
            <Reveal delay={100}>
              <TiltCard className="panel" max={3} color="var(--lime)">
                <div className="sheet-head">
                  <div>
                    <span className="dim">{t.ui.nameLabel}</span> {t.name.first} {t.name.last}
                  </div>
                  <div>
                    <span className="dim">{t.ui.classLabel}</span> {t.className}
                  </div>
                  <div>
                    <span className="dim">{t.ui.lvl}</span> {shared.level}
                  </div>
                </div>
                <div className="stats-grid">
                  {stats.map((s, i) => (
                    <StatBar key={s.label} {...s} index={i} />
                  ))}
                </div>
                <div className="vitals">
                  <div className="vital">
                    <span>{t.ui.hpLabel}</span>
                    <div className="mini"><i style={{ width: `${shared.hp}%`, background: 'var(--red)' }} /></div>
                    <b>{shared.hp}%</b>
                  </div>
                  <div className="vital">
                    <span>{t.ui.mpLabel}</span>
                    <div className="mini"><i style={{ width: `${shared.mp}%`, background: 'var(--cyan)' }} /></div>
                    <b>{shared.mp}%</b>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          </div>
        </section>

        {/* ───────── QUESTS ───────── */}
        <section id="quests" className="section">
          <div className="wrap">
            <SectionTitle title={t.sections.quests} />
            <div className="quests">
              {t.quests.map((q, i) => (
                <Reveal key={q.place} delay={i * 120}>
                  <TiltCard className="quest" max={4} color={QUEST_COLORS[i % 3]}>
                    <div className="quest-top">
                      <span className="quest-no">{t.ui.quest} #{String(t.quests.length - i).padStart(2, '0')}</span>
                      <span className="quest-period">{q.period}</span>
                    </div>
                    <h3>{q.title}</h3>
                    <p className="quest-place">@ {q.place}</p>
                    <p className="quest-boss">
                      <span>{t.ui.boss}</span> {q.boss}
                    </p>
                    <ul>
                      {q.rewards.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                    <span className="quest-xp">{t.ui.loot}: {q.loot}</span>
                  </TiltCard>
                </Reveal>
              ))}
            </div>

            <div className="side-head">
              <SectionTitle title={t.sections.side} />
            </div>
            <div className="side-grid">
              {t.side.map((s, i) => (
                <Reveal key={s.title} delay={i * 120}>
                  <TiltCard className="quest side" max={5} color={i === 0 ? 'var(--violet)' : 'var(--lime)'}>
                    <div className="quest-top">
                      <span className="quest-no">{s.place}</span>
                      <span className="quest-period">{s.period}</span>
                    </div>
                    <h3>{s.title}</h3>
                    <p className="side-text">{s.text}</p>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── INVENTORY ───────── */}
        <section id="inventory" className="section inv-section">
          <div className="wrap">
            <SectionTitle title={t.sections.inventory} />
            <Reveal delay={100}>
              <Inventory items={t.inventory} />
            </Reveal>
          </div>
          <div className="marquees">
            <Marquee items={shared.marquee[0]} />
            <Marquee items={shared.marquee[1]} reverse />
          </div>
        </section>

        {/* ───────── ABOUT ───────── */}
        <section id="about" className="section">
          <div className="wrap narrow">
            <SectionTitle title={t.sections.about} />
            <Reveal delay={50}>
              <p className="summary">{t.summary}</p>
            </Reveal>
            <Reveal delay={100}>
              <Terminal command={t.about.command} lines={t.about.lines} />
            </Reveal>
          </div>
        </section>

        {/* ───────── PARTY / SOCIALS ───────── */}
        <section id="party" className="section party">
          <div className="wrap center">
            <SectionTitle title={t.sections.party} />
            <Reveal delay={100}>
              <p className="party-text">{t.partyText}</p>
              <Dock items={socials} />
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="footer" ref={footRef}>
        <p className="gameover">
          <GlitchText>{t.footer.gameOver}</GlitchText>
        </p>
        <p className="dim">
          {t.footer.hint} <kbd>↑</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd><kbd>←</kbd><kbd>→</kbd><kbd>B</kbd><kbd>A</kbd>
        </p>
        <p className="dim small">
          © {new Date().getFullYear()} {t.name.first} {t.name.last} · {t.footer.credits}
        </p>
      </footer>

      <CrashDialog />
      <Toasts onCount={onCount} />
      <Konami />
    </>
  );
}
