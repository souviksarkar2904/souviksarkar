import type { CSSProperties } from 'react';

interface SpiderWebProps {
  corner: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}

const CORNER_STYLES: Record<SpiderWebProps['corner'], CSSProperties> = {
  tl: { top: 44, left: -12 },
  tr: { top: 44, right: -12, transform: 'scaleX(-1)' },
  bl: { bottom: 26, left: -14, transform: 'scaleY(-1)' },
  br: { bottom: 26, right: -14, transform: 'scale(-1)' },
};

/** Ornate multi-layer animated Spider-Verse corner web with shimmering silk threads & glowing dew nodes */
export function SpiderWeb({ corner, className = '' }: SpiderWebProps) {
  return (
    <svg
      className={`souvik-web web-animated ${className}`}
      style={{ ...CORNER_STYLES[corner], width: 250, height: 250 }}
      viewBox="0 0 240 240"
      aria-hidden="true"
    >
      {/* Main radial anchor threads */}
      <g stroke="rgba(255,255,255,0.85)" strokeWidth="1.25" fill="none">
        <path d="M0 0L235 235" />
        <path d="M0 0L238 165" />
        <path d="M0 0L240 92" />
        <path d="M0 0L238 22" />
        <path d="M0 0L170 238" />
        <path d="M0 0L98 240" />
        <path d="M0 0L26 238" />
      </g>

      {/* Secondary sweeping web arcs */}
      <g stroke="rgba(255,244,246,0.72)" strokeWidth="1" fill="none">
        <path d="M22 4Q32 22 4 28" />
        <path d="M54 8Q66 36 46 56Q28 66 8 58" />
        <path d="M92 12Q106 52 78 86Q50 108 14 96" />
        <path d="M134 18Q148 70 112 118Q74 148 20 138" />
        <path d="M178 24Q192 92 146 154Q96 196 26 184" />
        <path d="M220 30Q234 114 180 190Q118 232 30 226" />
      </g>

      {/* Shimmering animated silk energy ring */}
      <path
        d="M114 15Q128 62 96 102Q62 128 18 118"
        fill="none"
        stroke="rgba(255,224,132,0.9)"
        strokeWidth="1.4"
        className="web-shimmer-ring"
      />
      <path
        d="M158 22Q172 80 130 136Q86 172 24 162"
        fill="none"
        stroke="rgba(100,227,255,0.8)"
        strokeWidth="1.2"
        className="web-shimmer-ring"
        style={{ animationDelay: '-2.5s' }}
      />

      {/* Hanging extra silk strings dripping down */}
      <path d="M148 16Q152 68 146 98" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.9" />
      <path d="M62 136Q56 178 60 212" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.9" />

      {/* Glowing dewdrop sparkle nodes */}
      <circle cx="46" cy="56" r="2.2" fill="#ffd16f" className="dew-node" />
      <circle cx="112" cy="118" r="2.5" fill="#64e3ff" className="dew-node" style={{ animationDelay: '0.7s' }} />
      <circle cx="146" cy="154" r="2.4" fill="#ffffff" className="dew-node" style={{ animationDelay: '1.3s' }} />
      <circle cx="78" cy="86" r="2" fill="#ffd16f" className="dew-node" style={{ animationDelay: '1.9s' }} />
      <circle cx="180" cy="190" r="2.6" fill="#64e3ff" className="dew-node" style={{ animationDelay: '0.4s' }} />
    </svg>
  );
}

