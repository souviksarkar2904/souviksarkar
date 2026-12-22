import { useEffect, useRef, useState } from 'react';
import { soundFx } from '../utils/soundFx';

interface TouchFxLayerProps {
  enabled: boolean;
  comicMode: boolean;
  webBurstTrigger: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  color: string;
}

interface WebShot {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
}

interface WordPop {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

const COMIC_WORDS = ['THWIP!', 'POW!', 'ZAP!', 'SNAP!', 'WHOA!', 'BOOM!', 'ZING!'];
const WORD_COLORS = ['#ffd16f', '#64e3ff', '#ffffff', '#ff9ab0'];

const INTERACTIVE_SELECTOR = 'button, a, [role="button"], [role="tab"], input[type="submit"]';

export function TouchFxLayer({ enabled, comicMode, webBurstTrigger }: TouchFxLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const webShotsRef = useRef<WebShot[]>([]);
  const wordIdRef = useRef(0);
  const [wordPops, setWordPops] = useState<WordPop[]>([]);

  const spawnWord = (x: number, y: number, forced?: string) => {
    const id = ++wordIdRef.current;
    const text = forced ?? COMIC_WORDS[Math.floor(Math.random() * COMIC_WORDS.length)];
    const color = WORD_COLORS[Math.floor(Math.random() * WORD_COLORS.length)];
    setWordPops((prev) => [...prev.slice(-5), { id, x, y, text, color }]);
    window.setTimeout(() => {
      setWordPops((prev) => prev.filter((item) => item.id !== id));
    }, 880);
  };

  // Dramatic corner-to-center web burst when triggered manually (Thwip Physics button)
  useEffect(() => {
    if (webBurstTrigger === 0) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const origins = [
      { x: 0, y: 0 },
      { x: w, y: 0 },
      { x: 0, y: h },
      { x: w, y: h },
    ];
    const targetX = w / 2 + (Math.random() - 0.5) * 140;
    const targetY = h * 0.34 + (Math.random() - 0.5) * 90;
    origins.forEach((o) => {
      webShotsRef.current.push({
        x1: o.x,
        y1: o.y,
        x2: targetX + (Math.random() - 0.5) * 36,
        y2: targetY + (Math.random() - 0.5) * 36,
        life: 1,
      });
    });
    ripplesRef.current.push({
      x: targetX,
      y: targetY,
      radius: 12,
      maxRadius: 145,
      life: 1,
      color: '#ffffff',
    });
    for (let i = 0; i < 24; i++) {
      const a = (Math.PI * 2 * i) / 24;
      const spd = 2.6 + Math.random() * 4.2;
      particlesRef.current.push({
        x: targetX,
        y: targetY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2.5 + Math.random() * 2.5,
        life: 1,
        maxLife: 1,
        color: i % 2 === 0 ? '#ffd16f' : '#64e3ff',
      });
    }
    spawnWord(targetX, targetY, 'THWIP!');
    soundFx.play('thwip');
  }, [webBurstTrigger]);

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

    // Fire FX ONLY on deliberate clicks/taps of interactive buttons, links, and tabs!
    const onClick = (e: MouseEvent) => {
      if (!enabled) return;
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      if (!interactive) return;

      const rect = interactive.getBoundingClientRect();
      const x = e.clientX > 0 ? e.clientX : rect.left + rect.width / 2;
      const y = e.clientY > 0 ? e.clientY : rect.top + rect.height / 2;

      ripplesRef.current.push({
        x,
        y,
        radius: 6,
        maxRadius: comicMode ? 84 : 52,
        life: 1,
        color: comicMode ? '#ffd16f' : '#ffffff',
      });

      const count = comicMode ? 16 : 10;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 1.6 + Math.random() * 3.4;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 2.5,
          life: 1,
          maxLife: 1,
          color:
            i % 3 === 0 ? '#ffd16f' : i % 3 === 1 ? '#64e3ff' : '#ffffff',
        });
      }

      if (comicMode) {
        spawnWord(x, y);
        soundFx.play('thwip');
      }
    };

    window.addEventListener('click', onClick, true);

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Silk web shots
      webShotsRef.current = webShotsRef.current.filter((s) => s.life > 0.02);
      for (const s of webShotsRef.current) {
        ctx.save();
        ctx.globalAlpha = s.life * 0.85;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4 * s.life;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
        ctx.restore();
        s.life -= 0.028;
      }

      // Spider-web button ripples
      ripplesRef.current = ripplesRef.current.filter((r) => r.life > 0.02);
      for (const r of ripplesRef.current) {
        r.radius += (r.maxRadius - r.radius) * 0.16;
        r.life -= 0.04;
        ctx.save();
        ctx.globalAlpha = Math.max(0, r.life * 0.78);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6;
          ctx.beginPath();
          ctx.moveTo(r.x + Math.cos(a) * r.radius * 0.45, r.y + Math.sin(a) * r.radius * 0.45);
          ctx.lineTo(r.x + Math.cos(a) * r.radius * 1.12, r.y + Math.sin(a) * r.radius * 1.12);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Spark bursts
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0.02);
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= 0.036;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('click', onClick, true);
    };
  }, [enabled, comicMode]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-50"
        aria-hidden="true"
      />
      {wordPops.map((pop) => (
        <span
          key={pop.id}
          className="comic-word-pop font-comic"
          style={{ left: pop.x, top: pop.y, color: pop.color }}
          aria-hidden="true"
        >
          {pop.text}
        </span>
      ))}
    </>
  );
}
