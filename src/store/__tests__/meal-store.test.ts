import { useMealStore } from '../meal-store';
import type { MealRecord, NutritionSummary } from '../../domain/meal';

// 테스트용 식사 기록 생성 헬퍼
function createTestMeal(overrides: Partial<MealRecord> = {}): MealRecord {
  return {
    id: 'test-id-1',
    date: '2026-03-09',
    mealType: 'lunch',
    photoUri: '/photo.jpg',
    foods: [
      {
        name: '비빔밥',
        estimatedCalories: 520,
        carbs: 72,
        protein: 18,
        fat: 12,
        confidence: 'high' as const,
      },
    ],
    totalCalories: 520,
    totalCarbs: 72,
    totalProtein: 18,
    totalFat: 12,
    coachingMessage: '좋아요!',
    coachingEmphasis: 'positive',
    createdAt: '2026-03-09T12:00:00.000Z',
    updatedAt: '2026-03-09T12:00:00.000Z',
    ...overrides,
  };
}

describe('식단 스토어', () => {
  beforeEach(() => {
    // 스토어 초기화
    useMealStore.setState({
      todayMeals: [],
      dailySummary: null,
      isAnalyzing: false,
      analysisError: null,
      selectedDate: '2026-03-09',
    });
  });

  describe('초기 상태', () => {
    it('초기 상태가 올바르게 설정된다', () => {
      const state = useMealStore.getState();

      expect(state.todayMeals).toEqual([]);
      expect(state.dailySummary).toBeNull();
      expect(state.isAnalyzing).toBe(false);
      expect(state.analysisError).toBeNull();
    });
  });

  describe('식사 목록 관리', () => {
    it('식사 기록을 추가한다', () => {
      const meal = createTestMeal();

      useMealStore.getState().addMeal(meal);

      const state = useMealStore.getState();
      expect(state.todayMeals).toHaveLength(1);
      expect(state.todayMeals[0].id).toBe('test-id-1');
    });

    it('식사 목록을 설정한다', () => {
      const meals = [
        createTestMeal({ id: '1' }),
        createTestMeal({ id: '2' }),
      ];

      useMealStore.getState().setTodayMeals(meals);

      expect(useMealStore.getState().todayMeals).toHaveLength(2);
    });

    it('일일 요약을 설정한다', () => {
      const summary: NutritionSummary = {
        date: '2026-03-09',
        totalCalories: 1500,
        totalCarbs: 200,
        totalProtein: 80,
        totalFat: 40,
        targetCalories: 2000,
        mealCount: 3,
      };

      useMealStore.getState().setDailySummary(summary);

      expect(useMealStore.getState().dailySummary).toEqual(summary);
    });
  });

  describe('분석 상태 관리', () => {
    it('분석 시작 시 로딩 상태가 true가 된다', () => {
      useMealStore.getState().setAnalyzing(true);

      expect(useMealStore.getState().isAnalyzing).toBe(true);
      expect(useMealStore.getState().analysisError).toBeNull();
    });

    it('분석 완료 시 로딩 상태가 false가 된다', () => {
      useMealStore.getState().setAnalyzing(true);
      useMealStore.getState().setAnalyzing(false);

      expect(useMealStore.getState().isAnalyzing).toBe(false);
    });

    it('분석 에러를 설정한다', () => {
      useMealStore.getState().setAnalysisError('분석에 실패했어요.');

      expect(useMealStore.getState().analysisError).toBe('분석에 실패했어요.');
      expect(useMealStore.getState().isAnalyzing).toBe(false);
    });

    it('에러 설정 시 로딩 상태가 false가 된다', () => {
      useMealStore.getState().setAnalyzing(true);
      useMealStore.getState().setAnalysisError('에러 발생');

      expect(useMealStore.getState().isAnalyzing).toBe(false);
    });
  });
});
