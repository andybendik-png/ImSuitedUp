import type {
  BreastPocket,
  ButtonColor,
  HipPockets,
  JacketClosure,
  JacketVents,
  LapelStyle,
  LapelWidth,
  LiningStyle,
  ShirtConfig,
  ShoulderStyle,
  SleeveButtons,
  SuitConfig,
  SuitConstruction,
  SuitPieceCount,
  TrouserCuff,
  TrouserFit,
  TrouserPleats,
  TrouserWaistband,
} from '../types/configurator';

export interface OptionMeta<T extends string> {
  value: T;
  label: string;
  subtitle: string;
  priceDeltaDkk?: number;
  swatchHex?: string;
}

export const PIECE_COUNT_OPTIONS: OptionMeta<SuitPieceCount>[] = [
  { value: '2-piece', label: '2-Piece Suit', subtitle: 'Jacket & Trousers', priceDeltaDkk: 0 },
  { value: '3-piece', label: '3-Piece Suit', subtitle: 'Adds Bespoke Waistcoat', priceDeltaDkk: 1400 },
];

export const CONSTRUCTION_OPTIONS: OptionMeta<SuitConstruction>[] = [
  {
    value: 'half-canvas',
    label: 'Half-Canvas',
    subtitle: 'Floating horsehair chest piece for structured drape',
    priceDeltaDkk: 0,
  },
  {
    value: 'full-canvas',
    label: 'Full-Canvas',
    subtitle: 'Hand-padded full canvas that molds to your body',
    priceDeltaDkk: 1200,
  },
  {
    value: 'unstructured',
    label: 'Unstructured',
    subtitle: 'Featherlight minimal interlining for effortless movement',
    priceDeltaDkk: 0,
  },
];

export const CLOSURE_OPTIONS: OptionMeta<JacketClosure>[] = [
  { value: 'sb-1', label: '1-Button SB', subtitle: 'Deep V formal line' },
  { value: 'sb-2', label: '2-Button SB', subtitle: 'Timeless balanced stance' },
  { value: 'sb-3', label: '3-Button Roll', subtitle: 'Classic 3-roll-2 silhouette' },
  { value: 'db-6x2', label: '6×2 Double-Breasted', subtitle: 'Architectural six-button wrap' },
  { value: 'db-4x2', label: '4×2 Double-Breasted', subtitle: 'Modern streamlined DB' },
];

export const LAPEL_STYLE_OPTIONS: OptionMeta<LapelStyle>[] = [
  { value: 'notch', label: 'Notch Lapel', subtitle: 'Versatile stepped classic' },
  { value: 'peak', label: 'Peak Lapel', subtitle: 'Upward wing · broadened chest' },
  { value: 'shawl', label: 'Shawl Lapel', subtitle: 'Continuous curved evening line' },
];

export const LAPEL_WIDTH_OPTIONS: OptionMeta<LapelWidth>[] = [
  { value: 'slim', label: 'Slim (7.0 cm)', subtitle: 'Crisp minimalist proportion' },
  { value: 'standard', label: 'Standard (8.5 cm)', subtitle: 'Signature Nordic balance' },
  { value: 'wide', label: 'Wide (10.0 cm)', subtitle: 'Bold sartorial presence' },
];

export const VENT_OPTIONS: OptionMeta<JacketVents>[] = [
  { value: 'double', label: 'Double Side Vents', subtitle: 'Clean movement & pocket access' },
  { value: 'single', label: 'Single Center Vent', subtitle: 'Traditional streamlined back' },
  { value: 'none', label: 'No Vent', subtitle: 'Unbroken formal silhouette' },
];

export const HIP_POCKET_OPTIONS: OptionMeta<HipPockets>[] = [
  { value: 'flap', label: 'Straight Flap', subtitle: 'Classic convertible flap' },
  { value: 'jetted', label: 'Jetted (Besom)', subtitle: 'Sleek formal slit opening' },
  { value: 'slanted-flap', label: 'Slanted Flap', subtitle: '12° dynamic British pitch' },
  { value: 'patch', label: 'Patch Pocket', subtitle: 'Relaxed Italian exterior' },
];

export const BREAST_POCKET_OPTIONS: OptionMeta<BreastPocket>[] = [
  { value: 'welt', label: 'Barchetta Welt', subtitle: 'Curved boat-shaped welt' },
  { value: 'patch', label: 'Patch Breast', subtitle: 'Casual unlined styling' },
  { value: 'none', label: 'None', subtitle: 'Ultra-minimalist chest' },
];

export const SHOULDER_OPTIONS: OptionMeta<ShoulderStyle>[] = [
  { value: 'natural', label: 'Natural Shoulder', subtitle: 'Light wadding · clean slope' },
  { value: 'structured', label: 'Structured', subtitle: 'Defined roped cap for presence' },
  { value: 'spalla-camicia', label: 'Spalla Camicia', subtitle: 'Unpadded Neapolitan shirt-sleeve' },
];

