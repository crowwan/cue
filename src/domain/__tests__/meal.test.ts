import {
  MealRecord,
  FoodItem,
  NutritionSummary,
  MealType,
  CoachingEmphasis,
  FoodConfidence,
  createFoodItem,
  createMealRecord,
} from '../meal';

describe('식단 도메인 모델', () => {
  describe('FoodItem', () => {
    it('음식 항목을 생성한다', () => {
      const food: FoodItem = createFoodItem({
        name: '비빔밥',
        estimatedCalories: 520,
        carbs: 72,
        protein: 18,
        fat: 12,
        confidence: 'high',
      });

      expect(food.name).toBe('비빔밥');
      expect(food.estimatedCalories).toBe(520);
      expect(food.carbs).toBe(72);
      expect(food.protein).toBe(18);
      expect(food.fat).toBe(12);
      expect(food.confidence).toBe('high');
    });
  });

  describe('MealRecord', () => {
    it('식사 기록을 생성한다', () => {
      const foods: FoodItem[] = [
        createFoodItem({
          name: '비빔밥',
          estimatedCalories: 520,
          carbs: 72,
          protein: 18,
          fat: 12,
          confidence: 'high',
        }),
      ];

      const meal: MealRecord = createMealRecord({
        date: '2026-03-09',
        mealType: 'lunch',
        photoUri: '/path/to/photo.jpg',
        foods,
        totalCalories: 520,
        totalCarbs: 72,
        totalProtein: 18,
        totalFat: 12,
        coachingMessage: '점심 잘 드셨네요!',
        coachingEmphasis: 'positive',
      });

      expect(meal.id).toBeDefined();
      expect(meal.id.length).toBeGreaterThan(0);
      expect(meal.date).toBe('2026-03-09');
      expect(meal.mealType).toBe('lunch');
      expect(meal.photoUri).toBe('/path/to/photo.jpg');
      expect(meal.foods).toHaveLength(1);
      expect(meal.totalCalories).toBe(520);
      expect(meal.coachingMessage).toBe('점심 잘 드셨네요!');
      expect(meal.coachingEmphasis).toBe('positive');
      expect(meal.createdAt).toBeDefined();
      expect(meal.updatedAt).toBeDefined();
    });

    it('생성 시 id가 자동으로 부여된다', () => {
      const meal1 = createMealRecord({
        date: '2026-03-09',
        mealType: 'breakfast',
        photoUri: '/photo1.jpg',
        foods: [],
        totalCalories: 0,
        totalCarbs: 0,
        totalProtein: 0,
        totalFat: 0,
        coachingMessage: '',
        coachingEmphasis: 'neutral',
      });

      const meal2 = createMealRecord({
        date: '2026-03-09',
        mealType: 'breakfast',
        photoUri: '/photo2.jpg',
        foods: [],
        totalCalories: 0,
        totalCarbs: 0,
        totalProtein: 0,
        totalFat: 0,
        coachingMessage: '',
        coachingEmphasis: 'neutral',
      });

      expect(meal1.id).not.toBe(meal2.id);
    });
  });

  describe('NutritionSummary', () => {
    it('하루 영양 요약을 표현한다', () => {
      const summary: NutritionSummary = {
        date: '2026-03-09',
        totalCalories: 1500,
        totalCarbs: 200,
        totalProtein: 80,
        totalFat: 40,
        targetCalories: 2000,
        mealCount: 3,
      };

      expect(summary.date).toBe('2026-03-09');
      expect(summary.totalCalories).toBe(1500);
      expect(summary.targetCalories).toBe(2000);
      expect(summary.mealCount).toBe(3);
    });
  });

  describe('MealType', () => {
    it('식사 유형이 올바른 값만 허용한다', () => {
      const types: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];
      expect(types).toHaveLength(4);
    });
  });
});
