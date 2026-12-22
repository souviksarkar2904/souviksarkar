import { useCallback, useEffect, useRef, useState } from 'react';
import { Instagram, Mail } from 'lucide-react';
import { ComicBackdrop } from './components/ComicBackdrop';
import {
  ComicBurst,
  ComicSparkle,
  LightningZigzag,
  SpiderCritterDoodle,
  SpiderManWebDoodle,
  SpiderWeb,
  WebStrandRibbon,
} from './components/ComicDecor';
import {
  CommandCentreModal,
  type AppSectionId,
} from './components/CommandCentreModal';
import { FunLabCard } from './components/FunLabCard';
import { GameWorldsHub } from './components/GameWorldsHub';
import { MyWorldSection } from './components/MyWorldSection';
import { SuitLabSection } from './components/SuitLabSection';
import { TouchFxLayer } from './components/TouchFxLayer';
import { BossDashWorld } from './components/worlds/BossDashWorld';
import { VenomArenaWorld } from './components/worlds/VenomArenaWorld';
import { WallCrawlWorld } from './components/worlds/WallCrawlWorld';
import { WebShooterWorld } from './components/worlds/WebShooterWorld';
import { WebSlingerWorld } from './components/worlds/WebSlingerWorld';
import {
  ACHIEVEMENTS,
  applyUniverseTheme,
  CONTACTS,
  GAME_WORLDS,
  normalizeStoredTheme,
  UNIVERSE_THEMES,
  type GameWorldId,
  type UniverseId,
} from './data/souvikData';
import { soundFx } from './utils/soundFx';

const THEME_STORAGE_KEY = 'souvik-theme';
const FX_STORAGE_KEY = 'souvik-fx';
const TOUCH_FX_KEY = 'souvik-touch-fx';
const SFX_KEY = 'souvik-sfx';
const ACH_KEY = 'souvik-achievements';
const PORTAL_URL = 'https://anwesha-2w14.vercel.app';

const HOME_PORTALS: {
  id: AppSectionId;
  emoji: string;
  tag: string;
  title: string;
  desc: string;
  accent: string;
  cta: string;
  wide?: boolean;
}[] = [
  {
    id: 'myworld',
    emoji: '🧬',
    tag: 'LIFE DOSSIER',
    title: 'MY WORLD',
    desc: 'Souvik Sarkar · Class X, PM SHRI JNV Barobisha, Birpara (Alipurduar) & editable bio.',
    accent: '#ffd16f',
    cta: 'OPEN PROFILE →',
  },
  {
    id: 'worlds',
    emoji: '🎮',
    tag: '5 FULL-SCREEN WORLDS',
    title: 'SPIDER-VERSE GAMES',
    desc: 'Web-Slinger, Venom Arena, Wall-Crawl, Rift Shooter & Boss Duel.',
    accent: '#64e3ff',
    cta: 'ENTER ARCADE →',
  },
  {
    id: 'suits',
    emoji: '🕷️',
    tag: '3D SUIT CHAMBER',
    title: '3D SUIT LAB & SFX',
    desc: 'Try on 6 realistic 3D Spider-Suits on an interactive holographic mannequin + SFX.',
    accent: '#ff6b8b',
    cta: 'TRY ON SUITS →',
  },
  {
    id: 'fun',
    emoji: '😂',
    tag: 'CHAOS & REFLEX',
    title: 'FUN LAB',
    desc: 'Excuse Generator, Spider-Sense Reaction Test & Comic Mode pops.',
    accent: '#ffe07d',
    cta: 'HAVE FUN →',
  },
  {
    id: 'connect',
    emoji: '📡',
    tag: 'SOCIALS & PORTAL',
    title: 'CONNECT WITH ME',
    desc: 'Reach out on Instagram, Email, or visit the Anwesha best-friend corner.',
    accent: '#ff96c5',
    cta: 'CONNECT NOW →',
    wide: true,
  },
];

