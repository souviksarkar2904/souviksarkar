import { useEffect, useRef, useState } from 'react';
import { soundFx } from '../../utils/soundFx';

interface WorldProps {
  highKey: string;
  onExit: () => void;
}

interface Enemy { x: number; y: number; r: number; hp: number; speed: number; kind: 'drone' | 'heavy' }
interface Bolt { x: number; y: number; vx: number; vy: number; life: number }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; r: number }
interface Pop { x: number; y: number; text: string; life: number; color: string }

export function VenomArenaWorld({ highKey, onExit }: WorldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(100);
  const [venom, setVenom] = useState(50);
  const [wave, setWave] = useState(1);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(highKey)) || 0);

  const sRef = useRef({
    phase: 'ready' as 'ready' | 'playing' | 'over',
    px: 400,
    py: 300,
    hp: 100,
    venom: 50,
    score: 0,
    wave: 1,
    frame: 0,
    shake: 0,
    blastRadius: 0,
    blastAlpha: 0,
    keys: {} as Record<string, boolean>,
    enemies: [] as Enemy[],
    bolts: [] as Bolt[],
    particles: [] as Particle[],
    pops: [] as Pop[],
    targetPos: null as { x: number; y: number } | null,
  });

  const triggerVenomBlast = () => {
    const s = sRef.current;
    if (s.phase !== 'playing' || s.venom < 100) return;
    s.venom = 0;
    s.blastRadius = 18;
    s.blastAlpha = 1;
    s.shake = 18;
    setVenom(0);
    soundFx.play('venom');
    s.pops.push({ x: s.px, y: s.py - 32, text: 'VENOM BLAST!!', life: 1.2, color: '#64e3ff' });

    let killed = 0;
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      const e = s.enemies[i];
      if (Math.hypot(e.x - s.px, e.y - s.py) < 340) {
        killed += 1;
        for (let p = 0; p < 12; p++) {
          const a = Math.random() * Math.PI * 2;
          s.particles.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * (3 + Math.random() * 5),
            vy: Math.sin(a) * (3 + Math.random() * 5),
            life: 1,
            color: p % 2 === 0 ? '#64e3ff' : '#ffd16f',
            r: 4,
          });
        }
        s.enemies.splice(i, 1);
      }
    }
    if (killed > 0) {
      s.score += killed * 35;
      setScore(s.score);
    }
  };

  const startGame = () => {
    const s = sRef.current;
    s.phase = 'playing';
    s.px = window.innerWidth / 2;
    s.py = window.innerHeight / 2;
    s.hp = 100;
    s.venom = 60;
    s.score = 0;
    s.wave = 1;
    s.frame = 0;
    s.shake = 0;
    s.blastAlpha = 0;
    s.enemies = [];
    s.bolts = [];
    s.particles = [];
    s.pops = [];
    s.targetPos = null;
    setHp(100);
    setVenom(60);
    setScore(0);
    setWave(1);
    setPhase('playing');
    soundFx.play('portal');
  };

  const fireBolt = (tx: number, ty: number) => {
    const s = sRef.current;
    if (s.phase !== 'playing') return;
    const ang = Math.atan2(ty - s.py, tx - s.px);
    s.bolts.push({
      x: s.px,
      y: s.py,
      vx: Math.cos(ang) * 14,
      vy: Math.sin(ang) * 14,
      life: 1,
    });
    soundFx.play('thwip');
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      sRef.current.keys[e.key.toLowerCase()] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        triggerVenomBlast();
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    const up = (e: KeyboardEvent) => {
      sRef.current.keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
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
      const s = sRef.current;
      s.frame += 1;

      if (s.phase === 'playing') {
        // Keyboard movement
        let mx = 0;
        let my = 0;
        if (s.keys['w'] || s.keys['arrowup']) my -= 1;
        if (s.keys['s'] || s.keys['arrowdown']) my += 1;
        if (s.keys['a'] || s.keys['arrowleft']) mx -= 1;
        if (s.keys['d'] || s.keys['arrowright']) mx += 1;
        if (mx !== 0 || my !== 0) {
          const len = Math.hypot(mx, my);
          s.px += (mx / len) * 6.2;
          s.py += (my / len) * 6.2;
        } else if (s.targetPos) {
          const dx = s.targetPos.x - s.px;
          const dy = s.targetPos.y - s.py;
          const d = Math.hypot(dx, dy);
          if (d > 16) {
            s.px += (dx / d) * 3.8;
            s.py += (dy / d) * 3.8;
          }
        }
        s.px = Math.max(24, Math.min(W - 24, s.px));
        s.py = Math.max(24, Math.min(H - 24, s.py));

        // Passive venom recharge
        if (s.frame % 10 === 0 && s.venom < 100) {
          s.venom = Math.min(100, s.venom + 1);
          setVenom(s.venom);
        }

        // Wave scaling
        const nextWave = 1 + Math.floor(s.score / 220);
        if (nextWave > s.wave) {
          s.wave = nextWave;
          setWave(nextWave);
          s.pops.push({ x: W / 2, y: H * 0.25, text: `WAVE ${nextWave}!`, life: 1.4, color: '#ffd16f' });
          soundFx.play('win');
        }

        // Spawn drones
        const spawnEvery = Math.max(24, 58 - s.wave * 5);
        if (s.frame % spawnEvery === 0 && s.enemies.length < 18) {
          const edge = Math.floor(Math.random() * 4);
          let ex = 0;
          let ey = 0;
          if (edge === 0) { ex = Math.random() * W; ey = -26; }
          else if (edge === 1) { ex = W + 26; ey = Math.random() * H; }
          else if (edge === 2) { ex = Math.random() * W; ey = H + 26; }
          else { ex = -26; ey = Math.random() * H; }

          const isHeavy = Math.random() < 0.22 && s.wave >= 2;
          s.enemies.push({
            x: ex,
            y: ey,
            r: isHeavy ? 22 : 15,
            hp: isHeavy ? 2 : 1,
            speed: isHeavy ? 1.7 + s.wave * 0.14 : 2.3 + s.wave * 0.2,
            kind: isHeavy ? 'heavy' : 'drone',
          });
        }

        // Update bolts
        for (let i = s.bolts.length - 1; i >= 0; i--) {
          const b = s.bolts[i];
          b.x += b.vx;
          b.y += b.vy;
          b.life -= 0.015;
          if (b.life <= 0 || b.x < -30 || b.x > W + 30 || b.y < -30 || b.y > H + 30) {
            s.bolts.splice(i, 1);
            continue;
          }
          for (let j = s.enemies.length - 1; j >= 0; j--) {
            const e = s.enemies[j];
            if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 8) {
              e.hp -= 1;
              s.bolts.splice(i, 1);
              if (e.hp <= 0) {
                s.enemies.splice(j, 1);
                s.score += e.kind === 'heavy' ? 40 : 20;
                s.venom = Math.min(100, s.venom + 10);
                s.shake = 5;
                setScore(s.score);
                setVenom(s.venom);
                soundFx.play('zap');
                s.pops.push({
                  x: e.x,
                  y: e.y,
                  text: e.kind === 'heavy' ? 'K.O. +40' : 'ZAP +20',
                  life: 0.9,
                  color: e.kind === 'heavy' ? '#ffd16f' : '#64e3ff',
                });
                for (let p = 0; p < 10; p++) {
                  const a = Math.random() * Math.PI * 2;
                  s.particles.push({
                    x: e.x,
                    y: e.y,
                    vx: Math.cos(a) * (2 + Math.random() * 4),
                    vy: Math.sin(a) * (2 + Math.random() * 4),
                    life: 1,
                    color: p % 2 === 0 ? '#ff4f7a' : '#64e3ff',
                    r: 3,
                  });
                }
              }
              break;
            }
          }
        }

        // Update enemies
        for (let i = s.enemies.length - 1; i >= 0; i--) {
          const e = s.enemies[i];
          const ang = Math.atan2(s.py - e.y, s.px - e.x);
          e.x += Math.cos(ang) * e.speed;
          e.y += Math.sin(ang) * e.speed;

          if (Math.hypot(s.px - e.x, s.py - e.y) < e.r + 16) {
            s.enemies.splice(i, 1);
            s.hp = Math.max(0, s.hp - 18);
            s.shake = 14;
            setHp(s.hp);
            soundFx.play('error');
            s.pops.push({ x: s.px, y: s.py - 20, text: '-18 HP', life: 0.9, color: '#ff5277' });
            if (s.hp <= 0) {
              s.phase = 'over';
              setPhase('over');
              const nb = Math.max(s.score, Number(localStorage.getItem(highKey)) || 0);
              localStorage.setItem(highKey, String(nb));
              setBest(nb);
            }
          }
        }
      }

      // Draw deep Spider-Verse rooftop hex arena
      const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, Math.max(W, H) * 0.72);
      bg.addColorStop(0, '#3a0e4d');
      bg.addColorStop(0.6, '#140b29');
      bg.addColorStop(1, '#080412');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Arena grid
      ctx.strokeStyle = 'rgba(100, 227, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 64) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 64) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      const sx = s.shake > 0.2 ? (Math.random() - 0.5) * s.shake : 0;
      const sy = s.shake > 0.2 ? (Math.random() - 0.5) * s.shake : 0;
      s.shake *= 0.85;

      ctx.save();
      ctx.translate(sx, sy);

      // Expanding Venom Blast shockwave
      if (s.blastAlpha > 0.02) {
        s.blastRadius += 22;
        s.blastAlpha -= 0.036;
        ctx.save();
        ctx.globalAlpha = s.blastAlpha;
        ctx.strokeStyle = '#64e3ff';
        ctx.lineWidth = 10;
        ctx.shadowColor = '#64e3ff';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(s.px, s.py, s.blastRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffd16f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(s.px, s.py, s.blastRadius * 0.78, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw web bolts
      for (const b of s.bolts) {
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = '#64e3ff';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 1.4, b.y - b.vy * 1.4);
        ctx.stroke();
        ctx.restore();
      }

      // Draw enemies
      for (const e of s.enemies) {
        ctx.save();
        ctx.fillStyle = e.kind === 'heavy' ? '#ff2a5f' : '#24143e';
        ctx.strokeStyle = e.kind === 'heavy' ? '#ffd16f' : '#64e3ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glowing eye
        ctx.fillStyle = e.kind === 'heavy' ? '#ffd16f' : '#ff3a66';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Spider-Hero
      if (s.phase === 'playing') {
        ctx.save();
        ctx.shadowColor = s.venom >= 100 ? '#64e3ff' : '#ff3058';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#18102e';
        ctx.strokeStyle = s.venom >= 100 ? '#64e3ff' : '#ff3058';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(s.px, s.py, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Eyes
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(s.px - 9, s.py - 3);
        ctx.lineTo(s.px - 2, s.py - 1);
        ctx.lineTo(s.px - 7, s.py + 5);
        ctx.closePath();
        ctx.moveTo(s.px + 9, s.py - 3);
        ctx.lineTo(s.px + 2, s.py - 1);
        ctx.lineTo(s.px + 7, s.py + 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Particles
      s.particles = s.particles.filter((p) => p.life > 0.04);
      for (const p of s.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.045;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Pop text
      s.pops = s.pops.filter((p) => p.life > 0.03);
      for (const p of s.pops) {
        p.y -= 1.1;
        p.life -= 0.03;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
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
        onPointerDown={(e) => {
          sRef.current.targetPos = { x: e.clientX, y: e.clientY };
          fireBolt(e.clientX, e.clientY);
        }}
        className="w-full h-full block touch-none cursor-crosshair"
      />

      {/* Top HUD */}
      <div className="fixed top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 z-10 pointer-events-none">
        <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md border border-white/25 rounded-full px-4 py-2 font-mono-os text-xs font-bold tabular-nums">
          <span className="text-[#ffd16f]">SCORE {score}</span>
          <span className="text-[#64e3ff]">W{wave}</span>
          <span className="text-[#ff6b85]">HP {hp}</span>
          <span className="text-white/70">BEST {best}</span>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="pointer-events-auto souvik-smallbtn bg-black/60 backdrop-blur-md px-4 py-2 text-[11px]"
        >
          ✕ EXIT WORLD
        </button>
      </div>

      {/* Bottom Venom Blast trigger */}
      {phase === 'playing' && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3">
          <button
            type="button"
            onClick={triggerVenomBlast}
            disabled={venom < 100}
            className={`px-6 py-2.5 rounded-full font-display font-extrabold text-xs tracking-wider border transition-all cursor-pointer ${
              venom >= 100
                ? 'btn-glow-cyan animate-pulse'
                : 'bg-black/60 border-white/20 text-white/60 cursor-not-allowed'
            }`}
          >
            {venom >= 100 ? '⚡ UNLEASH VENOM BLAST (SPACE)' : `VENOM ${venom}%`}
          </button>
        </div>
      )}

      {phase !== 'playing' && (
        <div className="fixed inset-0 bg-[#0d041a]/70 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
          <span className="font-mono-os text-[11px] tracking-[0.2em] text-[#64e3ff] font-bold mb-2">
            EARTH-1610 // FULL-SCREEN WORLD
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-white m-0">
            {phase === 'over' ? `ARENA OVER · ${score} PTS` : 'VENOM-STRIKE ARENA'}
          </h2>
          <p className="text-sm text-[#d6e9ff] max-w-md mt-2.5 mb-6">
            Tap anywhere to fire rapid web-bolts and guide your hero (or use WASD / Arrows). Charge 100% Venom to shatter the entire arena!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={startGame} className="btn-glow-cyan px-7 py-3 text-xs">
              {phase === 'over' ? 'RETRY ARENA ↻' : 'ENTER ARENA ⚡'}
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
