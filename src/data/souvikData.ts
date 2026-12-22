export type UniverseId = 'spider' | 'noir' | 'cyber' | 'iron' | 'dooars' | 'ghost';

export interface UniverseTheme {
  id: UniverseId;
  label: string;
  suitName: string;
  earth: string;
  emoji: string;
  ability: string;
  lore: string;
  stats: { agility: number; power: number; tech: number };
  suitImage: string;
  suitFilter: string;
  suitAura: string;
  bg: string;
  bg2: string;
  glow: string;
  glow2: string;
  comicA: string;
  comicB: string;
  comicC: string;
  shellA: string;
  shellB: string;
  panel: string;
  line: string;
  muted: string;
  gold: string;
  cyan: string;
  dockBg: string;
  modalBg: string;
  portalA: string;
  portalB: string;
  portalC: string;
  titleShadow: string;
  rayColor: string;
  accentHex: string;
}

const SUIT_2099_IMG = '/src/assets/images/suit_3d_2099_1797722481367.jpg';
const SUIT_GHOST_IMG = '/src/assets/images/suit_3d_ghost_1797722482239.jpg';

export const UNIVERSE_THEMES: Record<UniverseId, UniverseTheme> = {
  spider: {
    id: 'spider',
    label: 'Classic Crimson',
    suitName: 'Earth-616 Scarlet Armor',
    earth: 'EARTH-616',
    emoji: '🕷️',
    ability: 'Twin Web-Shooters & Spider-Sense',
    lore: 'High-tech scarlet armor engineered for blazing speed, tight web swings, and peak Spider-Man energy.',
    stats: { agility: 95, power: 88, tech: 86 },
    suitImage: SUIT_2099_IMG,
    suitFilter: 'hue-rotate(128deg) saturate(1.55) contrast(1.1) brightness(1.06)',
    suitAura: 'rgba(255, 28, 56, 0.7)',
    bg: '#e50924',
    bg2: '#8a0014',
    glow: '#ff1f3c',
    glow2: '#6b0010',
    comicA: '#7a0014',
    comicB: '#e60926',
    comicC: '#6d0012',
    shellA: 'rgba(156, 6, 26, 0.76)',
    shellB: 'rgba(72, 0, 14, 0.84)',
    panel: 'rgba(92, 5, 20, 0.8)',
    line: 'rgba(255, 198, 206, 0.38)',
    muted: '#ffd0d6',
    gold: '#ffd15c',
    cyan: '#5ce4ff',
    dockBg: 'rgba(42, 0, 10, 0.94)',
    modalBg: '#420312',
    portalA: 'rgba(94, 4, 24, 0.92)',
    portalB: 'rgba(168, 12, 38, 0.76)',
    portalC: 'rgba(68, 2, 18, 0.92)',
    titleShadow: '#54000e',
    rayColor: 'rgba(255, 86, 106, 0.19)',
    accentHex: '#ff1738',
  },
  noir: {
    id: 'noir',
    label: 'Venom Noir',
    suitName: 'Bio-Electric Stealth',
    earth: 'EARTH-1610',
    emoji: '⚡',
    ability: 'Venom Blast & Camouflage',
    lore: 'Matte obsidian carbon-weave surging with crackling bio-electric lightning arcs.',
    stats: { agility: 96, power: 92, tech: 84 },
    suitImage: SUIT_GHOST_IMG,
    suitFilter: 'grayscale(0.6) brightness(0.68) contrast(1.42)',
    suitAura: 'rgba(92, 224, 255, 0.65)',
    bg: '#1c1238',
    bg2: '#090916',
    glow: '#42208f',
    glow2: '#0f1c3d',
    comicA: '#0b091c',
    comicB: '#2a1554',
    comicC: '#090a1a',
    shellA: 'rgba(24, 16, 48, 0.78)',
    shellB: 'rgba(10, 10, 24, 0.86)',
    panel: 'rgba(18, 13, 38, 0.82)',
    line: 'rgba(120, 224, 255, 0.34)',
    muted: '#b9cce8',
    gold: '#64e3ff',
    cyan: '#ff4f7a',
    dockBg: 'rgba(10, 8, 22, 0.95)',
    modalBg: '#120d29',
    portalA: 'rgba(22, 16, 46, 0.9)',
    portalB: 'rgba(66, 26, 98, 0.74)',
    portalC: 'rgba(14, 12, 34, 0.9)',
    titleShadow: '#0d0924',
    rayColor: 'rgba(100, 227, 255, 0.12)',
    accentHex: '#64e3ff',
  },
  cyber: {
    id: 'cyber',
    label: 'Spider-2099',
    suitName: 'Future Cyber Weave',
    earth: 'EARTH-928',
    emoji: '💠',
    ability: 'Plasma Claws & Hard-Light Cape',
    lore: 'Engineered in Nueva York with holographic cobalt armor and plasma wrist thrusters.',
    stats: { agility: 92, power: 95, tech: 98 },
    suitImage: SUIT_2099_IMG,
    suitFilter: 'saturate(1.18) contrast(1.06)',
    suitAura: 'rgba(59, 130, 246, 0.7)',
    bg: '#142a73',
    bg2: '#080e2e',
    glow: '#2653d4',
    glow2: '#0b2554',
    comicA: '#09143d',
    comicB: '#1d44ab',
    comicC: '#081236',
    shellA: 'rgba(18, 36, 98, 0.74)',
    shellB: 'rgba(8, 14, 48, 0.84)',
    panel: 'rgba(14, 26, 72, 0.82)',
    line: 'rgba(128, 220, 255, 0.36)',
    muted: '#bfd9f8',
    gold: '#64e3ff',
    cyan: '#ff4a6e',
    dockBg: 'rgba(8, 13, 36, 0.95)',
    modalBg: '#0d1945',
    portalA: 'rgba(16, 30, 82, 0.9)',
    portalB: 'rgba(40, 72, 168, 0.72)',
    portalC: 'rgba(12, 22, 62, 0.9)',
    titleShadow: '#0a1440',
    rayColor: 'rgba(100, 224, 255, 0.14)',
    accentHex: '#3b82f6',
  },
  iron: {
    id: 'iron',
    label: 'Iron-Spider',
    suitName: 'Nano-Armor Gold',
    earth: 'EARTH-199999',
    emoji: '🦾',
    ability: '4 Golden Waldoes & Alloy Shield',
    lore: 'Metallic nano-alloy plating with four articulated golden mechanical spider legs behind the shoulders.',
    stats: { agility: 88, power: 98, tech: 99 },
    suitImage: SUIT_2099_IMG,
    suitFilter: 'hue-rotate(174deg) saturate(1.62) brightness(1.14) contrast(1.12)',
    suitAura: 'rgba(255, 198, 56, 0.72)',
    bg: '#b04507',
    bg2: '#471506',
    glow: '#e87e14',
    glow2: '#6b180b',
    comicA: '#541a05',
    comicB: '#c9570c',
    comicC: '#451405',
    shellA: 'rgba(98, 34, 10, 0.74)',
    shellB: 'rgba(46, 14, 5, 0.84)',
    panel: 'rgba(66, 22, 7, 0.82)',
    line: 'rgba(255, 224, 152, 0.4)',
    muted: '#f7d5b0',
    gold: '#ffe07d',
    cyan: '#64e3ff',
    dockBg: 'rgba(34, 12, 5, 0.95)',
    modalBg: '#3b1507',
    portalA: 'rgba(72, 24, 8, 0.9)',
    portalB: 'rgba(156, 72, 14, 0.7)',
    portalC: 'rgba(54, 18, 6, 0.9)',
    titleShadow: '#421405',
    rayColor: 'rgba(255, 215, 102, 0.16)',
    accentHex: '#ffc45e',
  },
  dooars: {
    id: 'dooars',
    label: 'Dooars Sentinel',
    suitName: 'North Bengal Emerald',
    earth: 'EARTH-2904',
    emoji: '🌿',
    ability: 'Forest Camo & Bio-Silk',
    lore: 'Souvik’s custom signature armor forged beneath the emerald skies of Birpara & Alipurduar.',
    stats: { agility: 95, power: 88, tech: 91 },
    suitImage: SUIT_2099_IMG,
    suitFilter: 'hue-rotate(-72deg) saturate(1.42) contrast(1.08) brightness(1.04)',
    suitAura: 'rgba(56, 227, 140, 0.65)',
    bg: '#146e50',
    bg2: '#063630',
    glow: '#22a378',
    glow2: '#09453c',
    comicA: '#083329',
    comicB: '#1b8563',
    comicC: '#08332c',
    shellA: 'rgba(12, 66, 50, 0.74)',
    shellB: 'rgba(6, 34, 28, 0.82)',
    panel: 'rgba(8, 48, 36, 0.82)',
    line: 'rgba(176, 244, 216, 0.34)',
    muted: '#bfe8d8',
    gold: '#ffd16f',
    cyan: '#64f4d8',
    dockBg: 'rgba(6, 28, 24, 0.95)',
    modalBg: '#0b362c',
    portalA: 'rgba(10, 56, 44, 0.9)',
    portalB: 'rgba(26, 108, 82, 0.72)',
    portalC: 'rgba(9, 44, 38, 0.9)',
    titleShadow: '#072c23',
    rayColor: 'rgba(120, 255, 198, 0.13)',
    accentHex: '#38e38c',
  },
  ghost: {
    id: 'ghost',
    label: 'Ghost-Spider',
    suitName: 'Prism Hood White',
    earth: 'EARTH-65',
    emoji: '🌸',
    ability: 'Sonic Beat Pulse & Graceful Glide',
    lore: 'Sleek pearl-white hooded armor edged with neon magenta & electric cyan accents.',
    stats: { agility: 98, power: 84, tech: 88 },
    suitImage: SUIT_GHOST_IMG,
    suitFilter: 'saturate(1.18) contrast(1.06)',
    suitAura: 'rgba(255, 105, 180, 0.7)',
    bg: '#a6165f',
    bg2: '#3a0a36',
    glow: '#e8298c',
    glow2: '#1b1d52',
    comicA: '#4a0830',
    comicB: '#bd1b6e',
    comicC: '#2b0933',
    shellA: 'rgba(88, 14, 58, 0.74)',
    shellB: 'rgba(34, 10, 42, 0.82)',
    panel: 'rgba(54, 10, 40, 0.82)',
    line: 'rgba(255, 194, 232, 0.36)',
    muted: '#f7c8e5',
    gold: '#64e3ff',
    cyan: '#ffd16f',
    dockBg: 'rgba(26, 6, 24, 0.95)',
    modalBg: '#36082c',
    portalA: 'rgba(64, 12, 48, 0.9)',
    portalB: 'rgba(148, 24, 96, 0.7)',
    portalC: 'rgba(36, 10, 44, 0.9)',
    titleShadow: '#42052c',
    rayColor: 'rgba(255, 132, 212, 0.14)',
    accentHex: '#ff69b4',
  },
};

