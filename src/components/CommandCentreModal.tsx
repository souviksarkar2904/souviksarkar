import { useEffect, useState } from 'react';
import {
  ACHIEVEMENTS,
  UNIVERSE_LIST,
  type UniverseId,
} from '../data/souvikData';

export type AppSectionId =
  | 'home'
  | 'myworld'
  | 'worlds'
  | 'suits'
  | 'fun'
  | 'connect';

const NAV_ITEMS: { id: AppSectionId; label: string }[] = [
  { id: 'home', label: '🏠 Home' },
  { id: 'myworld', label: '🧬 My World' },
  { id: 'worlds', label: '🎮 Game Worlds' },
  { id: 'suits', label: '🕷️ 3D Suit Lab' },
  { id: 'fun', label: '😂 Fun Lab' },
  { id: 'connect', label: '📡 Connect With Me' },
];

interface CommandCentreModalProps {
  open: boolean;
  onClose: () => void;
  activeSection: AppSectionId;
  onNavigate: (section: AppSectionId) => void;
  theme: UniverseId;
  onSelectTheme: (theme: UniverseId) => void;
  fxEnabled: boolean;
  onToggleFx: () => void;
  touchFxEnabled: boolean;
  onToggleTouchFx: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  highContrast: boolean;
  onToggleContrast: () => void;
  unlockedCount: number;
}

export function CommandCentreModal({
  open,
  onClose,
  activeSection,
  onNavigate,
  theme,
  onSelectTheme,
  fxEnabled,
  onToggleFx,
  touchFxEnabled,
  onToggleTouchFx,
  soundEnabled,
  onToggleSound,
  highContrast,
  onToggleContrast,
  unlockedCount,
}: CommandCentreModalProps) {
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString());

  useEffect(() => {
    const update = () => setClock(new Date().toLocaleTimeString());
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center p-4"
      style={{
        background: 'rgba(16, 3, 11, 0.84)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command centre"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[460px] rounded-[24px] p-5 border border-white/25 max-h-[90vh] overflow-y-auto"
        style={{
          background: 'var(--modal-bg)',
          boxShadow: 'var(--shadow)',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-2">
          <h2 className="font-comic text-2xl tracking-wider m-0 text-white">
            🕷️ COMMAND CENTRE
          </h2>
          <button type="button" className="souvik-smallbtn" onClick={onClose}>
            CLOSE ✕
          </button>
        </div>

        <p className="font-mono-os text-[9.5px] tracking-[0.06em] text-[var(--muted)] mb-3">
          OPEN ANY SECTION · SWITCH SUIT · CTRL+K / /
        </p>

        <div className="grid grid-cols-2 gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeSection;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-2.5 rounded-[13px] border text-left text-[11.5px] font-extrabold transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[var(--gold)] bg-[var(--gold)]/20 text-[var(--gold)]'
                    : 'border-[var(--line)] bg-white/[0.06] hover:bg-white/[0.15] text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <h3 className="font-display text-[12px] font-extrabold tracking-[0.05em] mt-4 mb-2">
          CHOOSE YOUR SUIT UNIVERSE
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {UNIVERSE_LIST.map((u) => {
            const active = u.id === theme;
            return (
              <button
                key={u.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTheme(u.id)}
                className={`souvik-smallbtn ${active ? 'souvik-smallbtn-active' : ''}`}
              >
                {u.emoji} {u.label}
              </button>
            );
          })}
        </div>

        <h3 className="font-display text-[12px] font-extrabold tracking-[0.05em] mt-4 mb-2">
          ANIMATIONS &amp; AUDIO
        </h3>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            className={`souvik-smallbtn ${fxEnabled ? 'souvik-smallbtn-active' : ''}`}
            onClick={onToggleFx}
          >
            BG FX: {fxEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className={`souvik-smallbtn ${touchFxEnabled ? 'souvik-smallbtn-active' : ''}`}
            onClick={onToggleTouchFx}
          >
            BUTTON FX: {touchFxEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className={`souvik-smallbtn ${soundEnabled ? 'souvik-smallbtn-active' : ''}`}
            onClick={onToggleSound}
          >
            SFX: {soundEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className={`souvik-smallbtn ${highContrast ? 'souvik-smallbtn-active' : ''}`}
            onClick={onToggleContrast}
          >
            CONTRAST{highContrast ? ': ON' : ''}
          </button>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/10 font-mono-os text-[10px] text-[var(--muted)] tabular-nums">
          <span>LOCAL // {clock}</span>
          <span className="text-[var(--gold)]">
            🏆 {unlockedCount}/{ACHIEVEMENTS.length}
          </span>
        </div>
      </div>
    </div>
  );
}
