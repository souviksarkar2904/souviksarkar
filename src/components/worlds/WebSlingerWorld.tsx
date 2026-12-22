import { useEffect, useRef, useState } from 'react';
import { soundFx } from '../../utils/soundFx';

interface WorldProps {
  highKey: string;
  onExit: () => void;
}

interface Anchor { x: number; y: number; used: boolean }
interface Ring { x: number; y: number; r: number; collected: boolean }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; r: number }
interface Pop { x: number; y: number; text: string; life: number; color: string }

export function WebSlingerWorld({ highKey, onExit }: WorldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(highKey)) || 0);

  const ref = useRef({
    phase: 'ready' as 'ready' | 'playing' | 'over',
    x: 160,
    y: 260,
    vx: 6.2,
    vy: -2.2,
    holding: false,
    anchor: null as Anchor | null,
    ropeLen: 150,
    camX: 0,
    score: 0,
    combo: 0,
    dist: 0,
    shake: 0,
    frame: 0,
    anchors: [] as Anchor[],
    rings: [] as Ring[],
    particles: [] as Particle[],
    pops: [] as Pop[],
    trail: [] as { x: number; y: number }[],
    buildings: [] as { x: number; w: number; h: number; layer: number }[],
    lastGeneratedX: 0,
  });

  const generateAhead = (fromX: number, h: number) => {
    const s = ref.current;
    let x = fromX;
    while (x < s.camX + 2200) {
      const gap = 220 + Math.random() * 90;
      x += gap;
      const ay = Math.max(70, Math.min(h * 0.34, 95 + Math.random() * (h * 0.2)));
      s.anchors.push({ x, y: ay, used: false });
      if (Math.random() < 0.72) {
        s.rings.push({
          x: x + gap * 0.45,
          y: Math.max(150, Math.min(h - 190, ay + 125 + Math.random() * 120)),
          r: 28,
          collected: false,
        });
      }
      // Mid and near skyline
      s.buildings.push({ x: x - 80, w: 90 + Math.random() * 80, h: 120 + Math.random() * 220, layer: 1 });
      s.buildings.push({ x: x - 40, w: 65 + Math.random() * 70, h: 75 + Math.random() * 150, layer: 2 });
    }
    s.lastGeneratedX = x;
  };

  const resetAndPlay = () => {
    const h = window.innerHeight;
    const s = ref.current;
    s.phase = 'playing';
    s.x = 180;
    s.y = h * 0.42;
    s.vx = 7.4;
    s.vy = -4.2;
    s.holding = false;
    s.anchor = null;
    s.camX = 0;
    s.score = 0;
    s.combo = 0;
    s.dist = 0;
    s.shake = 0;
    s.frame = 0;
    s.anchors = [];
    s.rings = [];
    s.particles = [];
    s.pops = [];
    s.trail = [];
    s.buildings = [];
    s.lastGeneratedX = 0;
    generateAhead(140, h);
    setScore(0);
    setCombo(0);
    setPhase('playing');
    soundFx.play('thwip');
  };

  const attachWeb = () => {
    const s = ref.current;
    if (s.phase !== 'playing') return;
    s.holding = true;
    // Find best forward anchor
    let bestAnchor: Anchor | null = null;
    let bestScore = Infinity;
    for (const a of s.anchors) {
      const dx = a.x - s.x;
      const dy = a.y - s.y;
      if (dx > -40 && dx < 460 && dy < 40) {
        const d = Math.hypot(dx, dy) - dx * 0.35;
        if (d < bestScore) {
          bestScore = d;
          bestAnchor = a;
        }
      }
    }
    if (bestAnchor) {
      s.anchor = bestAnchor;
      s.ropeLen = Math.max(95, Math.min(280, Math.hypot(s.x - bestAnchor.x, s.y - bestAnchor.y)));
      s.shake = 4;
      soundFx.play('thwip');
      for (let i = 0; i < 8; i++) {
        s.particles.push({
          x: bestAnchor.x,
          y: bestAnchor.y,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          life: 1,
          color: '#ffffff',
          r: 2.5,
        });
      }
    }
  };

  const releaseWeb = () => {
    const s = ref.current;
    s.holding = false;
    if (s.anchor) {
      // Generous upward boost on release
      if (s.vx > 3 && s.vy < 4) {
        s.vy -= 2.4;
        s.vx = Math.min(18, s.vx + 1.1);
      }
      s.anchor = null;
      soundFx.play('flip');
    }
  };

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (ref.current.phase !== 'playing') resetAndPlay();
        else if (!e.repeat) attachWeb();
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        releaseWeb();
      }
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [onExit]);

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
      const s = ref.current;
      s.frame += 1;

      if (s.phase === 'playing') {
        // Gravity
        s.vy += 0.34;
        s.x += s.vx;
        s.y += s.vy;

        // Real pendulum constraint when web attached
        if (s.anchor) {
          const dx = s.x - s.anchor.x;
          const dy = s.y - s.anchor.y;
          const dist = Math.hypot(dx, dy);
          if (dist > s.ropeLen) {
            const nx = dx / dist;
            const ny = dy / dist;
            s.x = s.anchor.x + nx * s.ropeLen;
            s.y = s.anchor.y + ny * s.ropeLen;
            const dot = s.vx * nx + s.vy * ny;
            if (dot > 0) {
              s.vx -= dot * nx;
              s.vy -= dot * ny;
            }
            // Slight forward swing assist so momentum feels awesome
            s.vx += 0.14;
            if (s.vy > 0 && dx > 0) s.vy -= 0.12;
          }
        }

        // Ceiling bounce soft limit
        if (s.y < 30) {
          s.y = 30;
          s.vy = Math.abs(s.vy) * 0.4;
        }

        // Speed cap
        s.vx = Math.max(4.6, Math.min(18, s.vx));

        // Camera smooth follow
        s.camX += (s.x - W * 0.28 - s.camX) * 0.16;

        // Track trail
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 22) s.trail.shift();

        // Distance score
        const newDist = Math.floor((s.x - 180) / 14);
        if (newDist > s.dist) {
          s.score += newDist - s.dist;
          s.dist = newDist;
          setScore(s.score);
        }

        // Generate world ahead
        if (s.lastGeneratedX < s.camX + W + 900) {
          generateAhead(s.lastGeneratedX, H);
        }

        // Prune behind
        s.anchors = s.anchors.filter((a) => a.x > s.camX - 300);
        s.rings = s.rings.filter((r) => r.x > s.camX - 200);
        s.buildings = s.buildings.filter((b) => b.x + b.w > s.camX - 300);

        // Ring boost check
        for (const r of s.rings) {
          if (!r.collected && Math.hypot(s.x - r.x, s.y - r.y) < r.r + 22) {
            r.collected = true;
            s.combo += 1;
            const bonus = 50 + s.combo * 15;
            s.score += bonus;
            s.vx = Math.min(19, s.vx + 2.2);
            s.vy = Math.min(s.vy, -4.5);
            s.shake = 10;
            setScore(s.score);
            setCombo(s.combo);
            soundFx.play('score');
            s.pops.push({ x: r.x, y: r.y - 20, text: `RING +${bonus}!`, life: 1, color: '#ffd16f' });
            for (let i = 0; i < 18; i++) {
              const ang = (Math.PI * 2 * i) / 18;
              s.particles.push({
                x: r.x,
                y: r.y,
                vx: Math.cos(ang) * (3 + Math.random() * 4),
                vy: Math.sin(ang) * (3 + Math.random() * 4),
                life: 1,
                color: i % 2 === 0 ? '#ffd16f' : '#64e3ff',
                r: 3.5,
              });
            }
          }
        }

        // Fell below skyline
        if (s.y > H + 70) {
          s.phase = 'over';
          setPhase('over');
          s.anchor = null;
          soundFx.play('error');
          const nb = Math.max(s.score, Number(localStorage.getItem(highKey)) || 0);
          localStorage.setItem(highKey, String(nb));
          setBest(nb);
        }
      }

      // Render dramatic Spider-Verse sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#2a0518');
      sky.addColorStop(0.45, '#8f0d2b');
      sky.addColorStop(0.85, '#c91438');
      sky.addColorStop(1, '#310414');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Giant glowing comic moon / multiverse sun
      ctx.save();
      const moonGrad = ctx.createRadialGradient(W * 0.76, H * 0.24, 10, W * 0.76, H * 0.24, 150);
      moonGrad.addColorStop(0, 'rgba(255, 232, 160, 0.92)');
      moonGrad.addColorStop(0.35, 'rgba(255, 118, 128, 0.45)');
      moonGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(W * 0.76, H * 0.24, 150, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Speed lines
      const spd = s.phase === 'playing' ? s.vx : 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 12; i++) {
        const y = ((i * 83) % H);
        const lx = W - (((s.frame * spd * 2.2 + i * 190) % (W + 220)));
        ctx.beginPath();
        ctx.moveTo(lx, y);
        ctx.lineTo(lx + 40 + spd * 4, y);
        ctx.stroke();
      }

      // Apply camera shake
      const shakeX = s.shake > 0.2 ? (Math.random() - 0.5) * s.shake : 0;
      const shakeY = s.shake > 0.2 ? (Math.random() - 0.5) * s.shake : 0;
      s.shake *= 0.86;

      ctx.save();
      ctx.translate(-s.camX + shakeX, shakeY);

      // Far skyline
      for (const b of s.buildings) {
        if (b.layer !== 1) continue;
        ctx.fillStyle = 'rgba(32, 4, 18, 0.6)';
        ctx.fillRect(b.x, H - b.h, b.w, b.h);
      }
      // Near neon skyline
      for (const b of s.buildings) {
        if (b.layer !== 2) continue;
        ctx.fillStyle = 'rgba(18, 3, 12, 0.88)';
        ctx.fillRect(b.x, H - b.h, b.w, b.h);
        ctx.fillStyle = 'rgba(255, 206, 98, 0.22)';
        for (let wy = H - b.h + 14; wy < H - 14; wy += 18) {
          for (let wx = b.x + 10; wx < b.x + b.w - 12; wx += 14) {
            if ((Math.floor(wx) + wy) % 3 !== 0) ctx.fillRect(wx, wy, 5, 7);
          }
        }
        ctx.fillStyle = 'rgba(100, 227, 255, 0.5)';
        ctx.fillRect(b.x, H - b.h, b.w, 2);
      }

      // Draw web anchors
      for (const a of s.anchors) {
        const isCurrent = s.anchor === a;
        ctx.save();
        ctx.strokeStyle = isCurrent ? '#64e3ff' : 'rgba(255,255,255,0.55)';
        ctx.lineWidth = isCurrent ? 3 : 2;
        ctx.beginPath();
        ctx.arc(a.x, a.y, isCurrent ? 14 : 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isCurrent ? '#ffd16f' : '#ffffff';
        ctx.beginPath();
        ctx.arc(a.x, a.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw golden boost rings
      for (const r of s.rings) {
        if (r.collected) continue;
        const pulse = 1 + Math.sin(s.frame * 0.14 + r.x) * 0.08;
        ctx.save();
        ctx.shadowColor = '#ffd16f';
        ctx.shadowBlur = 18;
        ctx.strokeStyle = '#ffd16f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r * 0.65 * pulse, r.r * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw taut silk web line
      if (s.anchor) {
        ctx.save();
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 10;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.anchor.x, s.anchor.y);
        ctx.stroke();
        ctx.restore();
      }

      // Hero speed ribbon trail
      if (s.trail.length > 2) {
        ctx.save();
        ctx.beginPath();
        s.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle = 'rgba(100, 227, 255, 0.55)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }

      // Articulated Spider-Hero swinging body
      if (s.phase === 'playing') {
        const angle = Math.atan2(s.vy, s.vx) * 0.55;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(angle);
        // Legs trailing back
        ctx.strokeStyle = '#151026';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-4, 6);
        ctx.lineTo(-18, 16 + Math.sin(s.frame * 0.25) * 4);
        ctx.moveTo(2, 6);
        ctx.lineTo(-10, 20 - Math.sin(s.frame * 0.25) * 4);
        ctx.stroke();
        // Torso
        ctx.fillStyle = '#e6193e';
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 10, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Head + expressive white eye
        ctx.fillStyle = '#d91136';
        ctx.beginPath();
        ctx.arc(13, -4, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(14, -6);
        ctx.lineTo(21, -9);
        ctx.lineTo(19, -2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Particles
      s.particles = s.particles.filter((p) => p.life > 0.03);
      for (const p of s.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.04;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating pops
      s.pops = s.pops.filter((p) => p.life > 0.03);
      for (const p of s.pops) {
        p.y -= 1.2;
        p.life -= 0.025;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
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
  }, [highKey]);

  return (
    <div className="world-fullscreen select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={phase === 'playing' ? attachWeb : undefined}
        onPointerUp={releaseWeb}
        onPointerLeave={releaseWeb}
        className="w-full h-full block touch-none cursor-pointer"
      />

      {/* Top HUD */}
      <div className="fixed top-4 left-4 right-4 flex items-center justify-between gap-3 pointer-events-none z-10">
        <div className="flex items-center gap-2.5 bg-black/55 backdrop-blur-md border border-white/25 rounded-full px-4 py-2 font-mono-os text-xs font-bold tabular-nums">
          <span className="text-[#ffd16f]">SCORE {score}</span>
          <span className="opacity-40">|</span>
          <span className="text-[#64e3ff]">x{combo}</span>
          <span className="opacity-40">|</span>
          <span className="text-white/75">BEST {best}</span>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="pointer-events-auto souvik-smallbtn bg-black/60 backdrop-blur-md px-4 py-2 text-[11px]"
        >
          ✕ EXIT WORLD
        </button>
      </div>

      {/* On-screen Swing hint when playing */}
      {phase === 'playing' && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 pointer-events-none font-mono-os text-[11px] font-bold tracking-[0.12em] text-white/75 bg-black/40 px-4 py-1.5 rounded-full border border-white/15">
          HOLD TAP / SPACE TO SWING · RELEASE TO FLY
        </div>
      )}

      {/* Ready / Game Over overlay */}
      {phase !== 'playing' && (
        <div className="fixed inset-0 bg-[#14020a]/65 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
          <span className="font-mono-os text-[11px] tracking-[0.2em] text-[#ffd16f] font-bold mb-2">
            EARTH-616 // FULL-SCREEN WORLD
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-white m-0">
            {phase === 'over' ? `FALL OUT! ${score} PTS` : 'PENDULUM WEB-SLINGER'}
          </h2>
          <p className="text-sm text-[#f7dce2] max-w-md mt-2.5 mb-6">
            Hold click, touch, or Space to latch onto glowing skyline anchors. Swing with real momentum and launch through golden rings!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={resetAndPlay} className="btn-glow-gold px-7 py-3 text-xs">
              {phase === 'over' ? 'SWING AGAIN ↻' : 'LAUNCH WORLD ⚡'}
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