export const UNIVERSE_LIST: UniverseTheme[] = [
  UNIVERSE_THEMES.spider,
  UNIVERSE_THEMES.noir,
  UNIVERSE_THEMES.cyber,
  UNIVERSE_THEMES.iron,
  UNIVERSE_THEMES.dooars,
  UNIVERSE_THEMES.ghost,
];

export type GameWorldId = 'slinger' | 'arena' | 'wallcrawl' | 'shooter' | 'boss';

export interface GameWorldDef {
  id: GameWorldId;
  title: string;
  subtitle: string;
  earthTag: string;
  controls: string;
  highKey: string;
  gradient: string;
  accent: string;
  image?: string;
}

export const GAME_WORLDS: GameWorldDef[] = [
  {
    id: 'slinger',
    title: 'Pendulum Web-Slinger',
    subtitle: 'True physics web-swinging across neon rooftops & golden boost rings.',
    earthTag: 'EARTH-616',
    controls: 'Hold Tap / Space to Swing',
    highKey: 'souvik-world-slinger-best',
    gradient: 'linear-gradient(135deg, #5e081f 0%, #c81035 55%, #1e0b2e 100%)',
    accent: '#ffd16f',
    image: '/src/assets/images/spider_hanging_hero_1797720869244.jpg',
  },
  {
    id: 'arena',
    title: 'Venom-Strike Arena',
    subtitle: 'Swarm combat with rapid web-bolts and screen-shattering Venom Blasts.',
    earthTag: 'EARTH-1610',
    controls: 'Move + Tap to Fire · Blast',
    highKey: 'souvik-world-arena-best',
    gradient: 'linear-gradient(135deg, #1b0b38 0%, #521d85 52%, #0d2b52 100%)',
    accent: '#64e3ff',
    image: '/src/assets/images/portal_game_multiverse_1797720869173.jpg',
  },
  {
    id: 'wallcrawl',
    title: 'Skyscraper Wall-Crawl',
    subtitle: 'Leap between towering glass walls, dodge lasers & climb to the clouds.',
    earthTag: 'EARTH-928',
    controls: 'Tap / Left-Right to Zip',
    highKey: 'souvik-world-crawl-best',
    gradient: 'linear-gradient(135deg, #0b1945 0%, #1d4db0 50%, #4d0d2e 100%)',
    accent: '#7ce9ff',
  },
  {
    id: 'shooter',
    title: 'Rift Web-Shooter',
    subtitle: 'Close dimension rifts with twin wrist shooters & slow-mo Spider-Sense.',
    earthTag: 'EARTH-65',
    controls: 'Aim & Tap Fast · Slow-Mo',
    highKey: 'souvik-world-shooter-best',
    gradient: 'linear-gradient(135deg, #69093c 0%, #d41b66 55%, #17194a 100%)',
    accent: '#ff8ec8',
  },
  {
    id: 'boss',
    title: 'Spider-Sense Boss Duel',
    subtitle: 'Read the golden tingle, dodge plasma waves & counter the Portal Core.',
    earthTag: 'EARTH-2904',
    controls: 'Dodge L/R/Jump · Counter',
    highKey: 'souvik-world-boss-best',
    gradient: 'linear-gradient(135deg, #542008 0%, #c94c14 55%, #2b0718 100%)',
    accent: '#ffe07d',
    image: '/src/assets/images/spider_emblem_badge_1797720871313.jpg',
  },
];

