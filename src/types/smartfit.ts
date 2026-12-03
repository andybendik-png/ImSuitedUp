export interface SmartFitInput {
  profileName: string;
  heightCm: number;
  weightKg: number;
  age: number;
  shoeSizeEu: number;
  shoulderSlope: 'sloping' | 'average' | 'square';
  chestShape: 'flat' | 'average' | 'muscular';
  bellyShape: 'flat' | 'average' | 'prominent';
  posture: 'erect' | 'average' | 'stooped';
  seatShape: 'flat' | 'average' | 'prominent';
  fitPreference: 'slim' | 'tailored' | 'relaxed';
}

export interface ComputedMeasurements {
  chestCm: number;
  waistNaturalCm: number;
  trouserWaistCm: number;
  seatCm: number;
  shoulderWidthCm: number;
  sleeveLengthCm: number;
  jacketBackLengthCm: number;
  bicepCm: number;
  thighCm: number;
  inseamCm: number;
  hemOpeningCm: number;
  neckCm: number;
  confidenceScore: number;
  tailorNotes: string[];
}

export interface FitProfile {
  id: string;
  userId?: string;
  input: SmartFitInput;
  computed: ComputedMeasurements;
  createdAt: string;
}