const SECTION_META: Record<Exclude<AppSectionId, 'home'>, { emoji: string; title: string; subtitle: string }> = {
  myworld: { emoji: '🧬', title: 'MY WORLD', subtitle: 'Souvik Sarkar · Class X · Birpara, Alipurduar — editable & saved on your device.' },
  worlds: { emoji: '🎮', title: 'GAME WORLDS', subtitle: 'Tap any portal to dive full-screen into the Spider-Verse.' },
  suits: { emoji: '🕷️', title: '3D SUIT LAB', subtitle: 'Inspect & equip realistic 3D Spider-Suits on the holographic mannequin.' },
  fun: { emoji: '😂', title: 'FUN LAB', subtitle: 'Alibis, Peter Tingle reflex tests & comic bursts.' },
  connect: { emoji: '📡', title: 'CONNECT WITH ME', subtitle: 'Instagram, Email & special best friend corner.' },
};

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSectionId>('home');
  const [commandOpen, setCommandOpen] = useState(false);
  const [activeWorld, setActiveWorld] = useState<GameWorldId | null>(null);
  const [theme, setTheme] = useState<UniverseId>(() =>
    normalizeStoredTheme(localStorage.getItem(THEME_STORAGE_KEY))
  );
  const [fxEnabled, setFxEnabled] = useState<boolean>(() => {
    const stored = localStorage.getItem(FX_STORAGE_KEY);
    return stored !== 'false';
  });
  const [touchFxEnabled, setTouchFxEnabled] = useState<boolean>(() => {
    const stored = localStorage.getItem(TOUCH_FX_KEY);
    return stored !== 'false';
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const stored = localStorage.getItem(SFX_KEY);
    return stored !== 'false';
  });
  const [highContrast, setHighContrast] = useState(false);

  // Interactive hero toggles
  const [doodlesOn, setDoodlesOn] = useState(true);
  const [codeRain, setCodeRain] = useState(false);
  const [comicMode, setComicMode] = useState(false);
  const [webBurstTrigger, setWebBurstTrigger] = useState(0);

  // Unlocked achievements
  const [unlocked, setUnlocked] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ACH_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const logoClicksRef = useRef<number>(0);
  const parallaxRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2100);
  }, []);

  const unlockAchievement = useCallback(
    (id: string) => {
      setUnlocked((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        localStorage.setItem(ACH_KEY, JSON.stringify(next));
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) showToast(`🏆 ${def.emoji} ${def.title} unlocked!`);
        return next;
      });
    },
    [showToast]
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    applyUniverseTheme(theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle('no-fx', !fxEnabled);
    localStorage.setItem(FX_STORAGE_KEY, String(fxEnabled));
  }, [fxEnabled]);

  useEffect(() => {
    localStorage.setItem(TOUCH_FX_KEY, String(touchFxEnabled));
  }, [touchFxEnabled]);

  useEffect(() => {
    soundFx.setEnabled(soundEnabled);
    localStorage.setItem(SFX_KEY, String(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    document.body.classList.toggle('contrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    document.body.classList.toggle('comic-boost', comicMode);
  }, [comicMode]);

  useEffect(() => {
    document.body.classList.toggle('world-open', activeWorld !== null);
    return () => document.body.classList.remove('world-open');
  }, [activeWorld]);

  // Smooth zero-rerender mouse parallax for floating comic decorations
  useEffect(() => {
    if (!fxEnabled || activeWorld !== null) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !parallaxRef.current) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 16;
      const ny = (e.clientY / window.innerHeight - 0.5) * 10;
      parallaxRef.current.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [fxEnabled, activeWorld]);

  // Keyboard shortcuts: Ctrl+K / "/" opens Command Centre
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activeWorld !== null) return;
      const target = e.target as HTMLElement | null;
      const isInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((p) => !p);
      } else if (e.key === '/' && !isInput && !commandOpen) {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandOpen, activeWorld]);

  const navigate = (section: AppSectionId) => {
    setActiveSection(section);
    setCommandOpen(false);
    soundFx.play('click');
    window.scrollTo({ top: 0, behavior: fxEnabled ? 'smooth' : 'auto' });
  };

  const handleSelectTheme = (nextTheme: UniverseId) => {
    setTheme(nextTheme);
    soundFx.play('zap');
    showToast(`SUIT EQUIPPED: ${UNIVERSE_THEMES[nextTheme].label} ✨`);
    if (nextTheme !== 'spider') unlockAchievement('suit');
  };

  const handleEnterWorld = (id: GameWorldId) => {
    setActiveWorld(id);
    unlockAchievement('world');
  };

  const handleExitWorld = useCallback(() => {
    setActiveWorld(null);
    soundFx.play('click');
  }, []);

  const handleToggleComicMode = () => {
    setComicMode((prev) => {
      const next = !prev;
      showToast(next ? 'COMIC MODE: ON 💥 TAP BUTTONS!' : 'COMIC MODE: OFF');
      soundFx.play(next ? 'thwip' : 'click');
      if (next) unlockAchievement('comic');
      return next;
    });
  };

  const handleThwipBurst = () => {
    setWebBurstTrigger((n) => n + 1);
    unlockAchievement('thwip');
  };

  const handleCopy = useCallback(
    async (value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        soundFx.play('click');
        showToast('COPIED TO CLIPBOARD ✓');
      } catch {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand('copy');
          showToast('COPIED ✓');
        } catch {
          showToast(`COPY UNAVAILABLE — ${value}`);
        }
        textarea.remove();
      }
    },
    [showToast]
  );

  const handleEyebrowClick = () => {
    logoClicksRef.current += 1;
    soundFx.play('flip');
    if (logoClicksRef.current >= 5) {
      logoClicksRef.current = 0;
      setWebBurstTrigger((n) => n + 1);
      unlockAchievement('secret');
      showToast('SECRET EARTH UNLOCKED! 👀🕷️');
    }
  };

  const renderContactIcon = (iconType: 'instagram' | 'instagram-ft' | 'email') => {
    if (iconType === 'email') return <Mail className="w-5 h-5" />;
    return <Instagram className="w-5 h-5" />;
  };

  const worldMeta = activeWorld ? GAME_WORLDS.find((w) => w.id === activeWorld) : null;
  const activeSuit = UNIVERSE_THEMES[theme];

  return (
    <>
      {/* Animated Halftone, Multiverse Embers & Toggleable Code Rain */}
      <ComicBackdrop codeRain={codeRain} fxEnabled={fxEnabled} />

      {/* Button-Only Touch FX: Ripples, Sparks & Comic Word Pops (never fires on scroll!) */}
      <TouchFxLayer
        enabled={touchFxEnabled && activeWorld === null}
        comicMode={comicMode}
        webBurstTrigger={webBurstTrigger}
      />

      <div className="souvik-shell" id="home">
        {/* Rotating Comic Sunburst */}
        <div className="hero-sunburst" aria-hidden="true" />

        {/* Elaborate Multi-Layer Animated Corner Spider Webs */}
        <SpiderWeb corner="tl" />
        <SpiderWeb corner="tr" />

        {/* Cute Hanging Spider-Man Doodle descending on top-left web */}
        {doodlesOn && (
          <SpiderManWebDoodle className="absolute top-[74px] left-[22px] sm:left-[48px] z-[5]" />
        )}

        {/* Diagonal Background Silk Web Strings crisscrossing the universe */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-[0.2]"
          viewBox="0 0 1200 1100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 110 Q320 260 640 90 T1200 190" fill="none" stroke="#fff" strokeWidth="1.5" />
          <path d="M0 440 Q380 310 780 510 T1200 360" fill="none" stroke="#fff" strokeWidth="1.2" className="web-shimmer-ring" />
          <path d="M1200 720 Q760 880 340 680 T0 840" fill="none" stroke="#fff" strokeWidth="1.2" />
          <path d="M0 980 Q440 890 840 1050 T1200 940" fill="none" stroke="#fff" strokeWidth="1.3" />
        </svg>

        {/* Sunburst Top Comic Strip */}
        <div className="comic-top" aria-hidden="true" />

        {/* Status Ticker Strip */}
        <div className="flex flex-wrap justify-center items-center gap-x-2.5 gap-y-1 py-2.5 px-2 text-[var(--muted)] font-mono-os text-[9px] sm:text-[9.5px] font-bold tracking-[0.12em] text-center border-b border-white/[0.12] relative z-10 bg-black/15 -mx-[22px]">
          <span>VIBES: <strong className="text-[var(--gold)]">MAXIMUM</strong></span>
          <span aria-hidden="true" className="opacity-55">//</span>
          <span>LOCATION: <strong className="text-white">BIRPARA, ALIPURDUAR</strong></span>
          <span aria-hidden="true" className="opacity-55">//</span>
          <span>SUIT: <strong className="text-white">{activeSuit.earth}</strong></span>
          <span aria-hidden="true" className="opacity-55">//</span>
          <span>MODE: <strong className="text-[var(--gold)]">{activeSection.toUpperCase()}</strong></span>
        </div>

        {/* Parallax Floating Comic Doodles & Marker Stickers */}
        {doodlesOn && (
          <div
            ref={parallaxRef}
            className="pointer-events-none hidden sm:block transition-transform duration-200 ease-out"
            aria-hidden="true"
          >
            <WebStrandRibbon className="absolute top-[210px] -left-10 z-[1] anim-float opacity-85" />
            <ComicBurst className="absolute top-[370px] left-[18px] z-[1] anim-float-rev" />
            <LightningZigzag className="absolute top-[156px] right-[23%] z-[1] anim-float" />
            <ComicSparkle size={24} color="#ffd16f" className="absolute top-[146px] left-[23%] z-[1] anim-twinkle" />
            <ComicSparkle size={19} color="#64e3ff" className="absolute top-[290px] left-[15%] z-[1] anim-twinkle" style={{ animationDelay: '0.8s' }} />
            <span className="font-comic text-xl text-[var(--gold)]/80 -rotate-12 absolute top-[185px] left-[13%] z-[2] anim-float drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              THWIP!
            </span>
          </div>
        )}

        {/* Swinging Upside-Down Spider-Man Artwork hanging on silk web */}
        <div
          className="hidden md:flex flex-col items-center pointer-events-none absolute top-[72px] right-[38px] z-[4] spider-swing"
          aria-hidden="true"
        >
          <div className="w-[2.5px] h-[54px] bg-gradient-to-b from-white via-white/90 to-[#64e3ff] shadow-[0_0_10px_#fff]" />
          <div className="relative w-[108px] h-[140px] rounded-[20px] overflow-hidden border border-white/45 shadow-[0_18px_42px_rgba(0,0,0,0.55),0_0_24px_rgba(255,60,92,0.45)] -mt-1">
            <img
              src="/src/assets/images/spider_hanging_hero_1797720869244.jpg"
              alt="Spider-Hero hanging on a web"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <main className="relative z-10 min-h-[60vh]">
          {/* ================= HOME VIEW ================= */}
          {activeSection === 'home' && (
            <div className="section-view">
              {/* Uncluttered Hero Centerpiece */}
              <section
                className="text-center pt-10 pb-8 sm:pt-12 sm:pb-9 px-1 max-w-[780px] mx-auto"
                id="hero"
              >
                <button
                  type="button"
                  onClick={handleEyebrowClick}
                  className="font-mono-os text-[10.5px] font-bold tracking-[0.22em] text-[var(--muted)] hover:text-white transition-colors bg-transparent border-0 cursor-pointer select-none"
                  title="Tap 5 times for a secret Earth"
                >
                  ✦ INITIALISING SOUVIK-OS... ✦
                </button>

                <h1 className="hero-title mt-3 mb-2">
                  HEY, I&apos;M SOUVIK SARKAR.
                </h1>

                <p className="font-marker text-[clamp(15px,2.3vw,20px)] text-[#fff3c4] mb-5 drop-shadow-[0_3px_12px_rgba(40,0,8,0.75)]">
                  One Human. Infinite Ideas. Multiple Universes. ✨
                </p>

                {/* Row 1 Chips */}
                <div className="flex flex-wrap justify-center items-center gap-2">
                  <span className="hero-chip">🌿 Birpara · Alipurduar</span>
                  <span className="hero-chip">🏫 PM SHRI JNV Barobisha, Alipurduar</span>
                  <span className="hero-chip">📘 Class X</span>
                  <span className="hero-chip">🕷️ Spider-Verse Edition</span>
                </div>

                {/* Row 2 Interactive Decoration Chips */}
                <div className="flex flex-wrap justify-center items-center gap-2 mt-2.5 mb-6 no-print">
                  <button
                    type="button"
                    onClick={() => {
                      setDoodlesOn((p) => !p);
                      soundFx.play('click');
                      showToast(!doodlesOn ? 'DOODLES & WEBS: ON ✏️' : 'DOODLES: HIDDEN');
                    }}
                    className={`hero-chip hero-chip-doodle ${doodlesOn ? 'hero-chip-on' : ''}`}
                  >
                    ✏️ Doodle: {doodlesOn ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={handleThwipBurst}
                    className="hero-chip hero-chip-doodle"
                  >
                    ⚡ Thwip Physics
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCodeRain((p) => !p);
                      soundFx.play('zap');
                      showToast(!codeRain ? 'CODE RAIN ON 💻' : 'CODE RAIN OFF');
                    }}
                    className={`hero-chip hero-chip-doodle ${codeRain ? 'hero-chip-on' : ''}`}
                  >
                    💻 Code &gt; Sleep{codeRain ? ' •' : ''}
                  </button>
                </div>

                {/* Primary Hero Actions */}
                <div className="flex flex-wrap justify-center items-center gap-3.5 no-print">
                  <button
                    type="button"
                    className="btn-glow-gold"
                    onClick={() => navigate('myworld')}
                  >
                    <span>🧬 EXPLORE MY WORLD</span>
                  </button>
                  <button
                    type="button"
                    className="btn-glow-cyan"
                    onClick={() => navigate('worlds')}
                  >
                    <span>🎮 PLAY GAME WORLDS</span>
                  </button>
                </div>
              </section>

              {/* Stylish Section Access Hub Grid */}
              <section className="mt-2">
                <div className="flex items-center justify-between gap-2 mb-3.5 px-1">
                  <h2 className="font-comic text-2xl sm:text-3xl tracking-wider text-white m-0">
                    CHOOSE YOUR DIMENSION
                  </h2>
                  <span className="font-marker text-xs text-[var(--muted)] hidden sm:inline">
                    Pick a portal below ↓
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {HOME_PORTALS.map((portal) => (
                    <button
                      key={portal.id}
                      type="button"
                      onClick={() => navigate(portal.id)}
                      className={`hub-portal-btn min-h-[156px] ${
                        portal.wide ? 'sm:col-span-2 lg:col-span-2' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-3xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
                          {portal.emoji}
                        </span>
                        <span
                          className="font-mono-os text-[9px] font-bold tracking-[0.12em] px-2.5 py-1 rounded-full border bg-black/30"
                          style={{ borderColor: `${portal.accent}77`, color: portal.accent }}
                        >
                          {portal.tag}
                        </span>
                      </div>

                      <div className="mt-4">
                        <h3 className="font-comic text-2xl text-white m-0 leading-none tracking-wider">
                          {portal.title}
                        </h3>
                        <p className="text-[11.5px] text-[var(--muted)] mt-1.5 mb-3 leading-snug">
                          {portal.desc}
                        </p>
                        <span
                          className="font-mono-os text-[10px] font-extrabold tracking-[0.08em]"
                          style={{ color: portal.accent }}
                        >
                          {portal.cta}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ================= DEDICATED SECTION VIEWS ================= */}
          {activeSection !== 'home' && (
            <div className="section-view pt-5">
              {/* Sleek Section Header Bar with Back to Home Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-white/15">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('home')}
                    className="souvik-smallbtn px-4 py-2 text-[10.5px] shrink-0"
                  >
                    ← HOME
                  </button>
                  <div>
                    <h2 className="font-comic text-2xl sm:text-3xl text-white m-0 leading-none tracking-wider">
                      {SECTION_META[activeSection].emoji} {SECTION_META[activeSection].title}
                    </h2>
                    <p className="font-marker text-[11px] text-[var(--gold)] m-0 mt-0.5">
                      {SECTION_META[activeSection].subtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCommandOpen(true);
                    soundFx.play('click');
                  }}
                  className="souvik-smallbtn souvik-smallbtn-active self-start sm:self-center px-3.5 py-2"
                >
                  ⚡ QUICK MENU
                </button>
              </div>

              {activeSection === 'myworld' && <MyWorldSection />}

              {activeSection === 'worlds' && (
                <GameWorldsHub onEnterWorld={handleEnterWorld} />
              )}

              {activeSection === 'suits' && (
                <SuitLabSection
                  theme={theme}
                  onEquipSuit={handleSelectTheme}
                  onThwip={handleThwipBurst}
                />
              )}

              {activeSection === 'fun' && (
                <div className="max-w-xl mx-auto">
                  <FunLabCard
                    comicMode={comicMode}
                    onToggleComicMode={handleToggleComicMode}
                    onUnlockAchievement={unlockAchievement}
                    onCopy={handleCopy}
                  />
                </div>
              )}

              {activeSection === 'connect' && (
                <div className="space-y-4">
                  {/* Best Friend Portal Wide Bar */}
                  <section className="souvik-portal px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="font-mono-os text-[9px] font-bold tracking-[0.14em] text-[var(--gold)] block mb-0.5">
                        SPECIAL CORNER // BEST FRIEND WEBSITE
                      </span>
                      <div className="text-[14px] leading-snug">
                        <span aria-hidden="true" className="mr-1.5">🌸</span>
                        <strong className="font-comic text-xl tracking-wider text-white">
                          ANWESHA // Best Friend Corner
                        </strong>
                        <span className="mx-2 opacity-60 font-mono-os text-[11px]">//</span>
                        <span className="text-[var(--muted)] text-[12px]">
                          anwesha-2w14.vercel.app
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 w-full sm:w-auto shrink-0">
                      <a
                        className="btn-glow-gold flex-1 sm:flex-none px-5 py-2.5"
                        href={PORTAL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        OPEN ↗
                      </a>
                      <button
                        type="button"
                        className="souvik-smallbtn flex-1 sm:flex-none px-4 py-2.5"
                        onClick={() => handleCopy(PORTAL_URL)}
                      >
                        COPY LINK ▢
                      </button>
                    </div>
                  </section>

                  {/* Social Connect Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {CONTACTS.map((contact) => (
                      <div
                        key={contact.id}
                        className="souvik-card flex flex-col justify-between gap-4 py-5 px-5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-11 h-11 rounded-xl bg-white/[0.1] border border-white/20 flex items-center justify-center shrink-0 text-white">
                            {renderContactIcon(contact.iconType)}
                          </span>
                          <div className="min-w-0">
                            <strong className="block font-comic text-lg tracking-wider text-white leading-none">
                              {contact.label}
                            </strong>
                            <small className="block text-[var(--muted)] text-[11px] truncate mt-1">
                              {contact.handle}
                            </small>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="souvik-smallbtn flex-1 py-2"
                            onClick={() => handleCopy(contact.copyValue)}
                          >
                            Copy Handle
                          </button>
                          <a
                            className="souvik-smallbtn souvik-smallbtn-active flex-1 py-2"
                            href={contact.href}
                            target={contact.external ? '_blank' : undefined}
                            rel={contact.external ? 'noopener noreferrer' : undefined}
                          >
                            Open ↗
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Decorative comic ribbon footer */}
          <footer className="text-center font-mono-os text-[9px] font-bold tracking-[0.08em] text-[var(--muted)] pt-7 pb-3 mt-6 border-t border-white/[0.1]">
            <span className="font-marker text-[11px] text-[var(--gold)] mr-2">With great curiosity comes great chaos.</span>
            // SOUVIK SARKAR // SOUVIK-OS ⚡
          </footer>
        </main>

        {/* Bottom Corner Animated Webs + Crawling Spider Doodle */}
        <SpiderWeb corner="bl" />
        <SpiderWeb corner="br" />
        {doodlesOn && (
          <>
            <SpiderCritterDoodle className="hidden sm:block absolute bottom-[86px] right-[48px] z-[4]" />
            <span
              className="hidden sm:block pointer-events-none select-none font-comic text-lg text-[#64e3ff]/75 rotate-12 absolute bottom-[112px] left-[48px] z-[3] anim-float-rev"
              aria-hidden="true"
            >
              ZING!
            </span>
          </>
        )}

        <div className="h-[72px]" aria-hidden="true" />
      </div>

      {/* Floating Bottom Navigation Dock with Active Highlight */}
      {activeWorld === null && (
        <nav className="souvik-dock no-print" aria-label="Quick navigation">
          {(
            [
              ['home', '⌂ HOME'],
              ['myworld', '🧬 WORLD'],
              ['worlds', '🎮 GAMES'],
              ['suits', '🕷️ SUITS'],
              ['fun', '😂 FUN'],
              ['connect', '📡 CONNECT'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => navigate(id)}
              className={
                activeSection === id
                  ? 'bg-white/20 text-[var(--gold)] shadow-[inset_0_0_0_1px_rgba(255,209,111,0.5)]'
                  : ''
              }
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            className="dock-hot"
            onClick={() => {
              setCommandOpen(true);
              soundFx.play('click');
            }}
          >
            ⚡ MENU
          </button>
        </nav>
      )}

      {/* Command Centre Modal */}
      <CommandCentreModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        activeSection={activeSection}
        onNavigate={navigate}
        theme={theme}
        onSelectTheme={handleSelectTheme}
        fxEnabled={fxEnabled}
        onToggleFx={() => {
          setFxEnabled((p) => {
            showToast(!p ? 'BG FX: ON ✨' : 'BG FX: OFF');
            return !p;
          });
        }}
        touchFxEnabled={touchFxEnabled}
        onToggleTouchFx={() => {
          setTouchFxEnabled((p) => {
            showToast(!p ? 'BUTTON FX: ON 🕸️' : 'BUTTON FX: OFF');
            return !p;
          });
        }}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          setSoundEnabled((p) => {
            showToast(!p ? 'SFX: ON 🔊' : 'SFX: MUTED 🔇');
            return !p;
          });
        }}
        highContrast={highContrast}
        onToggleContrast={() => {
          setHighContrast((p) => !p);
          showToast('CONTRAST UPDATED');
        }}
        unlockedCount={unlocked.length}
      />

      {/* Full-Screen Spider-Man Game World Portals (UNTOUCHED!) */}
      {activeWorld === 'slinger' && worldMeta && (
        <WebSlingerWorld highKey={worldMeta.highKey} onExit={handleExitWorld} />
      )}
      {activeWorld === 'arena' && worldMeta && (
        <VenomArenaWorld highKey={worldMeta.highKey} onExit={handleExitWorld} />
      )}
      {activeWorld === 'wallcrawl' && worldMeta && (
        <WallCrawlWorld highKey={worldMeta.highKey} onExit={handleExitWorld} />
      )}
      {activeWorld === 'shooter' && worldMeta && (
        <WebShooterWorld highKey={worldMeta.highKey} onExit={handleExitWorld} />
      )}
      {activeWorld === 'boss' && worldMeta && (
        <BossDashWorld highKey={worldMeta.highKey} onExit={handleExitWorld} />
      )}

      {/* Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed z-[80] left-1/2 bottom-[84px] -translate-x-1/2 bg-[#fff2e6] text-[#39101b] px-4 py-2.5 rounded-full text-[12px] font-extrabold shadow-2xl transition-all duration-200 pointer-events-none whitespace-nowrap max-w-[90vw] truncate ${
          toastMessage ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        {toastMessage}
      </div>
    </>
  );
}
