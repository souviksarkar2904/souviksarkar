import { useEffect, useState } from 'react';
import { soundFx } from '../utils/soundFx';

interface LifeProfile {
  name: string;
  alias: string;
  earth: string;
  bio: string;
  school: string;
  roots: string;
  favorites: {
    hero: string;
    music: string;
    food: string;
    hobby: string;
    dreamPlace: string;
    superpower: string;
  };
  tags: string[];
  goals: { id: number; text: string; done: boolean }[];
}

const STORAGE_KEY = 'souvik-my-world-profile';

const DEFAULT_PROFILE: LifeProfile = {
  name: 'Souvik Sarkar',
  alias: 'The Web-Coder of Alipurduar',
  earth: 'EARTH-2904',
  bio: 'Class X fun-lover at PM SHRI Jawahar Navodaya Vidyalaya, Barobisha, Alipurduar. Spider-Verse dreamer, creative coder & multiverse builder straight from Birpara village, Alipurduar!',
  school: 'PM SHRI Jawahar Navodaya Vidyalaya, Barobisha, Alipurduar · Class X',
  roots: 'Birpara (Village) · Block & District Alipurduar',
  favorites: {
    hero: 'Spider-Man (Into the Spider-Verse) 🕷️',
    music: 'Night-Drive Lo-Fi & Synthwave 🎧',
    food: 'Spicy Momos & Cold Coffee ☕',
    hobby: 'Coding, Gaming, Doodling & VFX 💻',
    dreamPlace: 'Tokyo Neon Skyline / Swiss Alps 🗻',
    superpower: 'Web-Swinging + Infinite Vibes ⚡',
  },
  tags: [
    '🌿 Birpara · Alipurduar',
    '🏫 PM SHRI JNV Barobisha',
    '📘 Class X',
    '🕷️ Spidey Fan',
    '💻 Creative Coder',
    '🚀 Big Dreamer',
  ],
  goals: [
    { id: 1, text: 'Build the coolest Spider-Verse multiverse website', done: true },
    { id: 2, text: 'Level up 3D web design, shaders & VFX', done: false },
    { id: 3, text: 'Beat all 5 Spider-Verse Arcade high scores', done: false },
    { id: 4, text: 'Travel across epic mountains with friends', done: false },
  ],
};

const TIMELINE = [
  { era: 'VILLAGE', place: 'Birpara', desc: 'Where the origin story started — North Bengal roots & childhood energy. 🌱' },
  { era: 'BLOCK', place: 'Alipurduar Block', desc: 'Growing up surrounded by emerald skies, chaos & unforgettable memories. 🍃' },
  { era: 'DISTRICT', place: 'Alipurduar District', desc: 'Bigger dreams, creative ideas, discovering tech & Spider-Verse vibes. ⚡' },
  { era: 'SCHOOL', place: 'PM SHRI JNV Barobisha', desc: 'Class X student by day, Spider-Verse creator & web-slinger by night. 🕷️' },
];