/** Cute hand-drawn Spider-Man doodle descending on a bouncing silk thread in the top-left corner web! */
export function SpiderManWebDoodle({ className = '' }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none select-none flex flex-col items-center spider-doodle-drop ${className}`}
      aria-hidden="true"
    >
      {/* Silk web line anchored to corner */}
      <div className="w-[1.8px] h-[52px] bg-gradient-to-b from-white via-white/90 to-[#ffd16f] shadow-[0_0_8px_rgba(255,255,255,0.65)]" />
      {/* Upside-down chibi Spider-Man comic doodle */}
      <svg width="64" height="72" viewBox="0 0 64 72" fill="none">
        {/* Little boots holding the web */}
        <path d="M27 2 C25 10, 31 12, 32 4" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="#d91136" />
        <path d="M37 2 C39 10, 33 12, 32 4" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="#d91136" />
        {/* Legs bent upward */}
        <path d="M26 10 L20 20 L27 28" stroke="#1b2a6b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M38 10 L44 20 L37 28" stroke="#1b2a6b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        {/* Cute torso */}
        <rect x="23" y="24" width="18" height="20" rx="8" fill="#e61a3f" stroke="#14040c" strokeWidth="1.8" />
        {/* Little spider chest doodle */}
        <circle cx="32" cy="34" r="2.2" fill="#14040c" />
        <path d="M28 32 L36 36 M36 32 L28 36" stroke="#14040c" strokeWidth="1.1" />
        {/* Arms waving / shooting peace sign */}
        <path d="M23 30 L11 40" stroke="#e61a3f" strokeWidth="5" strokeLinecap="round" />
        <path d="M41 30 L52 38" stroke="#e61a3f" strokeWidth="5" strokeLinecap="round" />
        <circle cx="10" cy="41" r="3" fill="#e61a3f" stroke="#fff" strokeWidth="1" />
        <circle cx="53" cy="39" r="3" fill="#e61a3f" stroke="#fff" strokeWidth="1" />
        {/* Cute round upside-down Spider-Man head */}
        <circle cx="32" cy="54" r="13" fill="#e61a3f" stroke="#14040c" strokeWidth="2" />
        {/* Mask web lines */}
        <path d="M32 41 L32 67 M19 54 L45 54 M23 45 Q32 52 41 45 M23 63 Q32 56 41 63" stroke="#14040c" strokeWidth="0.9" opacity="0.6" />
        {/* Expressive big Spider-Verse white eyes */}
        <path d="M23 53 Q27 49 30 55 Q26 60 23 53 Z" fill="#ffffff" stroke="#14040c" strokeWidth="1.5" />
        <path d="M41 53 Q37 49 34 55 Q38 60 41 53 Z" fill="#ffffff" stroke="#14040c" strokeWidth="1.5" />
        {/* Tiny comic sparkle next to eye */}
        <path d="M51 50 L53 54 L57 55 L53 56 L51 60 L49 56 L45 55 L49 54 Z" fill="#ffd16f" />
      </svg>
    </div>
  );
}

/** Cute little crawling spider doodle on the bottom-right web */
export function SpiderCritterDoodle({ className = '' }: { className?: string }) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      aria-hidden="true"
      className={`pointer-events-none select-none anim-float ${className}`}
    >
      <g stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" fill="none">
        <path d="M16 18 L6 12 L3 17" />
        <path d="M15 22 L4 22 L2 28" />
        <path d="M16 26 L7 32 L5 38" />
        <path d="M28 18 L38 12 L41 17" />
        <path d="M29 22 L40 22 L42 28" />
        <path d="M28 26 L37 32 L39 38" />
      </g>
      <circle cx="22" cy="22" r="7.5" fill="#180512" stroke="#ffd16f" strokeWidth="1.8" />
      <circle cx="19.5" cy="20.5" r="2" fill="#64e3ff" />
      <circle cx="24.5" cy="20.5" r="2" fill="#64e3ff" />
      <path d="M19 25.5 Q22 28 25 25.5" stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function ComicSparkle({
  size = 24,
  color = '#ffc45e',
  className = '',
  style,
}: {
  size?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={style}
    >
      <path
        d="M16 1C17 11 21 15 31 16C21 17 17 21 16 31C15 21 11 17 1 16C11 15 15 11 16 1Z"
        fill={color}
      />
    </svg>
  );
}

export function ComicBurst({
  className = '',
  style,
  flip = false,
}: {
  className?: string;
  style?: CSSProperties;
  flip?: boolean;
}) {
  return (
    <svg
      width="92"
      height="68"
      viewBox="0 0 92 68"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, ...style }}
    >
      <path
        d="M6 52 L16 26 L30 40 L44 12 L52 34 L74 22 L62 46 L86 52 L54 58"
        fill="rgba(255, 72, 102, 0.28)"
        stroke="#ff8da0"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 48 L22 31 L33 42 L44 21 L51 39 L68 29"
        fill="none"
        stroke="#ffd6db"
        strokeWidth="1"
        strokeLinejoin="round"
        opacity="0.7"
      />
    </svg>
  );
}

export function LightningZigzag({
  className = '',
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      width="44"
      height="58"
      viewBox="0 0 44 58"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={style}
    >
      <path
        d="M16 2 L4 32 L18 28 L12 56 L38 22 L22 25 L32 2 Z"
        fill="rgba(255, 86, 112, 0.34)"
        stroke="#ffb0bd"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WebStrandRibbon({
  className = '',
  flip = false,
  style,
}: {
  className?: string;
  flip?: boolean;
  style?: CSSProperties;
}) {
  return (
    <svg
      width="220"
      height="130"
      viewBox="0 0 220 130"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{
        transform: flip ? 'scaleX(-1)' : undefined,
        filter: 'drop-shadow(0 2px 6px rgba(255, 255, 255, 0.3))',
        ...style,
      }}
    >
      <path
        d="M0 10 C55 24, 92 84, 148 92 C192 98, 212 64, 186 52 C164 42, 134 64, 144 96 C154 122, 198 118, 220 108"
        fill="none"
        stroke="rgba(255, 255, 255, 0.85)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M2 16 C60 32, 96 90, 154 96 C198 100, 218 68, 192 56"
        fill="none"
        stroke="rgba(255, 220, 228, 0.55)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
