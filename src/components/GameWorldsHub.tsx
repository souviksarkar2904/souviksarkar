import { GAME_WORLDS, type GameWorldId } from '../data/souvikData';
import { soundFx } from '../utils/soundFx';

interface GameWorldsHubProps {
  onEnterWorld: (id: GameWorldId) => void;
}

export function GameWorldsHub({ onEnterWorld }: GameWorldsHubProps) {
  return (
    <section className="mt-8 reveal-fx no-print" id="worlds">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
        <div>
          <span className="font-mono-os text-[10px] font-bold tracking-[0.18em] text-[var(--gold)]">
            MULTIVERSE PORTALS // FULL-SCREEN WORLDS
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight m-0 mt-1 text-white">
            ENTER THE SPIDER-VERSE GAMES
          </h2>
        </div>
        <p className="text-[11.5px] text-[var(--muted)] m-0">
          Every portal opens a full-screen animated game world with saved high scores.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {GAME_WORLDS.map((world, idx) => {
          const best = Number(localStorage.getItem(world.highKey)) || 0;
          const isWide = idx === 0;
          return (
            <button
              key={world.id}
              type="button"
              onClick={() => {
                soundFx.play('portal');
                onEnterWorld(world.id);
              }}
              className={`world-card text-left p-0 cursor-pointer flex flex-col justify-between min-h-[215px] ${
                isWide ? 'lg:col-span-2' : ''
              }`}
              style={{ background: world.gradient }}
            >
              {/* Artwork backdrop when available */}
              {world.image && (
                <img
                  src={world.image}
                  alt={world.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-55 mix-blend-luminosity hover:opacity-75 transition-opacity"
                />
              )}

              {/* Subtle comic halftone dot texture */}
              <div
                className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                  backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)',
                  backgroundSize: '8px 8px',
                }}
              />

              {/* Readability scrim */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(16,2,10,0.18) 0%, rgba(12,2,8,0.88) 100%)',
                }}
              />

              <div className="relative z-10 p-5 flex items-center justify-between gap-2">
                <span className="font-mono-os text-[10px] font-bold tracking-[0.14em] text-white/90 bg-black/45 px-2.5 py-1 rounded-full border border-white/20">
                  {world.earthTag}
                </span>
                {best > 0 && (
                  <span
                    className="font-mono-os text-[10px] font-bold tabular-nums px-2.5 py-1 rounded-full bg-black/50 border border-white/20"
                    style={{ color: world.accent }}
                  >
                    BEST {best}
                  </span>
                )}
              </div>

              <div className="relative z-10 p-5 pt-0">
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white m-0 leading-tight">
                  {world.title}
                </h3>
                <p className="text-[12px] text-white/85 mt-1.5 mb-3 leading-snug max-w-md">
                  {world.subtitle}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-os text-[9.5px] font-bold text-white/75 tracking-wider">
                    {world.controls}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10.5px] font-extrabold tracking-wide border"
                    style={{
                      borderColor: world.accent,
                      color: '#fff',
                      background: 'rgba(0,0,0,0.45)',
                      boxShadow: `0 0 18px ${world.accent}55`,
                    }}
                  >
                    ENTER WORLD →
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