export const EXCUSES: string[] = [
  'My Wi-Fi entered another multiverse right before that happened.',
  'Plot twist: I was just testing my Spider-Sense in airplane mode.',
  'My brain had 47 tabs open and forgot where the music was playing.',
  'Confidence arrived early; memory missed the bus.',
  'That worked flawlessly… in Earth-1610.',
  'My phone battery hit 1% so reality paused for dramatic effect.',
  'Spider-sense warned me, I just thought it was hunger.',
  'Sorry bro, I was busy fixing the multiverse timeline.',
];

export interface ContactItem {
  id: string;
  iconType: 'instagram' | 'instagram-ft' | 'email';
  label: string;
  handle: string;
  copyValue: string;
  href: string;
  external: boolean;
}

export const CONTACTS: ContactItem[] = [
  {
    id: 'ig-main',
    iconType: 'instagram',
    label: 'INSTAGRAM',
    handle: '@_souvik_sarkar_29',
    copyValue: '@_souvik_sarkar_29',
    href: 'https://www.instagram.com/_souvik_sarkar_29/',
    external: true,
  },
  {
    id: 'ig-ft',
    iconType: 'instagram-ft',
    label: 'INSTAGRAM (FT)',
    handle: '@ft.souvik__',
    copyValue: '@ft.souvik__',
    href: 'https://www.instagram.com/ft.souvik__/',
    external: true,
  },
  {
    id: 'email',
    iconType: 'email',
    label: 'EMAIL',
    handle: 'souviksarkar2904@gmail.com',
    copyValue: 'souviksarkar2904@gmail.com',
    href: 'mailto:souviksarkar2904@gmail.com',
    external: false,
  },
];

