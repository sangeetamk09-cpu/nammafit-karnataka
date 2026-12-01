export type GoalType = 'fat_loss' | 'muscle_gain' | 'maintenance';
export type Gender = 'male' | 'female';

export interface UserStats {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
  activityMultiplier: number;
  goal: GoalType;
}

export function calculateTargets(stats: UserStats) {
  const baseBmr = 10 * stats.weightKg + 6.25 * stats.heightCm - 5 * stats.age;
  const bmr = stats.gender === 'male' ? baseBmr + 5 : baseBmr - 161;
  const tdee = Math.round(bmr * stats.activityMultiplier);

  let targetCalories = tdee;
  if (stats.goal === 'fat_loss') targetCalories = tdee - 400;
  if (stats.goal === 'muscle_gain') targetCalories = tdee + 250;

  const minFloor = stats.gender === 'female' ? 1200 : 1500;
  targetCalories = Math.max(targetCalories, minFloor);

  const proteinGrams = Math.round(stats.weightKg * (stats.goal === 'muscle_gain' ? 2.0 : 1.6));
  const fatGrams = Math.round((targetCalories * 0.25) / 9);
  const carbGrams = Math.max(50, Math.round((targetCalories - (proteinGrams * 4 + fatGrams * 9)) / 4));

  return {
    calories: targetCalories,
    protein: proteinGrams,
    carbs: carbGrams,
    fats: fatGrams,
  };
}
