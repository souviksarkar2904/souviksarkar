import { useEffect, useRef, useState } from 'react';
import { soundFx } from '../../utils/soundFx';

interface WorldProps {
  highKey: string;
  onExit: () => void;
}

interface Obstacle { y: number; side: 'left' | 'right'; h: number; kind: 'laser' | 'ac' }
interface Shard { y: number; side: 'left' | 'right'; got: boolean }

export function WallCrawlWorld({ highKey, onExit }: WorldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [meters, setMeters] = useState(0);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(highKey)) || 0);

  const sRef = useRef({
    phase: 'ready' as 'ready' | 'playing' | 'over',
    side: 'left' as 'left' | 'right',
    xPct: 0.22,
    speed: 5.5,
    meters: 0,
    frame: 0,
    obstacles: [] as Obstacle[],
    shards: [] as Shard[],
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; color: string }[],
  });

  const zipSide = () => {
    const s = sRef.current;
    if (s.phase !== 'playing') {
      startGame();
      return;
    }
    s.side = s.side === 'left' ? 'right' : 'left';
    soundFx.play('thwip');
  };

  const startGame = () => {
    const s = sRef.current;
    s.phase = 'playing';
    s.side = 'left';
    s.xPct = 0.22;
    s.speed = 5.6;
    s.meters = 0;
    s.frame = 0;
    s.obstacles = [];
    s.shards = [];
    s.particles = [];
    setMeters(0);
    setPhase('playing');
    soundFx.play('portal');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd') {
        e.preventDefault();
        if (sRef.current.phase !== 'playing') startGame();
        else if (e.key === 'ArrowLeft' || e.key === 'a') { sRef.current.side = 'left'; soundFx.play('thwip'); }
        else if (e.key === 'ArrowRight' || e.key === 'd') { sRef.current.side = 'right'; soundFx.play('thwip'); }
        else zipSide();
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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
      const s = sRef.current;
      s.frame += 1;

      const corridorW = Math.min(460, W * 0.72);
      const wallL = (W - corridorW) / 2;
      const wallR = wallL + corridorW;
      const heroY = H * 0.72;

      // Stratosphere gradient shifts as you climb higher
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, s.meters > 120 ? '#0c2766' : '#091130');
      sky.addColorStop(0.55, s.meters > 120 ? '#1b4fa8' : '#1b2768');
      sky.addColorStop(1, '#57113b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Rising speed lines
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      for (let i = 0; i < 14; i++) {
        const lx = (i * 97) % W;
        const ly = (s.frame * (s.phase === 'playing' ? s.speed * 1.8 : 2) + i * 110) % (H + 120) - 60;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ly + 42);
        ctx.stroke();
      }

      // Towering glass walls
      ctx.fillStyle = '#0d142c';
      ctx.fillRect(0, 0, wallL, H);
      ctx.fillRect(wallR, 0, W - wallR, H);
      ctx.fillStyle = '#64e3ff';
      ctx.fillRect(wallL - 3, 0, 3, H);
      ctx.fillRect(wallR, 0, 3, H);

      // Scrolling neon window strips
      const scroll = (s.frame * (s.phase === 'playing' ? s.speed : 2)) % 64;
      ctx.fillStyle = 'rgba(100, 227, 255, 0.2)';
      for (let wy = -64 + scroll; wy < H + 64; wy += 64) {
        ctx.fillRect(wallL - 28, wy, 18, 26);
        ctx.fillRect(wallR + 10, wy, 18, 26);
      }

      if (s.phase === 'playing') {
        s.speed = Math.min(12.5, 5.6 + s.meters * 0.02);
        if (s.frame % 6 === 0) {
          s.meters += 1;
          setMeters(s.meters);
        }

        const targetX = s.side === 'left' ? wallL + 22 : wallR - 22;
        const currentX = s.xPct * W;
        s.xPct = (currentX + (targetX - currentX) * 0.28) / W;

        // Spawn obstacles
        if (s.frame % Math.max(28, Math.floor(54 - s.speed * 1.6)) === 0) {
          const side: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
          s.obstacles.push({
            y: -60,
            side,
            h: 26,
            kind: Math.random() < 0.5 ? 'laser' : 'ac',
          });
          if (Math.random() < 0.5) {
            s.shards.push({
              y: -110,
              side: side === 'left' ? 'right' : 'left',
              got: false,
            });
          }
        }

        const hx = s.xPct * W;
        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          const o = s.obstacles[i];
          o.y += s.speed;
          if (o.y > H + 60) {
            s.obstacles.splice(i, 1);
            continue;
          }
          const ox = o.side === 'left' ? wallL + 36 : wallR - 36;
          if (Math.abs(o.y - heroY) < 22 && Math.abs(ox - hx) < 38) {
            s.phase = 'over';
            setPhase('over');
            soundFx.play('error');
            const nb = Math.max(s.meters, Number(localStorage.getItem(highKey)) || 0);
            localStorage.setItem(highKey, String(nb));
            setBest(nb);
          }
        }

        for (let i = s.shards.length - 1; i >= 0; i--) {
          const sh = s.shards[i];
          sh.y += s.speed;
          if (sh.y > H + 40) {
            s.shards.splice(i, 1);
            continue;
          }
          const sx = sh.side === 'left' ? wallL + 26 : wallR - 26;
          if (!sh.got && Math.hypot(sx - hx, sh.y - heroY) < 32) {
            sh.got = true;
            s.meters += 10;
            setMeters(s.meters);
            soundFx.play('score');
            for (let p = 0; p < 10; p++) {
              const a = Math.random() * Math.PI * 2;
              s.particles.push({
                x: sx,
                y: sh.y,
                vx: Math.cos(a) * 3.5,
                vy: Math.sin(a) * 3.5,
                life: 1,
                color: '#ffd16f',
              });
            }
          }
        }
      } else {
        s.xPct = (wallL + 22) / W;
      }

      // Draw obstacles
      for (const o of s.obstacles) {
        const w = 78;
        const ox = o.side === 'left' ? wallL : wallR - w;
        ctx.fillStyle = o.kind === 'laser' ? '#ff2a5c' : '#2a223a';
        ctx.fillRect(ox, o.y - o.h / 2, w, o.h);
        ctx.strokeStyle = o.kind === 'laser' ? '#ffd6e0' : '#64e3ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(ox, o.y - o.h / 2, w, o.h);
      }

      // Draw gold shards
      for (const sh of s.shards) {
        if (sh.got) continue;
        const sx = sh.side === 'left' ? wallL + 28 : wallR - 28;
        ctx.save();
        ctx.shadowColor = '#ffd16f';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#ffd16f';
        ctx.beginPath();
        ctx.moveTo(sx, sh.y - 12);
        ctx.lineTo(sx + 10, sh.y);
        ctx.lineTo(sx, sh.y + 12);
        ctx.lineTo(sx - 10, sh.y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Draw zip web line when crossing walls
      const hx = s.xPct * W;
      const targetWallX = s.side === 'left' ? wallL : wallR;
      if (Math.abs(hx - targetWallX) > 36) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(hx, heroY);
        ctx.lineTo(targetWallX, heroY - 36);
        ctx.stroke();
      }

      // Draw Spider-Hero
      ctx.save();
      ctx.fillStyle = '#e6193e';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, heroY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(hx + (s.side === 'left' ? 5 : -5), heroY - 3, 4.5, 2.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Particles
      s.particles = s.particles.filter((p) => p.life > 0.04);
      for (const p of s.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5 * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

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
        onPointerDown={zipSide}
        className="w-full h-full block touch-none cursor-pointer"
      />

      <div className="fixed top-4 left-4 right-4 flex items-center justify-between gap-3 z-10 pointer-events-none">
        <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md border border-white/25 rounded-full px-4 py-2 font-mono-os text-xs font-bold tabular-nums">
          <span className="text-[#64e3ff]">ALTITUDE {meters}m</span>
          <span className="opacity-40">|</span>
          <span className="text-[#ffd16f]">BEST {best}m</span>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="pointer-events-auto souvik-smallbtn bg-black/60 backdrop-blur-md px-4 py-2 text-[11px]"
        >
          ✕ EXIT WORLD
        </button>
      </div>

      {phase !== 'playing' && (
        <div className="fixed inset-0 bg-[#09102e]/72 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
          <span className="font-mono-os text-[11px] tracking-[0.2em] text-[#64e3ff] font-bold mb-2">
            EARTH-928 // FULL-SCREEN WORLD
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-white m-0">
            {phase === 'over' ? `ZAPPED AT ${meters}m` : 'SKYSCRAPER WALL-CRAWL'}
          </h2>
          <p className="text-sm text-[#d4ebff] max-w-md mt-2.5 mb-6">
            Tap anywhere (or Space / Left-Right arrows) to zip rapidly between glowing skyscraper walls and grab golden shards!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={startGame} className="btn-glow-cyan px-7 py-3 text-xs">
              {phase === 'over' ? 'CLIMB AGAIN ↻' : 'START CLIMB ⚡'}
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
