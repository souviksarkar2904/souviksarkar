import { useEffect, useRef, useState } from 'react';
import { soundFx } from '../../utils/soundFx';

interface WorldProps {
  highKey: string;
  onExit: () => void;
}

type Lane = 0 | 1 | 2;

export function BossDashWorld({ highKey, onExit }: WorldProps) {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'victory' | 'over'>('ready');
  const [lane, setLane] = useState<Lane>(1);
  const [bossHp, setBossHp] = useState(100);
  const [heroHp, setHeroHp] = useState(5);
  const [charge, setCharge] = useState(0);
  const [score, setScore] = useState(0);
  const [warnLane, setWarnLane] = useState<Lane | null>(null);
  const [strikeLane, setStrikeLane] = useState<Lane | null>(null);
  const [tingle, setTingle] = useState(false);
  const [counterFlash, setCounterFlash] = useState(false);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(highKey)) || 0);

  const laneRef = useRef<Lane>(1);
  laneRef.current = lane;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const startGame = () => {
    setLane(1);
    setBossHp(100);
    setHeroHp(5);
    setCharge(0);
    setScore(0);
    setWarnLane(null);
    setStrikeLane(null);
    setTingle(false);
    setCounterFlash(false);
    setPhase('playing');
    soundFx.play('portal');
  };

  const moveLane = (next: Lane) => {
    if (phaseRef.current !== 'playing') return;
    setLane(next);
    soundFx.play('thwip');
  };

  const fireCounter = () => {
    if (phaseRef.current !== 'playing' || charge < 100) return;
    setCharge(0);
    setCounterFlash(true);
    setScore((s) => s + 150);
    soundFx.play('venom');
    window.setTimeout(() => setCounterFlash(false), 380);
    setBossHp((hp) => {
      const next = Math.max(0, hp - 25);
      if (next <= 0) {
        setPhase('victory');
        soundFx.play('win');
        const finalScore = score + 300;
        const nb = Math.max(finalScore, Number(localStorage.getItem(highKey)) || 0);
        localStorage.setItem(highKey, String(nb));
        setBest(nb);
      }
      return next;
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        moveLane(Math.max(0, laneRef.current - 1) as Lane);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        moveLane(Math.min(2, laneRef.current + 1) as Lane);
      } else if (e.code === 'Space') {
        e.preventDefault();
        fireCounter();
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [charge, score, highKey, onExit]);

  // Telegraph -> Strike boss attack loop
  useEffect(() => {
    if (phase !== 'playing') return;
    let alive = true;
    let timer = 0;

    const cycle = () => {
      if (!alive || phaseRef.current !== 'playing') return;
      const target = Math.floor(Math.random() * 3) as Lane;
      setWarnLane(target);
      setTingle(target === laneRef.current);
      soundFx.play('sense');

      timer = window.setTimeout(() => {
        if (!alive || phaseRef.current !== 'playing') return;
        setWarnLane(null);
        setTingle(false);
        setStrikeLane(target);

        if (laneRef.current === target) {
          soundFx.play('error');
          setHeroHp((h) => {
            const next = h - 1;
            if (next <= 0) {
              setPhase('over');
              const nb = Math.max(score, Number(localStorage.getItem(highKey)) || 0);
              localStorage.setItem(highKey, String(nb));
              setBest(nb);
            }
            return next;
          });
        } else {
          // Perfect dodge charges counter!
          soundFx.play('score');
          setScore((s) => s + 50);
          setCharge((c) => Math.min(100, c + 34));
        }

        timer = window.setTimeout(() => {
          if (!alive) return;
          setStrikeLane(null);
          timer = window.setTimeout(cycle, 420);
        }, 320);
      }, 920);
    };

    timer = window.setTimeout(cycle, 600);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className={`world-fullscreen select-none flex flex-col justify-between p-4 sm:p-6 overflow-hidden transition-colors duration-200 ${
        counterFlash ? 'bg-[#1b4b75]' : 'bg-[radial-gradient(ellipse_at_50%_20%,#78122d_0%,#1c0411_65%,#09020a_100%)]'
      }`}
    >
      {/* Top HUD */}
      <div className="flex items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-3 bg-black/55 backdrop-blur-md border border-white/25 rounded-full px-4 py-2 font-mono-os text-xs font-bold tabular-nums">
          <span className="text-[#ffd16f]">SCORE {score}</span>
          <span className="text-[#ff6b85]">HP {'❤️'.repeat(Math.max(0, heroHp))}</span>
          <span className="text-white/65 hidden sm:inline">BEST {best}</span>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="souvik-smallbtn bg-black/60 backdrop-blur-md px-4 py-2 text-[11px]"
        >
          ✕ EXIT WORLD
        </button>
      </div>

      {/* Boss Core Arena */}
      <div className="flex-1 flex flex-col items-center justify-center relative my-4">
        <div className="w-full max-w-md mb-6 text-center">
          <div className="flex justify-between font-mono-os text-[10px] font-bold text-[#ffd16f] mb-1 tabular-nums">
            <span>PORTAL CORE BOSS</span>
            <span>{bossHp}%</span>
          </div>
          <div className="h-3 rounded-full bg-white/15 overflow-hidden border border-white/20">
            <div
              className="h-full bg-gradient-to-r from-[#ff2e55] via-[#ff9d3b] to-[#ffd16f] transition-all duration-300"
              style={{ width: `${bossHp}%` }}
            />
          </div>
        </div>

        {/* Animated Boss Core Emblem */}
        <div
          className={`w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden border-2 transition-transform duration-200 shadow-[0_0_50px_rgba(255,64,96,0.55)] mb-8 ${
            counterFlash ? 'scale-75 border-[#64e3ff]' : 'scale-100 border-[#ffd16f]'
          }`}
        >
          <img
            src="/src/assets/images/spider_emblem_badge_1797720871313.jpg"
            alt="Portal Core Boss"
            className="w-full h-full object-cover"
          />
        </div>

        {/* 3 Kinetic Dodge Lanes */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5 w-full max-w-lg">
          {([0, 1, 2] as Lane[]).map((l) => {
            const isWarn = warnLane === l;
            const isStrike = strikeLane === l;
            const hasHero = lane === l;
            return (
              <button
                key={l}
                type="button"
                onClick={() => moveLane(l)}
                className={`relative h-36 sm:h-44 rounded-2xl border-2 transition-all duration-150 cursor-pointer flex flex-col items-center justify-end pb-5 ${
                  isStrike
                    ? 'border-white bg-[#ff2a55]/75 shadow-[0_0_40px_rgba(255,42,85,0.9)]'
                    : isWarn
                    ? 'border-[#ffd16f] bg-[#ffd16f]/20 animate-pulse'
                    : hasHero
                    ? 'border-[#64e3ff] bg-[#64e3ff]/12'
                    : 'border-white/20 bg-white/[0.04] hover:bg-white/[0.09]'
                }`}
              >
                {isWarn && (
                  <span className="absolute top-3 font-mono-os text-xs font-extrabold text-[#ffd16f]">
                    ⚡ DANGER!
                  </span>
                )}
                {isStrike && (
                  <span className="absolute top-1/3 text-3xl">💥</span>
                )}
                {hasHero && (
                  <div className="flex flex-col items-center">
                    {tingle && (
                      <span className="font-mono-os text-[10px] font-bold text-[#ffd16f] mb-1">
                        ⚡ TINGLE!
                      </span>
                    )}
                    <span className="text-4xl drop-shadow-[0_0_12px_rgba(100,227,255,0.8)]">
                      🕷️
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Counter Bar */}
      <div className="flex flex-col items-center gap-2 z-10 pb-2">
        <button
          type="button"
          onClick={fireCounter}
          disabled={charge < 100 || phase !== 'playing'}
          className={`px-7 py-3 rounded-full font-display font-extrabold text-xs tracking-wider cursor-pointer ${
            charge >= 100 && phase === 'playing'
              ? 'btn-glow-cyan animate-pulse'
              : 'bg-black/60 border border-white/20 text-white/60 cursor-not-allowed'
          }`}
        >
          {charge >= 100 ? '⚡ COUNTER-STRIKE BOSS (SPACE)' : `COUNTER CHARGE ${charge}%`}
        </button>
        <span className="font-mono-os text-[10px] text-white/55">
          TAP LANES OR USE ← / → ARROWS TO DODGE
        </span>
      </div>

      {phase !== 'playing' && (
        <div className="fixed inset-0 bg-[#12030c]/78 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-30">
          <span className="font-mono-os text-[11px] tracking-[0.2em] text-[#ffd16f] font-bold mb-2">
            EARTH-2904 // BOSS DUEL
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-white m-0">
            {phase === 'victory'
              ? `BOSS DEFEATED! 🏆`
              : phase === 'over'
              ? `KNOCKED OUT · ${score} PTS`
              : 'SPIDER-SENSE BOSS DUEL'}
          </h2>
          <p className="text-sm text-[#f7dce2] max-w-md mt-2.5 mb-6">
            Watch the golden Spider-Sense warnings, dodge into safe lanes to charge your Counter-Gauge, and blast the Portal Core to 0%!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={startGame} className="btn-glow-gold px-7 py-3 text-xs">
              {phase === 'ready' ? 'FIGHT BOSS ⚡' : 'REMATCH ↻'}
            </button>
            <button type="button" onClick={onExit} className="souvik-smallbtn px-5 py-3 text-xs">
              BACK TO SOUVIK-OS
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
