export type Gender = 'male' | 'female';

export interface WaterCalculationInput {
  weight: number; // kg
  gender: Gender;
}

export interface WaterCalculationResult {
  dailyGoalMl: number;
}

const WATER_ML_PER_KG = {
  male: 35,
  female: 32,
} as const;

export function calculateDailyWater(input: WaterCalculationInput): WaterCalculationResult {
  const multiplier = WATER_ML_PER_KG[input.gender] ?? WATER_ML_PER_KG.male;
  const dailyGoalMl = input.weight * multiplier;
  return {
    dailyGoalMl: Math.round(dailyGoalMl),
  };
}
