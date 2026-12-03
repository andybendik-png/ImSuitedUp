export type SuitPieceCount = '2-piece' | '3-piece';
export type SuitConstruction = 'half-canvas' | 'full-canvas' | 'unstructured';
export type JacketClosure = 'sb-1' | 'sb-2' | 'sb-3' | 'db-6x2' | 'db-4x2';
export type LapelStyle = 'notch' | 'peak' | 'shawl';
export type LapelWidth = 'slim' | 'standard' | 'wide';
export type JacketVents = 'none' | 'single' | 'double';
export type HipPockets = 'flap' | 'jetted' | 'patch' | 'slanted-flap';
export type BreastPocket = 'welt' | 'patch' | 'none';
export type ShoulderStyle = 'structured' | 'natural' | 'spalla-camicia';
export type SleeveButtons = 'standard-4' | 'kissing-4' | 'functional-4';
export type ButtonColor =
  | 'horn-dark'
  | 'horn-brown'
  | 'corozo-navy'
  | 'matte-black'
  | 'mother-of-pearl';
export type LiningStyle = 'full' | 'half' | 'butterfly';

export type TrouserPleats = 'flat-front' | 'single-pleat' | 'double-pleat';
export type TrouserWaistband = 'belt-loops' | 'side-adjusters' | 'extended-tab';
export type TrouserCuff = 'none' | 'turn-up-4cm' | 'turn-up-5cm';
export type TrouserFit = 'slim' | 'tailored' | 'relaxed';

export interface SuitConfig {
  id: string;
  name: string;
  fabricId: string;
  pieceCount: SuitPieceCount;
  construction: SuitConstruction;
  jacket: {
    closure: JacketClosure;
    lapelStyle: LapelStyle;
    lapelWidth: LapelWidth;
    vents: JacketVents;
    hipPockets: HipPockets;
    ticketPocket: boolean;
    breastPocket: BreastPocket;
    shoulder: ShoulderStyle;
    sleeveButtons: SleeveButtons;
    buttonColor: ButtonColor;
    liningStyle: LiningStyle;
    liningColorHex: string;
    monogramText: string;
    monogramColorHex: string;
  };
  trousers: {
    pleats: TrouserPleats;
    waistband: TrouserWaistband;
    cuff: TrouserCuff;
    fit: TrouserFit;
    extraPair: boolean;
  };
  waistcoat?: {
    closure: 'sb-5' | 'db-6';
    lapel: 'none' | 'notch' | 'peak';
  };
}

export interface ShirtConfig {
  id: string;
  name: string;
  fabricId: string;
  collar: 'spread' | 'cutaway' | 'button-down' | 'mandarin' | 'wingtip';
  cuff: 'single-barrel' | 'mitered' | 'french-double';
  placket: 'standard' | 'french-front' | 'concealed';
  pocket: 'none' | 'rounded' | 'angled';
  fit: 'slim' | 'tailored' | 'classic';
  buttons: 'white-mop' | 'smoke-mop' | 'navy';
  monogramText: string;
  monogramPlacement: 'none' | 'left-cuff' | 'left-chest' | 'waist';
}

export type CameraPreset = 'full' | 'jacket' | 'lapel' | 'back' | 'lining' | 'trousers';

export type CurrencyCode = 'DKK' | 'EUR';
