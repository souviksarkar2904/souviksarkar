import { useEffect, useRef, useState } from 'react';
import { EXCUSES } from '../data/souvikData';
import { soundFx } from '../utils/soundFx';

type ReflexPhase = 'idle' | 'waiting' | 'ready';

const BEST_SCORE_KEY = 'souvik-reflex-best';

interface FunLabCardProps {
  comicMode: boolean;
  onToggleComicMode: () => void;
  onUnlockAchievement: (id: string) => void;
  onCopy: (text: string) => void;
}

export function FunLabCard({
  comicMode,
  onToggleComicMode,
  onUnlockAchievement,
  onCopy,
}: FunLabCardProps) {
  const [excuseIndex, setExcuseIndex] = useState(0);
  const [activePanel, setActivePanel] = useState<'excuse' | 'reflex' | 'comic'>('excuse');
  const [brainPct, setBrainPct] = useState(80);
  const [vibePct, setVibePct] = useState(94);

  const [reflexPhase, setReflexPhase] = useState<ReflexPhase>('idle');
  const [reflexText, setReflexText] = useState(
    'Tap start, then react when the signal turns gold.'
  );
  const [bestMs, setBestMs] = useState<number | null>(() => {
    const raw = localStorage.getItem(BEST_SCORE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  });

  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleNewExcuse = () => {
    soundFx.play('click');
    onUnlockAchievement('excuse');
    setExcuseIndex((prev) => {
      let next = Math.floor(Math.random() * EXCUSES.length);
      if (next === prev) next = (prev + 1) % EXCUSES.length;
      return next;
    });
  };

  const handleReflexStart = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setReflexPhase('waiting');
    setReflexText('WAIT FOR THE GOLD SIGNAL...');
    soundFx.play('click');

    const delay = 1100 + Math.random() * 2400;
    timerRef.current = window.setTimeout(() => {
      startTimeRef.current = performance.now();
      setReflexPhase('ready');
      setReflexText('GOLD SIGNAL LIVE — TAP THWIP!');
      soundFx.play('zap');
    }, delay);
  };

  const handleReflexTap = () => {
    if (reflexPhase === 'waiting') {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setReflexPhase('idle');
      setReflexText('TOO EARLY! Spider-sense got excited. 😹');
      soundFx.play('error');
      return;
    }

    if (reflexPhase === 'ready') {
      const elapsed = Math.round(performance.now() - startTimeRef.current);
      setReflexPhase('idle');
      const isNewBest = bestMs === null || elapsed < bestMs;
      if (isNewBest) {
        setBestMs(elapsed);
        localStorage.setItem(BEST_SCORE_KEY, String(elapsed));
      }
      setReflexText(
        `Reaction: ${elapsed} ms. ${isNewBest ? 'New best! ' : ''}Spider-sense detected!`
      );
      soundFx.play('score');
      onUnlockAchievement('reflex');
    }
  };

  return (
    <section className="souvik-card reveal-fx flex flex-col justify-between" id="fun">
      <div>
        <h2 className="font-display text-[13.5px] tracking-[0.04em] font-extrabold mb-3 flex items-center gap-1.5">
          <span>FUN LAB</span>
          <span aria-hidden="true">😂</span>
        </h2>

        <div className="space-y-2">
          {/* Excuse Generator Row */}
          <div className={`souvik-mini ${activePanel === 'excuse' ? 'souvik-mini-active' : ''}`}>
            <button
              type="button"
              onClick={() => {
                setActivePanel('excuse');
                soundFx.play('click');
              }}
              className="w-full flex items-center justify-between text-left bg-transparent border-0 p-0 cursor-pointer text-[var(--ink)]"
            >
              <span className="font-bold text-[12px] flex items-center gap-2">
                <span aria-hidden="true">💀</span>
                <span>Excuse Generator</span>
              </span>
              <span className="text-[10px] text-[var(--muted)]">
                {activePanel === 'excuse' ? '▾' : '▸'}
              </span>
            </button>
            {activePanel === 'excuse' && (
              <div className="mt-2 pt-2 border-t border-white/10">
                <p className="text-[11.5px] leading-[1.45] text-[#f9e7ea] m-0">
                  &ldquo;{EXCUSES[excuseIndex]}&rdquo;
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <button type="button" className="souvik-smallbtn" onClick={handleNewExcuse}>
                    NEW EXCUSE ↻
                  </button>
                  <button
                    type="button"
                    className="souvik-smallbtn"
                    onClick={() => onCopy(EXCUSES[excuseIndex])}
                  >
                    COPY ▢
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Spider-Sense Test Row */}
          <div className={`souvik-mini ${activePanel === 'reflex' ? 'souvik-mini-active' : ''}`}>
            <button
              type="button"
              onClick={() => {
                setActivePanel('reflex');
                soundFx.play('click');
              }}
              className="w-full flex items-center justify-between text-left bg-transparent border-0 p-0 cursor-pointer text-[var(--ink)]"
            >
              <span className="font-bold text-[12px] flex items-center gap-2">
                <span aria-hidden="true">🕸️</span>
                <span>Spider-Sense Test</span>
              </span>
              <span className="font-mono-os text-[9px] text-[var(--gold)] tabular-nums">
                {bestMs !== null ? `${bestMs} ms` : 'PLAY'}
              </span>
            </button>
            {activePanel === 'reflex' && (
              <div className="mt-2 pt-2 border-t border-white/10">
                <p className="text-[11.5px] leading-[1.4] text-[#f9e7ea] m-0">
                  {reflexText}
                </p>
                <div className="mt-2">
                  {reflexPhase === 'idle' ? (
                    <button
                      type="button"
                      className="souvik-smallbtn souvik-smallbtn-active"
                      onClick={handleReflexStart}
                    >
                      START TEST ⚡
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="souvik-smallbtn"
                      style={{
                        background: reflexPhase === 'ready' ? '#f0b22e' : '#9b243f',
                        borderColor:
                          reflexPhase === 'ready' ? '#fff0a6' : 'rgba(255,255,255,0.35)',
                        color: reflexPhase === 'ready' ? '#2c0b14' : '#ffffff',
                        boxShadow:
                          reflexPhase === 'ready'
                            ? '0 0 18px rgba(255, 204, 72, 0.7)'
                            : undefined,
                      }}
                      onClick={handleReflexTap}
                    >
                      {reflexPhase === 'ready' ? 'THWIP NOW! ⚡' : 'WAIT...'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Comic Mode Row */}
          <div className={`souvik-mini ${comicMode || activePanel === 'comic' ? 'souvik-mini-active' : ''}`}>
            <button
              type="button"
              onClick={() => {
                setActivePanel('comic');
                onToggleComicMode();
              }}
              className="w-full flex items-center justify-between text-left bg-transparent border-0 p-0 cursor-pointer text-[var(--ink)]"
            >
              <span className="font-bold text-[12px] flex items-center gap-2">
                <span aria-hidden="true">💬</span>
                <span>Comic Mode</span>
              </span>
              <span
                className={`font-mono-os text-[9px] font-bold ${
                  comicMode ? 'text-[var(--gold)]' : 'text-[var(--muted)]'
                }`}
              >
                {comicMode ? 'ON 💥' : 'OFF'}
              </span>
            </button>
            {activePanel === 'comic' && (
              <p className="mt-2 pt-2 border-t border-white/10 text-[11px] leading-[1.4] text-[#f9e7ea] m-0">
                {comicMode
                  ? 'BRO JUST ENTERED ANOTHER DIMENSION. Tap anywhere for POW! & THWIP! bursts!'
                  : 'Tap again to boost halftones and spawn comic action words on every touch.'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Exact 3-column mini meters matching the screenshot */}
      <div className="grid grid-cols-3 gap-2.5 mt-3.5 pt-2.5 border-t border-white/10">
        <button
          type="button"
          onClick={() => {
            setBrainPct((p) => (p >= 98 ? 42 : p + 8));
            soundFx.play('click');
          }}
          className="text-left bg-transparent border-0 p-0 cursor-pointer"
          title="Tap to boost brain charge"
        >
          <span className="block font-mono-os text-[8.5px] font-bold text-[#ff8ea2] tabular-nums truncate">
            Brain: {brainPct}%
          </span>
          <div className="souvik-meter">
            <i style={{ width: `${brainPct}%`, background: 'linear-gradient(90deg,#d8dbe8,#ffffff)' }} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setVibePct((p) => (p >= 100 ? 64 : Math.min(100, p + 9)));
            soundFx.play('click');
          }}
          className="text-left bg-transparent border-0 p-0 cursor-pointer"
          title="Tap to boost multiverse vibes"
        >
          <span className="block font-mono-os text-[8.5px] font-bold text-[#7df0b3] tabular-nums truncate">
            Vibe: {String(vibePct).padStart(2, '0')}%
          </span>
          <div className="souvik-meter">
            <i style={{ width: `${vibePct}%`, background: 'linear-gradient(90deg,#20c975,#6ef7b2)' }} />
          </div>
        </button>

        <div className="text-left">
          <span className="block font-mono-os text-[8.5px] font-bold text-[#ffaa82] truncate">
            Sense: TINGLING
          </span>
          <div className="souvik-meter">
            <i
              style={{
                width: '86%',
                background: 'linear-gradient(90deg,#ff4d4d,#ffaa3b,#ffe066)',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
