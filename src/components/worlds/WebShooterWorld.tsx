import { useEffect, useRef, useState } from 'react';
import { soundFx } from '../../utils/soundFx';

interface WorldProps {
  highKey: string;
  onExit: () => void;
}

interface RiftTarget {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  kind: 'rift' | 'gold' | 'trap';
  vx: number;
  vy: number;
}

export function WebShooterWorld({ highKey, onExit }: WorldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(35);
  const [slowMo, setSlowMo] = useState(false);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(highKey)) || 0);

  const sRef = useRef({
    phase: 'ready' as 'ready' | 'playing' | 'over',
    score: 0,
    combo: 0,
    slowMo: false,
    slowCharge: 100,
    frame: 0,
    leftHand: true,
    shake: 0,
    targets: [] as RiftTarget[],
    webs: [] as { x1: number; y1: number; x2: number; y2: number; life: number }[],
    splats: [] as { x: number; y: number; r: number; life: number }[],
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; color: string }[],
    pops: [] as { x: number; y: number; text: string; life: number; color: string }[],
  });

  const startGame = () => {
    const s = sRef.current;
    s.phase = 'playing';
    s.score = 0;
    s.combo = 0;
    s.slowMo = false;
    s.slowCharge = 100;
    s.frame = 0;
    s.shake = 0;
    s.targets = [];
    s.webs = [];
    s.splats = [];
    s.particles = [];
    s.pops = [];
    setScore(0);
    setCombo(0);
    setTimeLeft(35);
    setSlowMo(false);
    setPhase('playing');
    soundFx.play('portal');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          sRef.current.phase = 'over';
          setPhase('over');
          soundFx.play('win');
          const nb = Math.max(sRef.current.score, Number(localStorage.getItem(highKey)) || 0);
          localStorage.setItem(highKey, String(nb));
          setBest(nb);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, highKey]);

  const toggleSlowMo = () => {
    const s = sRef.current;
    if (s.phase !== 'playing') return;
    if (!s.slowMo && s.slowCharge > 20) {
      s.slowMo = true;
      setSlowMo(true);
      soundFx.play('sense');
    } else {
      s.slowMo = false;
      setSlowMo(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        toggleSlowMo();
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit]);

  const handleShoot = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = sRef.current;
    if (s.phase !== 'playing') return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const x = e.clientX;
    const y = e.clientY;
    const originX = s.leftHand ? W * 0.22 : W * 0.78;
    s.leftHand = !s.leftHand;

    s.webs.push({ x1: originX, y1: H + 10, x2: x, y2: y, life: 1 });
    s.splats.push({ x, y, r: 22, life: 1 });

    let hit = false;
    for (let i = s.targets.length - 1; i >= 0; i--) {
      const t = s.targets[i];
      if (Math.hypot(x - t.x, y - t.y) <= t.r + 16) {
        hit = true;
        s.targets.splice(i, 1);

        if (t.kind === 'trap') {
          s.combo = 0;
          s.score = Math.max(0, s.score - 25);
          s.shake = 14;
          soundFx.play('error');
          s.pops.push({ x, y, text: 'TRAP -25!', life: 1, color: '#ff4f7a' });
        } else {
          s.combo += 1;
          const pts = (t.kind === 'gold' ? 40 : 15) + Math.min(35, s.combo * 3);
          s.score += pts;
          s.shake = 6;
          soundFx.play(t.kind === 'gold' ? 'score' : 'thwip');
          s.pops.push({
            x,
            y,
            text: t.kind === 'gold' ? `CRIT +${pts}!` : `SEALED +${pts}`,
            life: 1,
            color: t.kind === 'gold' ? '#ffd16f' : '#64e3ff',
          });
        }
        for (let p = 0; p < 14; p++) {
          const a = (Math.PI * 2 * p) / 14;
          s.particles.push({
            x: t.x,
            y: t.y,
            vx: Math.cos(a) * (2.5 + Math.random() * 4.5),
            vy: Math.sin(a) * (2.5 + Math.random() * 4.5),
            life: 1,
            color: t.kind === 'gold' ? '#ffd16f' : t.kind === 'trap' ? '#ff4f7a' : '#64e3ff',
          });
        }
        setScore(s.score);
        setCombo(s.combo);
        break;
      }
    }

    if (!hit) {
      s.combo = 0;
      setCombo(0);
      soundFx.play('thwip');
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const loop = () => {
      const W = canvas.width;
      const H = canvas.height;
      const s = sRef.current;
      s.frame += 1;

      const timeScale = s.slowMo ? 0.35 : 1;
      if (s.slowMo && s.phase === 'playing') {
        s.slowCharge -= 0.7;
        if (s.slowCharge <= 0) {
          s.slowCharge = 0;
          s.slowMo = false;
          setSlowMo(false);
        }
      } else if (s.phase === 'playing') {
        s.slowCharge = Math.min(100, s.slowCharge + 0.25);
      }

      const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, Math.max(W, H) * 0.75);
      bg.addColorStop(0, s.slowMo ? '#162854' : '#5e0a3c');
      bg.addColorStop(1, '#0d0418');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const sx = s.shake > 0.2 ? (Math.random() - 0.5) * s.shake : 0;
      const sy = s.shake > 0.2 ? (Math.random() - 0.5) * s.shake : 0;
      s.shake *= 0.85;

      ctx.save();
      ctx.translate(sx, sy);

      if (s.phase === 'playing' && s.frame % (s.slowMo ? 46 : 26) === 0 && s.targets.length < 7) {
        const roll = Math.random();
        const kind = roll < 0.22 ? 'gold' : roll < 0.38 ? 'trap' : 'rift';
        s.targets.push({
          x: 80 + Math.random() * (W - 160),
          y: 90 + Math.random() * (H - 220),
          r: 6,
          maxR: kind === 'gold' ? 26 : 34,
          life: 1,
          kind,
          vx: (Math.random() - 0.5) * 2.4,
          vy: (Math.random() - 0.5) * 1.6,
        });
      }

      // Web splats on background
      s.splats = s.splats.filter((sp) => sp.life > 0.03);
      for (const sp of s.splats) {
        ctx.save();
        ctx.globalAlpha = sp.life * 0.38;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI * 2 * k) / 6;
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y);
          ctx.lineTo(sp.x + Math.cos(a) * sp.r * 1.3, sp.y + Math.sin(a) * sp.r * 1.3);
          ctx.stroke();
        }
        ctx.restore();
        sp.life -= 0.025;
      }

      // Draw rifts
      for (let i = s.targets.length - 1; i >= 0; i--) {
        const t = s.targets[i];
        t.r += (t.maxR - t.r) * 0.14;
        t.x += t.vx * timeScale;
        t.y += t.vy * timeScale;
        if (t.x < 50 || t.x > W - 50) t.vx *= -1;
        if (t.y < 70 || t.y > H - 100) t.vy *= -1;
        t.life -= (t.kind === 'gold' ? 0.0085 : 0.0065) * timeScale;
        if (t.life <= 0) {
          s.targets.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.min(1, t.life * 2);
        const col = t.kind === 'gold' ? '#ffd16f' : t.kind === 'trap' ? '#ff3b5c' : '#64e3ff';
        ctx.shadowColor = col;
        ctx.shadowBlur = 18;
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = t.kind === 'gold' ? 'rgba(255,209,111,0.28)' : t.kind === 'trap' ? 'rgba(255,59,92,0.34)' : 'rgba(100,227,255,0.22)';
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.kind === 'gold' ? '★' : t.kind === 'trap' ? '✕' : '◎', t.x, t.y + 1);
        ctx.restore();
      }

      // Twin silk web shots
      s.webs = s.webs.filter((w) => w.life > 0.04);
      for (const w of s.webs) {
        ctx.save();
        ctx.globalAlpha = w.life;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3 * w.life;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();
        ctx.restore();
        w.life -= 0.09;
      }

      // Particles
      s.particles = s.particles.filter((p) => p.life > 0.04);
      for (const p of s.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.042;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5 * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Pops
      s.pops = s.pops.filter((p) => p.life > 0.03);
      for (const p of s.pops) {
        p.y -= 1.1;
        p.life -= 0.03;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.font = '800 20px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const rank =
    score >= 900 ? 'S+' : score >= 600 ? 'S' : score >= 350 ? 'A' : score >= 150 ? 'B' : 'C';

  return (
    <div className="world-fullscreen select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={handleShoot}
        className="w-full h-full block touch-none cursor-crosshair"
      />

      <div className="fixed top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 z-10 pointer-events-none">
        <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md border border-white/25 rounded-full px-4 py-2 font-mono-os text-xs font-bold tabular-nums">
          <span className="text-[#ffd16f]">SCORE {score}</span>
          <span className="text-[#64e3ff]">x{combo}</span>
          <span className="text-white">⏱ {timeLeft}s</span>
          <span className="text-white/65">BEST {best}</span>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="pointer-events-auto souvik-smallbtn bg-black/60 backdrop-blur-md px-4 py-2 text-[11px]"
        >
          ✕ EXIT WORLD
        </button>
      </div>

      {phase === 'playing' && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-10">
          <button
            type="button"
            onClick={toggleSlowMo}
            className={`px-6 py-2.5 rounded-full font-display font-extrabold text-xs tracking-wider cursor-pointer ${
              slowMo ? 'btn-glow-cyan' : 'btn-glow-gold'
            }`}
          >
            {slowMo ? 'SPIDER-SENSE ACTIVE 🌀' : 'SLOW-MO SPIDER-SENSE (SPACE)'}
          </button>
        </div>
      )}

      {phase !== 'playing' && (
        <div className="fixed inset-0 bg-[#1a0518]/72 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
          <span className="font-mono-os text-[11px] tracking-[0.2em] text-[#ff8ec8] font-bold mb-2">
            EARTH-65 // FULL-SCREEN WORLD
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-white m-0">
            {phase === 'over' ? `RANK ${rank} · ${score} PTS` : 'RIFT WEB-SHOOTER'}
          </h2>
          <p className="text-sm text-[#fde2f1] max-w-md mt-2.5 mb-6">
            Fire twin wrist web-lines to seal moving cyan rifts (◎) and golden cores (★). Avoid red traps (✕). Trigger Space for Slow-Mo Spider-Sense!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={startGame} className="btn-glow-gold px-7 py-3 text-xs">
              {phase === 'over' ? 'PLAY AGAIN ↻' : 'SEAL THE RIFTS ⚡'}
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
