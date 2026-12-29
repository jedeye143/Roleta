/**
 * GIFT FEST! — Application Constants & Metadata
 */

export const STORAGE_KEY = 'giftfest_state_v1';
export const SCHEMA_VERSION = 2;

export const THEMES = [
  {
    id: 'thanksgiving-blue',
    name: 'Thanksgiving Blue',
    description: 'Church sanctuary blue, crisp white & gold',
    swatches: ['#F3F6FB', '#10264C', '#1D4E9E', '#E8C368'],
  },
  {
    id: 'classic-holiday',
    name: 'Classic Holiday',
    description: 'Warm ivory, deep emerald, burgundy & gold',
    swatches: ['#F6F1E6', '#12382D', '#8E2635', '#E8C879'],
  },
  {
    id: 'winter-wonderland',
    name: 'Winter Wonderland',
    description: 'Frost white, slate blue & ice silver',
    swatches: ['#F1F6FA', '#16334A', '#2B6C96', '#CFE6F7'],
  },
  {
    id: 'elegant-gold',
    name: 'Elegant Gold',
    description: 'Warm alabaster, obsidian & burnished gold',
    swatches: ['#F5F2EC', '#181510', '#8C6A26', '#E5C168'],
  },
  {
    id: 'year-end-celebration',
    name: 'Year-End Celebration',
    description: 'Pearl white, midnight navy, plum & gold',
    swatches: ['#F3F2F8', '#1B1E42', '#6D2F7A', '#EFC96E'],
  },
];

export const GAME_MODES = [
  {
    id: 'mystery-box',
    name: 'Mystery Gift Box',
    shortName: 'Gift Box',
    icon: 'gift',
    signature: true,
    description: 'Wrapped 3D presents hide each random pick. Choose any box to unwrap ribbons and reveal the winner!',
    cta: 'Open Boxes',
  },
  {
    id: 'lucky-spin',
    name: 'Lucky Spin',
    shortName: 'Spin Wheel',
    icon: 'disc',
    signature: false,
    description: 'A glowing game-show wheel with realistic momentum, synchronized pointer ticks, and fair landing physics.',
    cta: 'Spin Wheel',
  },
  {
    id: 'lucky-slots',
    name: 'Holiday Lucky Slots',
    shortName: 'Lucky Slots',
    icon: 'layers',
    signature: false,
    description: 'Three festive reels spin and lock in sequence with suspenseful bounce until the jackpot name aligns!',
    cta: 'Pull Lever',
  },
  {
    id: 'gift-grabber',
    name: 'Gift Grabber',
    shortName: 'Claw Machine',
    icon: 'target',
    signature: false,
    description: 'Arcade claw machine slides over the gift pit, drops its pincers, grabs a present, and delivers the winner.',
    cta: 'Grab Gift',
  },
  {
    id: 'mystery-envelope',
    name: 'Mystery Envelope',
    shortName: 'Envelopes',
    icon: 'mail',
    signature: false,
    description: 'Wax-sealed luxury envelopes in customizable styles. Pop the seal and flip the flap to unveil the winner.',
    cta: 'Pick Envelope',
  },
  {
    id: 'grand-draw',
    name: 'Grand Draw',
    shortName: 'Grand Draw',
    icon: 'trophy',
    signature: false,
    description: 'Full spotlight game-show stage with a 3-2-1 countdown, rapid cycling drum, and fireworks finale.',
    cta: 'Start Draw',
  },
  {
    id: 'prize-drop',
    name: 'Prize Plinko',
    shortName: 'Plinko',
    icon: 'plinko',
    signature: false,
    description: 'Drop a golden puck down a pegged arcade board and watch it bounce into the winning slot!',
    cta: 'Drop Puck',
  },
  {
    id: 'balloon-pop',
    name: 'Balloon Pop',
    shortName: 'Balloons',
    icon: 'balloon',
    signature: false,
    description: 'Floating party balloons hide each pick. Pop any balloon with a dart to reveal the winner!',
    cta: 'Pop Balloon',
  },
  {
    id: 'dice-roll',
    name: 'Lucky Dice',
    shortName: 'Lucky Dice',
    icon: 'dice',
    signature: false,
    description: 'Roll oversized party dice across the felt table to lock in the next lucky participant!',
    cta: 'Roll Dice',
  },
  {
    id: 'golden-scratch',
    name: 'Scratch & Win',
    shortName: 'Scratch Card',
    icon: 'ticket',
    signature: false,
    description: 'Scratch off the shimmering gold foil ticket with your mouse or finger to uncover the winner!',
    cta: 'Reveal Ticket',
  },
  {
    id: 'treasure-chest',
    name: 'Treasure Vault',
    shortName: 'Treasure',
    icon: 'chest',
    signature: false,
    description: 'Locked holiday treasure chests hide each pick. Pop the brass padlock to claim the prize!',
    cta: 'Open Chest',
  },
  {
    id: 'horse-race',
    name: 'Festive Dash',
    shortName: 'Festive Dash',
    icon: 'flag',
    signature: false,
    description: 'Six colorful racers sprint down the party track to the checkered finish line!',
    cta: 'Start Race',
  },
];

export const DEFAULT_SETTINGS = {
  theme: 'thanksgiving-blue',
  autoLoop: false,
  selectionBehavior: 'elimination', // 'elimination' | 'non-elimination' | 'manual'
  nameFormat: 'full', // 'full' | 'first-initial' | 'uppercase'
  animationIntensity: 'normal', // 'high' | 'normal' | 'reduced'
  confettiEnabled: true,
  envelopeStyle: 'mixed', // 'mixed' | 'crimson' | 'ivory' | 'emerald' | 'navy'
  enabledModes: GAME_MODES.map((m) => m.id),
  audio: {
    muted: false,
    masterVolume: 0.75,
    musicEnabled: true,
    musicVolume: 0.35,
    sfxEnabled: true,
    sfxVolume: 0.8,
    uiSounds: true,
    gameSounds: true,
    celebrationSounds: true,
  },
};

export const SAMPLE_PARTICIPANTS = [
  { name: 'Elena Carter', group: 'Host Team' },
  { name: 'Marcus Chen', group: 'Design' },
  { name: 'Sofia Morales', group: 'Engineering' },
  { name: 'Liam O’Connor', group: 'Product' },
  { name: 'Maya Patel', group: 'Marketing' },
  { name: 'Noah Bennett', group: 'Engineering' },
  { name: 'Chloe Kim', group: 'Design' },
  { name: 'Lucas Silva', group: 'Operations' },
  { name: 'Amira Hassan', group: 'Product' },
  { name: 'Ethan Brooks', group: 'Marketing' },
  { name: 'Hannah Novak', group: 'Operations' },
  { name: 'Owen Gallagher', group: 'Host Team' },
];
