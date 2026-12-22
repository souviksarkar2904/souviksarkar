import { useEffect, useRef } from 'react';

interface ComicBackdropProps {
  codeRain: boolean;
  fxEnabled: boolean;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  hue: 'gold' | 'cyan' | 'white';
}

export function ComicBackdrop({ codeRain, fxEnabled }: ComicBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    const embers: Ember[] = Array.from({ length: 34 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.25 - Math.random() * 0.55,
      r: 1.2 + Math.random() * 2.4,
      alpha: 0.16 + Math.random() * 0.45,
      hue: Math.random() < 0.45 ? 'gold' : Math.random() < 0.72 ? 'white' : 'cyan',
    }));

    const chars = '01SOUVIKTHWIP⚡✦#<>';
    const fontSize = 14;
    let columns = Math.floor(canvas.width / fontSize);
    let drops = Array.from({ length: columns }, () => Math.random() * -40);

    let rafId = 0;
    let frame = 0;

    const draw = () => {
      frame += 1;
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        resize();
        columns = Math.floor(canvas.width / fontSize);
        drops = Array.from({ length: columns }, () => Math.random() * -30);
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Subtle floating multiverse dust motes / sparks
      if (fxEnabled) {
        for (const e of embers) {
          e.x += e.vx;
          e.y += e.vy;
          if (e.y < -12) {
            e.y = canvas.height + 12;
            e.x = Math.random() * canvas.width;
          }
          if (e.x < -12) e.x = canvas.width + 12;
          if (e.x > canvas.width + 12) e.x = -12;

          const twinkle = 0.7 + Math.sin(frame * 0.04 + e.x * 0.02) * 0.3;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
          if (e.hue === 'gold') {
            ctx.fillStyle = `rgba(255, 206, 98, ${e.alpha * twinkle})`;
          } else if (e.hue === 'cyan') {
            ctx.fillStyle = `rgba(92, 226, 250, ${e.alpha * twinkle * 0.85})`;
          } else {
            ctx.fillStyle = `rgba(255, 240, 244, ${e.alpha * twinkle})`;
          }
          ctx.fill();
        }
      }

      // Optional Matrix / Code > Sleep rain overlay
      if (codeRain) {
        ctx.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
        for (let i = 0; i < columns; i++) {
          const text = chars[Math.floor(Math.random() * chars.length)];
          const x = i * fontSize;
          const y = drops[i] * fontSize;
          ctx.fillStyle =
            i % 5 === 0
              ? 'rgba(100, 230, 255, 0.36)'
              : 'rgba(255, 210, 120, 0.24)';
          ctx.fillText(text, x, y);

          if (y > canvas.height && Math.random() > 0.965) {
            drops[i] = 0;
          }
          drops[i] += 0.38;
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [codeRain, fxEnabled]);

  return (
    <>
      <div className="halftone-overlay" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-[1]"
        aria-hidden="true"
      />
    </>
  );
}
