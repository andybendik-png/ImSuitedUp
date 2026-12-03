import type { ComputedMeasurements, SmartFitInput } from '../types/smartfit';

function roundHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

export function computeSmartFit(input: SmartFitInput): ComputedMeasurements {
  const {
    heightCm,
    weightKg,
    age,
    shoeSizeEu,
    shoulderSlope,
    chestShape,
    bellyShape,
    posture,
    seatShape,
    fitPreference,
  } = input;

  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);

  const fitEase =
    fitPreference === 'slim' ? -1.5 : fitPreference === 'relaxed' ? 2.5 : 0;

  const chestMod =
    chestShape === 'flat' ? -2.5 : chestShape === 'muscular' ? 3.5 : 0;
  const bellyMod =
    bellyShape === 'flat' ? -3.5 : bellyShape === 'prominent' ? 5.0 : 0;
  const seatMod =
    seatShape === 'flat' ? -2.5 : seatShape === 'prominent' ? 3.5 : 0;
  const frameMod = (shoeSizeEu - 43) * 0.15;

  const chestCm = roundHalf(
    0.28 * heightCm + 0.65 * weightKg + chestMod + fitEase * 0.6
  );

  const waistNaturalCm = roundHalf(
    0.16 * heightCm + 0.72 * weightKg + 0.08 * (age - 25) + bellyMod + fitEase * 0.5
  );

  const trouserWaistCm = roundHalf(
    waistNaturalCm + (bellyShape === 'prominent' ? -1.5 : 1.0)
  );

  const seatCm = roundHalf(
    0.24 * heightCm + 0.62 * weightKg + seatMod + fitEase * 0.5
  );

  const shoulderWidthCm = roundHalf(
    0.235 * heightCm +
      0.05 * weightKg +
      (chestShape === 'muscular' ? 1.2 : 0) +
      frameMod
  );

  const sleeveLengthCm = roundHalf(
    0.358 * heightCm + (posture === 'stooped' ? 0.5 : 0)
  );

  const jacketBackLengthCm = roundHalf(0.422 * heightCm);

  const inseamCm = roundHalf(0.455 * heightCm);

  const bicepCm = roundHalf(
    0.33 * chestCm + (chestShape === 'muscular' ? 1.5 : 0) + fitEase * 0.35
  );

  const thighCm = roundHalf(
    0.58 * seatCm +
      (fitPreference === 'slim' ? -1.5 : fitPreference === 'relaxed' ? 2.0 : 0)
  );

  const hemOpeningCm =
    fitPreference === 'slim' ? 17.5 : fitPreference === 'tailored' ? 19.0 : 20.5;

  const neckCm = roundHalf(0.12 * heightCm + 0.22 * weightKg);

  // Confidence score: highest within typical anthropometric distribution
  let confidence = 96;
  if (bmi < 18.5 || bmi > 32) confidence -= 6;
  if (heightCm < 163 || heightCm > 200) confidence -= 3;
  if (bellyShape === 'prominent' && chestShape === 'muscular') confidence -= 2;
  const confidenceScore = Math.max(82, Math.min(98, confidence));

  const tailorNotes: string[] = [];

  if (shoulderSlope === 'sloping') {
    tailorNotes.push('Apply -1.0 cm sloping shoulder pitch adjustment and lower armhole slightly.');
  } else if (shoulderSlope === 'square') {
    tailorNotes.push('Apply +0.75 cm square shoulder pad elevation to prevent collar roll.');
  }

  if (posture === 'erect') {
    tailorNotes.push('Shorten back balance by 0.75 cm, open front chest, and reduce back collar height.');
  } else if (posture === 'stooped') {
    tailorNotes.push('Add +1.0 cm upper back length balance and rotate sleeve pitch forward.');
  }

  if (chestShape === 'muscular') {
    tailorNotes.push('Increase front chest drape allowance (+1.2 cm) and widen upper armhole.');
  } else if (chestShape === 'flat') {
    tailorNotes.push('Reduce front chest dart volume for a clean, hollow-free lapel roll.');
  }

  if (bellyShape === 'prominent') {
    tailorNotes.push('Drop front trouser rise by 1.5 cm and ease jacket button stance by +1.0 cm.');
  }

  if (seatShape === 'prominent') {
    tailorNotes.push('Scoop rear trouser fork curve and add +0.75 cm back rise balance.');
  } else if (seatShape === 'flat') {
    tailorNotes.push('Flatten rear trouser seam and take in under-seat excess by 1.0 cm.');
  }

  if (tailorNotes.length === 0) {
    tailorNotes.push('Standard Scandinavian balanced block applies with zero posture deviation.');
  }

  return {
    chestCm,
    waistNaturalCm,
    trouserWaistCm,
    seatCm,
    shoulderWidthCm,
    sleeveLengthCm,
    jacketBackLengthCm,
    bicepCm,
    thighCm,
    inseamCm,
    hemOpeningCm,
    neckCm,
    confidenceScore,
    tailorNotes,
  };
}

export const DEFAULT_SMARTFIT_INPUT: SmartFitInput = {
  profileName: 'Primary Tailored Profile',
  heightCm: 182,
  weightKg: 79,
  age: 34,
  shoeSizeEu: 43,
  shoulderSlope: 'average',
  chestShape: 'average',
  bellyShape: 'average',
  posture: 'average',
  seatShape: 'average',
  fitPreference: 'tailored',
};