export function MyWorldSection() {
  const [profile, setProfile] = useState<LifeProfile>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return saved ? { ...DEFAULT_PROFILE, ...saved } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [editing, setEditing] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [newGoal, setNewGoal] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  const updateField = <K extends keyof LifeProfile>(key: K, val: LifeProfile[K]) => {
    setProfile((prev) => ({ ...prev, [key]: val }));
  };

  const updateFav = (key: keyof LifeProfile['favorites'], val: string) => {
    setProfile((prev) => ({ ...prev, favorites: { ...prev.favorites, [key]: val } }));
  };

  const addTag = (e: React.FormEvent) => {
    e.preventDefault();
    const t = newTag.trim();
    if (!t) return;
    setProfile((prev) => ({ ...prev, tags: [...prev.tags, t] }));
    setNewTag('');
    soundFx.play('click');
  };

  const removeTag = (idx: number) => {
    setProfile((prev) => ({ ...prev, tags: prev.tags.filter((_, i) => i !== idx) }));
    soundFx.play('flip');
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const g = newGoal.trim();
    if (!g) return;
    setProfile((prev) => ({
      ...prev,
      goals: [{ id: Date.now(), text: g, done: false }, ...prev.goals],
    }));
    setNewGoal('');
    soundFx.play('score');
  };

  const toggleGoal = (id: number) => {
    setProfile((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)),
    }));
    soundFx.play('click');
  };

  const deleteGoal = (id: number) => {
    setProfile((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
    }));
  };

  const resetDefault = () => {
    setProfile(DEFAULT_PROFILE);
    setEditing(false);
    soundFx.play('click');
  };

  return (
    <div className="space-y-4 section-view">
      {/* Identity Hero Card */}
      <div className="souvik-card relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-[var(--gold)] shadow-[0_0_26px_rgba(255,196,94,0.35)] shrink-0">
              <img
                src="/src/assets/images/spider_emblem_badge_1797720871313.jpg"
                alt="Souvik Emblem"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0">
              <span className="font-mono-os text-[10px] font-bold tracking-[0.16em] text-[var(--gold)]">
                {profile.earth} // PERSONAL DOSSIER
              </span>
              <h2 className="font-comic text-3xl sm:text-4xl text-white m-0 leading-none mt-1">
                {profile.name}
              </h2>
              <p className="font-marker text-[13px] text-[var(--cyan)] m-0 mt-1">
                &ldquo;{profile.alias}&rdquo;
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditing((p) => !p);
                soundFx.play('click');
              }}
              className={editing ? 'btn-glow-gold' : 'btn-glow-cyan'}
            >
              {editing ? '✓ SAVE & VIEW' : '✏️ EDIT MY INFO'}
            </button>
            {editing && (
              <button type="button" onClick={resetDefault} className="souvik-smallbtn">
                RESET
              </button>
            )}
          </div>
        </div>

        {/* Editable Bio */}
        {editing ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10">
            <label className="block text-[10px] font-mono-os text-[var(--muted)]">
              NAME
              <input
                value={profile.name}
                onChange={(e) => updateField('name', e.target.value)}
                className="mt-1 w-full rounded-xl px-3 py-2 bg-black/30 border border-white/25 text-white text-xs"
              />
            </label>
            <label className="block text-[10px] font-mono-os text-[var(--muted)]">
              HERO ALIAS
              <input
                value={profile.alias}
                onChange={(e) => updateField('alias', e.target.value)}
                className="mt-1 w-full rounded-xl px-3 py-2 bg-black/30 border border-white/25 text-white text-xs"
              />
            </label>
            <label className="block text-[10px] font-mono-os text-[var(--muted)] md:col-span-2">
              MY STORY / BIO
              <textarea
                rows={2}
                value={profile.bio}
                onChange={(e) => updateField('bio', e.target.value)}
                className="mt-1 w-full rounded-xl px-3 py-2 bg-black/30 border border-white/25 text-white text-xs"
              />
            </label>
            <label className="block text-[10px] font-mono-os text-[var(--muted)]">
              SCHOOL / CLASS
              <input
                value={profile.school}
                onChange={(e) => updateField('school', e.target.value)}
                className="mt-1 w-full rounded-xl px-3 py-2 bg-black/30 border border-white/25 text-white text-xs"
              />
            </label>
            <label className="block text-[10px] font-mono-os text-[var(--muted)]">
              THE ROOTS
              <input
                value={profile.roots}
                onChange={(e) => updateField('roots', e.target.value)}
                className="mt-1 w-full rounded-xl px-3 py-2 bg-black/30 border border-white/25 text-white text-xs"
              />
            </label>
          </div>
        ) : (
          <div className="mt-4 pt-3 border-t border-white/10 space-y-3">
            <p className="text-[13px] leading-relaxed text-[#f8e7ea] m-0">{profile.bio}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="souvik-mini">
                <span className="block font-mono-os text-[9px] font-bold text-[var(--gold)] mb-0.5">
                  SCHOOL &amp; CLASS
                </span>
                <span className="block text-[12px] font-semibold text-white leading-snug">
                  {profile.school}
                </span>
              </div>
              <div className="souvik-mini">
                <span className="block font-mono-os text-[9px] font-bold text-[var(--cyan)] mb-0.5">
                  VILLAGE · BLOCK · DISTRICT
                </span>
                <span className="block text-[12px] font-semibold text-white leading-snug">
                  {profile.roots}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.tags.map((tag, i) => (
                <span key={`${tag}-${i}`} className="hero-chip text-[11px]">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Origin Timeline + Favorites Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Timeline */}
        <section className="souvik-card">
          <h3 className="font-comic text-2xl text-[var(--gold)] m-0 mb-3">
            🗺️ ORIGIN TIMELINE
          </h3>
          <div className="space-y-2.5">
            {TIMELINE.map((step) => (
              <div key={step.place} className="souvik-mini flex items-start gap-3">
                <span className="font-mono-os text-[9px] font-bold text-[var(--cyan)] bg-white/10 px-2 py-1 rounded-md shrink-0 mt-0.5">
                  {step.era}
                </span>
                <div>
                  <strong className="block font-display text-[13px] text-white">
                    {step.place}
                  </strong>
                  <p className="text-[11px] text-[var(--muted)] m-0 mt-0.5 leading-snug">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Favorites Vault */}
        <section className="souvik-card">
          <h3 className="font-comic text-2xl text-[var(--cyan)] m-0 mb-3">
            ⭐ MY FAVOURITES VAULT
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(
              [
                ['hero', 'FAV HERO'],
                ['music', 'MUSIC VIBE'],
                ['food', 'COMFORT FOOD'],
                ['hobby', 'HOBBIES'],
                ['dreamPlace', 'DREAM PLACE'],
                ['superpower', 'SUPERPOWER'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="souvik-mini">
                <span className="block font-mono-os text-[9px] font-bold text-[var(--gold)] mb-1">
                  {label}
                </span>
                {editing ? (
                  <input
                    value={profile.favorites[key]}
                    onChange={(e) => updateFav(key, e.target.value)}
                    className="w-full rounded-lg px-2 py-1 bg-black/35 border border-white/25 text-white text-[11px]"
                  />
                ) : (
                  <span className="block text-[11.5px] font-semibold text-white leading-snug">
                    {profile.favorites[key]}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Dream Goals & Vibe Tags Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Dream Goals */}
        <section className="souvik-card">
          <h3 className="font-comic text-2xl text-white m-0 mb-2">
            🎯 LIFE QUESTS &amp; DREAMS
          </h3>
          <form onSubmit={addGoal} className="flex gap-2 mb-3">
            <input
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="Add a dream or life milestone..."
              className="flex-1 min-w-0 rounded-full px-3.5 py-2 text-[11.5px] bg-black/30 border border-white/20 text-white placeholder:text-white/45 focus:outline-none focus:border-[var(--gold)]"
            />
            <button type="submit" className="souvik-smallbtn souvik-smallbtn-active px-4">
              ADD +
            </button>
          </form>
          <div className="space-y-2">
            {profile.goals.map((g) => (
              <div key={g.id} className="souvik-mini flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleGoal(g.id)}
                  className="flex items-center gap-2.5 bg-transparent border-0 p-0 cursor-pointer text-left min-w-0 flex-1"
                >
                  <span
                    className={`w-4 h-4 rounded-md border flex items-center justify-center text-[10px] shrink-0 ${
                      g.done
                        ? 'bg-[#38e38c] border-[#38e38c] text-[#092416] font-extrabold'
                        : 'border-white/40'
                    }`}
                  >
                    {g.done ? '✓' : ''}
                  </span>
                  <span
                    className={`text-[12px] ${
                      g.done ? 'line-through text-white/45' : 'text-white'
                    }`}
                  >
                    {g.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteGoal(g.id)}
                  className="text-xs text-white/45 hover:text-[#ff7a96] bg-transparent border-0 cursor-pointer"
                  aria-label="Delete quest"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Vibe Tags & Stats */}
        <section className="souvik-card flex flex-col justify-between">
          <div>
            <h3 className="font-comic text-2xl text-white m-0 mb-2">
              🏷️ VIBE TAGS &amp; POWER STATS
            </h3>
            <form onSubmit={addTag} className="flex gap-2 mb-3">
              <input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add a custom tag (e.g. 🎮 Gamer)"
                className="flex-1 min-w-0 rounded-full px-3.5 py-2 text-[11.5px] bg-black/30 border border-white/20 text-white placeholder:text-white/45 focus:outline-none focus:border-[var(--cyan)]"
              />
              <button type="submit" className="souvik-smallbtn px-4">
                TAG +
              </button>
            </form>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {profile.tags.map((tag, i) => (
                <button
                  key={`${tag}-${i}`}
                  type="button"
                  onClick={() => removeTag(i)}
                  className="hero-chip text-[10.5px] py-1 px-2.5"
                  title="Tap to remove tag"
                >
                  {tag} <span className="opacity-55 ml-1">✕</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-white/10">
            {(
              [
                ['IMAGINATION & CREATIVITY', 98, 'linear-gradient(90deg,#ff6b85,#ffd16f)'],
                ['CODING & TECH CURIOSITY', 94, 'linear-gradient(90deg,#64e3ff,#38e38c)'],
                ['SPIDER-VERSE ENERGY', 100, 'linear-gradient(90deg,#ff2e55,#ffd16f,#64e3ff)'],
                ['MEME & FUN ENERGY', 96, 'linear-gradient(90deg,#ffd16f,#ff944d)'],
              ] as const
            ).map(([label, pct, grad]) => (
              <div key={label}>
                <div className="flex justify-between font-mono-os text-[9px] font-bold text-[var(--muted)] tabular-nums">
                  <span>{label}</span>
                  <span>{pct}%</span>
                </div>
                <div className="souvik-meter">
                  <i style={{ width: `${pct}%`, background: grad }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
