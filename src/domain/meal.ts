// 식사 유형
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// 코칭 메시지 강조 유형
export type CoachingEmphasis = 'positive' | 'warning' | 'neutral';

// AI 인식 신뢰도
export type FoodConfidence = 'high' | 'medium' | 'low';

// 개별 음식 항목
export interface FoodItem {
  readonly name: string;
  readonly estimatedCalories: number;
  readonly carbs: number;
  readonly protein: number;
  readonly fat: number;
  readonly confidence: FoodConfidence;
}

// 식사 기록
export interface MealRecord {
  readonly id: string;
  readonly date: string;
  readonly mealType: MealType;
  readonly photoUri: string;
  readonly foods: ReadonlyArray<FoodItem>;
  readonly totalCalories: number;
  readonly totalCarbs: number;
  readonly totalProtein: number;
  readonly totalFat: number;
  readonly coachingMessage: string;
  readonly coachingEmphasis: CoachingEmphasis;
  readonly createdAt: string;
  readonly updatedAt: string;
}

// 하루 영양 요약
export interface NutritionSummary {
  readonly date: string;
  readonly totalCalories: number;
  readonly totalCarbs: number;
  readonly totalProtein: number;
  readonly totalFat: number;
  readonly targetCalories: number;
  readonly mealCount: number;
}

// 음식 항목 생성 헬퍼
export function createFoodItem(params: {
  name: string;
  estimatedCalories: number;
  carbs: number;
  protein: number;
  fat: number;
  confidence: FoodConfidence;
}): FoodItem {
  return { ...params };
}

// 식사 기록 생성에 필요한 입력
type CreateMealRecordInput = Omit<MealRecord, 'id' | 'createdAt' | 'updatedAt'>;

// 식사 기록 생성 헬퍼
export function createMealRecord(params: CreateMealRecordInput): MealRecord {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    ...params,
    createdAt: now,
    updatedAt: now,
  };
}
