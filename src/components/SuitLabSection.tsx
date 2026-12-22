import { useRef, useState } from 'react';
import { UNIVERSE_LIST, UNIVERSE_THEMES, type UniverseId } from '../data/souvikData';
import { soundFx } from '../utils/soundFx';

interface SuitLabSectionProps {
  theme: UniverseId;
  onEquipSuit: (id: UniverseId) => void;
  onThwip: () => void;
}

const SFX_PADS = [
  { id: 'thwip', label: 'THWIP!', emoji: '🕸️', kind: 'thwip' as const },
  { id: 'venom', label: 'VENOM!', emoji: '⚡', kind: 'venom' as const },
  { id: 'sense', label: 'TINGLE', emoji: '🔔', kind: 'sense' as const },
  { id: 'portal', label: 'PORTAL', emoji: '🌀', kind: 'portal' as const },
  { id: 'bass', label: 'DROP', emoji: '💥', kind: 'bassdrop' as const },
];

export function SuitLabSection({ theme, onEquipSuit, onThwip }: SuitLabSectionProps) {
  const suit = UNIVERSE_THEMES[theme];
  const [beatOn, setBeatOn] = useState(false);
  const [scanKey, setScanKey] = useState(1);
  const [autoInspect, setAutoInspect] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);

  const handleEquip = (id: UniverseId) => {
    setImgFailed(false);
    setScanKey((k) => k + 1);
    onEquipSuit(id);
  };

  const toggleBeat = () => {
    const playing = soundFx.toggleLoFi();
    setBeatOn(playing);
  };

  const triggerRescan = () => {
    setScanKey((k) => k + 1);
    soundFx.play('sense');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current || !tiltRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 18;
    const rotX = (0.5 - py) * 14;
    tiltRef.current.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(circle at ${Math.round(px * 100)}% ${Math.round(py * 100)}%, rgba(255,255,255,0.24) 0%, transparent 56%)`;
      glareRef.current.style.opacity = '1';
    }
  };

  const handlePointerLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <section className="souvik-card reveal-fx no-print" id="suits">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT: Interactive 3D Holographic Suit Try-On Chamber */}
        <div className="lg:col-span-5 flex flex-col">
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="relative w-full aspect-[3/4] max-h-[560px] mx-auto rounded-[26px] overflow-hidden border border-white/25 bg-[#0a040c] shadow-[0_26px_64px_rgba(0,0,0,0.68)] select-none"
            style={{
              boxShadow: `0 26px 64px rgba(0,0,0,0.68), 0 0 42px ${suit.suitAura.replace('0.7', '0.32').replace('0.72', '0.34').replace('0.65', '0.3')}`,
            }}
          >
            {/* Volumetric Chamber Backlight */}
            <div
              className="absolute inset-0 pointer-events-none transition-all duration-500"
              style={{
                background: `radial-gradient(ellipse at 50% 38%, ${suit.suitAura} 0%, rgba(16,6,22,0.72) 52%, #070309 92%)`,
              }}
            />

            {/* Subtle Cyber Grid Floor & Wall Texture */}
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
                maskImage: 'radial-gradient(ellipse at 50% 50%, #000 18%, transparent 78%)',
                WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, #000 18%, transparent 78%)',
              }}
            />

            {/* Interactive 3D Tilt Rig */}
            <div
              ref={tiltRef}
              className="relative w-full h-full flex items-center justify-center transition-transform duration-200 ease-out"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Iron-Spider Articulated Golden Mechanical Waldoes (SVG VFX Overlay) */}
              {theme === 'iron' && (
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none z-[2] opacity-95 drop-shadow-[0_0_16px_rgba(255,200,72,0.8)]"
                  viewBox="0 0 360 480"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="waldoGold" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fff3b0" />
                      <stop offset="45%" stopColor="#f7b933" />
                      <stop offset="100%" stopColor="#9c4b00" />
                    </linearGradient>
                  </defs>
                  <path d="M136 186 L68 122 L28 198 L44 268" fill="none" stroke="url(#waldoGold)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M142 162 L84 74 L24 96 L18 148" fill="none" stroke="url(#waldoGold)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M224 186 L292 122 L332 198 L316 268" fill="none" stroke="url(#waldoGold)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M218 162 L276 74 L336 96 L342 148" fill="none" stroke="url(#waldoGold)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                  {[
                    [68, 122], [28, 198], [84, 74], [24, 96],
                    [292, 122], [332, 198], [276, 74], [336, 96],
                  ].map(([cx, cy], idx) => (
                    <circle key={idx} cx={cx} cy={cy} r="5.5" fill="#fff6cc" stroke="#6b2b00" strokeWidth="1.5" />
                  ))}
                </svg>
              )}

              {/* Photorealistic 3D Spider-Suit Dummy Render */}
              <div className="relative w-full h-full suit-idle-float flex items-center justify-center z-[3]">
                {!imgFailed ? (
                  <img
                    key={`${suit.id}-${scanKey}`}
                    src={suit.suitImage}
                    alt={`${suit.label} 3D Armored Suit Mannequin`}
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-top transition-all duration-500"
                    style={{
                      filter: `${suit.suitFilter} ${autoInspect ? 'brightness(1.12) contrast(1.08)' : ''}`,
                      maskImage: 'linear-gradient(180deg, #000 0%, #000 84%, transparent 100%)',
                      WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 84%, transparent 100%)',
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-6">
                    <span className="text-7xl drop-shadow-[0_0_24px_rgba(255,255,255,0.6)]">
                      {suit.emoji}
                    </span>
                    <span className="font-comic text-2xl tracking-wider text-white mt-3">
                      {suit.suitName}
                    </span>
                  </div>
                )}
              </div>

              {/* Venom Noir Crackling Bio-Electric Lightning Overlay */}
              {theme === 'noir' && (
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none z-[4] venom-flicker drop-shadow-[0_0_12px_#64e3ff]"
                  viewBox="0 0 360 480"
                  aria-hidden="true"
                >
                  <path d="M108 118 L138 164 L118 192 L162 246 L140 278" fill="none" stroke="#8cf0ff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M258 148 L226 196 L248 228 L204 294" fill="none" stroke="#64e3ff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M180 86 L196 130 L176 154 L198 196" fill="none" stroke="#e4fbff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}

              {/* Rotating 3D Holographic Floor Pedestal Ring */}
              <div
                className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 w-[78%] h-[110px] z-[4]"
                style={{ perspective: '420px' }}
                aria-hidden="true"
              >
                <div
                  className="holo-pedestal-ring w-full h-full rounded-full border-2 border-dashed"
                  style={{
                    borderColor: suit.accentHex,
                    boxShadow: `0 0 28px ${suit.suitAura}, inset 0 0 22px ${suit.suitAura}`,
                  }}
                />
              </div>

              {/* Specular Glare Reflection */}
              <div
                ref={glareRef}
                className="absolute inset-0 pointer-events-none z-[5] opacity-0 transition-opacity duration-200 mix-blend-screen"
              />
            </div>

            {/* Vertical Holographic Scanline Beam (re-runs on every suit swap) */}
            <div
              key={scanKey}
              className="scan-beam-active absolute left-0 right-0 h-[18px] pointer-events-none z-[6]"
              style={{
                background: `linear-gradient(180deg, transparent, ${suit.accentHex}, #ffffff, ${suit.accentHex}, transparent)`,
                boxShadow: `0 0 26px ${suit.accentHex}`,
              }}
              aria-hidden="true"
            />

            {/* Vignette Frame */}
            <div
              className="absolute inset-0 pointer-events-none z-[6]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 18%, transparent 72%, rgba(8,2,10,0.92) 100%)',
              }}
              aria-hidden="true"
            />

            {/* Top HUD Bar */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-[7] pointer-events-none">
              <span
                className="font-mono-os text-[9px] font-bold tracking-[0.14em] px-2.5 py-1 rounded-full border bg-black/55 backdrop-blur-md"
                style={{ borderColor: `${suit.accentHex}99`, color: '#fff' }}
              >
                {suit.earth} // 3D VAULT
              </span>
              <span className="font-mono-os text-[8.5px] font-bold tracking-[0.1em] px-2 py-1 rounded-full bg-black/55 text-[#8cf0ff] border border-white/20 backdrop-blur-md">
                MOVE TO TILT
              </span>
            </div>

            {/* Bottom Chamber Label */}
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 z-[7]">
              <div className="min-w-0">
                <span className="block font-mono-os text-[9px] font-bold tracking-[0.14em] text-[var(--gold)]">
                  EQUIPPED MANNEQUIN
                </span>
                <strong className="block font-comic text-2xl text-white leading-none tracking-wider truncate mt-0.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                  {suit.emoji} {suit.suitName}
                </strong>
              </div>

              <button
                type="button"
                onClick={triggerRescan}
                className="souvik-smallbtn souvik-smallbtn-active shrink-0"
                title="Run holographic suit scan"
              >
                SCAN ✦
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Suit Info, 3D Wardrobe Selector & SFX Console */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-5">
          {/* Active Suit Spec Card */}
          <div className="souvik-mini p-4 border-white/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono-os text-[9.5px] font-bold tracking-[0.14em] text-[var(--gold)]">
                  {suit.earth} // ARMOR SPECS
                </span>
                <h2 className="font-comic text-3xl text-white m-0 mt-0.5 leading-none tracking-wider">
                  {suit.emoji} {suit.label}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAutoInspect((p) => !p);
                  soundFx.play('click');
                }}
                className={`souvik-smallbtn ${autoInspect ? 'souvik-smallbtn-active' : ''}`}
              >
                💡 STUDIO LIGHT: {autoInspect ? 'BOOST' : 'AUTO'}
              </button>
            </div>

            <p className="text-[12px] text-[var(--muted)] m-0 mt-2 leading-relaxed">
              {suit.lore}
            </p>

            <div className="inline-flex items-center gap-2 mt-2.5 px-3 py-1 rounded-full bg-black/35 border border-white/15 text-[10.5px] font-bold text-[#e7f8ff]">
              <span className="text-[var(--gold)]">ABILITY:</span>
              <span>{suit.ability}</span>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-white/10">
              {(
                [
                  ['AGILITY', suit.stats.agility, '#64e3ff'],
                  ['POWER', suit.stats.power, '#ffd16f'],
                  ['TECH', suit.stats.tech, '#38e38c'],
                ] as const
              ).map(([label, val, col]) => (
                <div key={label}>
                  <div className="flex justify-between font-mono-os text-[9px] font-bold text-white/85 tabular-nums">
                    <span>{label}</span>
                    <span style={{ color: col }}>{val}</span>
                  </div>
                  <div className="souvik-meter">
                    <i style={{ width: `${val}%`, background: col }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6-Suit Wardrobe Grid with Real 3D Preview Thumbnails */}
          <div>
            <span className="block font-mono-os text-[9.5px] font-bold tracking-[0.14em] text-[var(--muted)] mb-2.5">
              EQUIP A 3D SPIDER-SUIT (CHANGES MANNEQUIN &amp; ENTIRE SITE THEME)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {UNIVERSE_LIST.map((u) => {
                const active = u.id === theme;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleEquip(u.id)}
                    className={`group p-2 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                      active
                        ? 'border-[var(--gold)] bg-white/[0.16] shadow-[0_0_22px_rgba(255,209,92,0.28)] scale-[1.01]'
                        : 'border-white/15 bg-white/[0.05] hover:bg-white/[0.12] hover:border-white/35'
                    }`}
                  >
                    <div
                      className="w-11 h-14 rounded-xl overflow-hidden border border-white/30 shrink-0 bg-black/50"
                      style={{
                        boxShadow: active ? `0 0 14px ${u.suitAura}` : undefined,
                      }}
                    >
                      <img
                        src={u.suitImage}
                        alt={u.label}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-110"
                        style={{ filter: u.suitFilter }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-extrabold text-white truncate">
                        {u.label}
                      </span>
                      <span
                        className="block font-mono-os text-[8.5px] font-bold truncate mt-0.5"
                        style={{ color: u.accentHex }}
                      >
                        {active ? 'EQUIPPED ✓' : u.earth}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Spider SFX Soundboard */}
          <div className="souvik-mini p-3.5 border-white/15 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {SFX_PADS.map((pad) => (
                <button
                  key={pad.id}
                  type="button"
                  onClick={() => {
                    soundFx.play(pad.kind);
                    if (pad.id === 'thwip') onThwip();
                  }}
                  className="souvik-smallbtn"
                >
                  {pad.emoji} {pad.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleBeat}
              className={`souvik-smallbtn ${beatOn ? 'souvik-smallbtn-active' : ''}`}
            >
              {beatOn ? '🎵 BEAT: ON' : '🎵 SPIDER BEAT'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