export const SLEEVE_BUTTON_OPTIONS: OptionMeta<SleeveButtons>[] = [
  { value: 'standard-4', label: 'Standard 4', subtitle: 'Non-working spaced buttons', priceDeltaDkk: 0 },
  { value: 'kissing-4', label: 'Kissing 4', subtitle: 'Subtly overlapping buttons', priceDeltaDkk: 0 },
  {
    value: 'functional-4',
    label: "Surgeon's Cuffs",
    subtitle: 'Hand-stitched working buttonholes',
    priceDeltaDkk: 300,
  },
];

export const BUTTON_COLOR_OPTIONS: OptionMeta<ButtonColor>[] = [
  { value: 'horn-dark', label: 'Dark Horn', subtitle: 'Natural buffalo horn', swatchHex: '#25211F' },
  { value: 'horn-brown', label: 'Cognac Horn', subtitle: 'Warm marbled horn', swatchHex: '#6E4B32' },
  { value: 'corozo-navy', label: 'Navy Corozo', subtitle: 'Matte tagua nut', swatchHex: '#1D293B' },
  { value: 'matte-black', label: 'Matte Black', subtitle: 'Formal tonal finish', swatchHex: '#121214' },
  { value: 'mother-of-pearl', label: 'Mother of Pearl', subtitle: 'Lustrous smoked shell', swatchHex: '#D8D4CC' },
];

export const LINING_STYLE_OPTIONS: OptionMeta<LiningStyle>[] = [
  { value: 'full', label: 'Full Bemberg', subtitle: 'Complete silk-touch cupro interior' },
  { value: 'half', label: 'Half Lined', subtitle: 'Breathable open lower back' },
  { value: 'butterfly', label: 'Butterfly', subtitle: 'Minimalist upper-shoulder yoke' },
];

export const LINING_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Midnight Navy', hex: '#1E2A3A' },
  { name: 'Bordeaux Silk', hex: '#591F29' },
  { name: 'Champagne Gold', hex: '#B8A07E' },
  { name: 'Nordic Slate', hex: '#434B54' },
  { name: 'Emerald Pine', hex: '#1F3D31' },
  { name: 'Obsidian', hex: '#18181A' },
  { name: 'Copper Rust', hex: '#7C432B' },
  { name: 'Alabaster Pearl', hex: '#D8D3C8' },
];

export const MONOGRAM_COLORS: Array<{ name: string; hex: string }> = [
  { name: 'Brushed Gold', hex: '#A68B5B' },
  { name: 'Ivory Silk', hex: '#F3EFE6' },
  { name: 'Silver Mist', hex: '#B9BFC7' },
  { name: 'Bordeaux', hex: '#8A2B36' },
  { name: 'Midnight', hex: '#1E2A3A' },
];

export const TROUSER_PLEAT_OPTIONS: OptionMeta<TrouserPleats>[] = [
  { value: 'flat-front', label: 'Flat Front', subtitle: 'Clean modern silhouette' },
  { value: 'single-pleat', label: 'Single Pleat', subtitle: 'Subtle forward drape & comfort' },
  { value: 'double-pleat', label: 'Double Pleat', subtitle: 'Classic sartorial volume' },
];

export const TROUSER_WAISTBAND_OPTIONS: OptionMeta<TrouserWaistband>[] = [
  { value: 'side-adjusters', label: 'Side Adjusters', subtitle: 'Brushed brass buckles · no belt' },
  { value: 'belt-loops', label: 'Belt Loops', subtitle: 'Classic tailored loops' },
  { value: 'extended-tab', label: 'Extended Tab', subtitle: 'Clean buttoned closure tab' },
];

export const TROUSER_CUFF_OPTIONS: OptionMeta<TrouserCuff>[] = [
  { value: 'none', label: 'Plain Hem', subtitle: 'Clean tapered finish' },
  { value: 'turn-up-4cm', label: '4 cm Turn-Up', subtitle: 'Refined weighted drape' },
  { value: 'turn-up-5cm', label: '5 cm Turn-Up', subtitle: 'Statement Italian cuff' },
];

export const TROUSER_FIT_OPTIONS: OptionMeta<TrouserFit>[] = [
  { value: 'slim', label: 'Slim', subtitle: 'Close taper · 17.5 cm hem' },
  { value: 'tailored', label: 'Tailored', subtitle: 'Balanced line · 19.0 cm hem' },
  { value: 'relaxed', label: 'Relaxed', subtitle: 'Generous thigh · 20.5 cm hem' },
];

export const WAISTCOAT_CLOSURE_OPTIONS: OptionMeta<'sb-5' | 'db-6'>[] = [
  { value: 'sb-5', label: '5-Button Single', subtitle: 'Classic tailored vest' },
  { value: 'db-6', label: '6-Button Double', subtitle: 'Elevated double-breasted vest' },
];

export const WAISTCOAT_LAPEL_OPTIONS: OptionMeta<'none' | 'notch' | 'peak'>[] = [
  { value: 'none', label: 'No Lapel', subtitle: 'Clean minimalist V-neck' },
  { value: 'notch', label: 'Notch Lapel', subtitle: 'Subtle framed collar' },
  { value: 'peak', label: 'Peak Lapel', subtitle: 'Formal framed waistcoat' },
];