export interface AchievementDef {
  id: string;
  emoji: string;
  title: string;
  desc: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'suit', emoji: '🕷️', title: 'Suit Protocol', desc: 'Try on another 3D Spider-Suit' },
  { id: 'world', emoji: '🌀', title: 'Portal Jumper', desc: 'Enter a full-screen Game World' },
  { id: 'excuse', emoji: '💀', title: 'Timeline Alibi', desc: 'Generate an excuse in Fun Lab' },
  { id: 'reflex', emoji: '⚡', title: 'Peter Tingle', desc: 'Finish a Spider-Sense test' },
  { id: 'comic', emoji: '💥', title: 'Comic Legend', desc: 'Enable Comic Mode bursts' },
  { id: 'thwip', emoji: '🕸️', title: 'Web-Shooter Pro', desc: 'Fire a Thwip Physics burst' },
  { id: 'secret', emoji: '👀', title: 'Secret Earth', desc: 'Tap the eyebrow header 5 times' },
];

export function applyUniverseTheme(themeId: UniverseId) {
  const theme = UNIVERSE_THEMES[themeId] ?? UNIVERSE_THEMES.spider;
  const root = document.documentElement;
  root.style.setProperty('--bg', theme.bg);
  root.style.setProperty('--bg2', theme.bg2);
  root.style.setProperty('--glow', theme.glow);
  root.style.setProperty('--glow2', theme.glow2);
  root.style.setProperty('--comic-a', theme.comicA);
  root.style.setProperty('--comic-b', theme.comicB);
  root.style.setProperty('--comic-c', theme.comicC);
  root.style.setProperty('--shell-a', theme.shellA);
  root.style.setProperty('--shell-b', theme.shellB);
  root.style.setProperty('--panel', theme.panel);
  root.style.setProperty('--line', theme.line);
  root.style.setProperty('--muted', theme.muted);
  root.style.setProperty('--gold', theme.gold);
  root.style.setProperty('--cyan', theme.cyan);
  root.style.setProperty('--dock-bg', theme.dockBg);
  root.style.setProperty('--modal-bg', theme.modalBg);
  root.style.setProperty('--portal-a', theme.portalA);
  root.style.setProperty('--portal-b', theme.portalB);
  root.style.setProperty('--portal-c', theme.portalC);
  root.style.setProperty('--title-shadow', theme.titleShadow);
  root.style.setProperty('--ray-color', theme.rayColor);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', theme.bg);
}

export function normalizeStoredTheme(raw: string | null): UniverseId {
  if (raw === 'do oars' || raw === 'dooars') return 'dooars';
  if (raw === 'solar' || raw === 'iron') return 'iron';
  if (raw === 'noir' || raw === 'cyber' || raw === 'ghost' || raw === 'spider') return raw;
  return 'spider';
}