// --- SHIRT OPTIONS ---
export const SHIRT_COLLAR_OPTIONS: OptionMeta<ShirtConfig['collar']>[] = [
  { value: 'spread', label: 'Nordic Spread', subtitle: 'Balanced with or without tie' },
  { value: 'cutaway', label: 'Extreme Cutaway', subtitle: 'Wide open modern stance' },
  { value: 'button-down', label: 'Soft Button-Down', subtitle: 'Unfused natural collar roll' },
  { value: 'mandarin', label: 'Mandarin Band', subtitle: 'Minimalist collarless band' },
  { value: 'wingtip', label: 'Formal Wingtip', subtitle: 'Black-tie bow tie collar' },
];

export const SHIRT_CUFF_OPTIONS: OptionMeta<ShirtConfig['cuff']>[] = [
  { value: 'single-barrel', label: 'Rounded Barrel', subtitle: 'Everyday 1-button cuff', priceDeltaDkk: 0 },
  { value: 'mitered', label: 'Angled Mitered', subtitle: 'Sharp architectural corner', priceDeltaDkk: 0 },
  { value: 'french-double', label: 'French Double', subtitle: 'Folded cufflink formal cuff', priceDeltaDkk: 100 },
];

export const SHIRT_PLACKET_OPTIONS: OptionMeta<ShirtConfig['placket']>[] = [
  { value: 'french-front', label: 'French Front', subtitle: 'Clean stitchless minimalism' },
  { value: 'standard', label: 'Standard Placket', subtitle: 'Classic 35 mm stitched band' },
  { value: 'concealed', label: 'Concealed Fly', subtitle: 'Hidden formal button front' },
];

export const SHIRT_POCKET_OPTIONS: OptionMeta<ShirtConfig['pocket']>[] = [
  { value: 'none', label: 'No Pocket', subtitle: 'Clean dress silhouette' },
  { value: 'rounded', label: 'Rounded Pocket', subtitle: 'Soft casual utility' },
  { value: 'angled', label: 'Angled Mitered', subtitle: 'Geometric tailored chest' },
];

export const SHIRT_FIT_OPTIONS: OptionMeta<ShirtConfig['fit']>[] = [
  { value: 'slim', label: 'Slim Fit', subtitle: 'Close darted torso' },
  { value: 'tailored', label: 'Tailored Fit', subtitle: 'Balanced Scandinavian taper' },
  { value: 'classic', label: 'Classic Fit', subtitle: 'Generous ease across chest' },
];

export const SHIRT_BUTTON_OPTIONS: OptionMeta<ShirtConfig['buttons']>[] = [
  { value: 'white-mop', label: 'White Mother of Pearl', subtitle: 'Australian thick shell', swatchHex: '#F2EFE9' },
  { value: 'smoke-mop', label: 'Smoked Pearl', subtitle: 'Charcoal iridescent shell', swatchHex: '#4E5156' },
  { value: 'navy', label: 'Midnight Navy', subtitle: 'Tonal contrast button', swatchHex: '#1E2A3A' },
];

export const SHIRT_MONOGRAM_PLACEMENT_OPTIONS: OptionMeta<ShirtConfig['monogramPlacement']>[] = [
  { value: 'none', label: 'No Monogram', subtitle: 'Unmarked finish', priceDeltaDkk: 0 },
  { value: 'left-cuff', label: 'Left Cuff', subtitle: 'Discreet wrist initials', priceDeltaDkk: 150 },
  { value: 'left-chest', label: 'Left Chest', subtitle: 'Classic tailored placement', priceDeltaDkk: 150 },
  { value: 'waist', label: 'Lower Waist', subtitle: 'Subtle tucked placement', priceDeltaDkk: 150 },
];

export function createDefaultSuitConfig(fabricId = 'vbc-wool2-navy-twill'): SuitConfig {
  return {
    id: `suit-${Date.now()}`,
    name: 'Custom Atelier Suit',
    fabricId,
    pieceCount: '2-piece',
    construction: 'half-canvas',
    jacket: {
      closure: 'sb-2',
      lapelStyle: 'notch',
      lapelWidth: 'standard',
      vents: 'double',
      hipPockets: 'flap',
      ticketPocket: false,
      breastPocket: 'welt',
      shoulder: 'natural',
      sleeveButtons: 'kissing-4',
      buttonColor: 'horn-dark',
      liningStyle: 'full',
      liningColorHex: '#1E2A3A',
      monogramText: '',
      monogramColorHex: '#A68B5B',
    },
    trousers: {
      pleats: 'flat-front',
      waistband: 'side-adjusters',
      cuff: 'none',
      fit: 'tailored',
      extraPair: false,
    },
    waistcoat: {
      closure: 'sb-5',
      lapel: 'none',
    },
  };
}

export function createDefaultShirtConfig(fabricId = 'albini-poplin-white'): ShirtConfig {
  return {
    id: `shirt-${Date.now()}`,
    name: 'Custom Atelier Shirt',
    fabricId,
    collar: 'spread',
    cuff: 'mitered',
    placket: 'french-front',
    pocket: 'none',
    fit: 'tailored',
    buttons: 'white-mop',
    monogramText: '',
    monogramPlacement: 'none',
  };
}
