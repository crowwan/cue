import { MealService } from '../meal-service';
import { GeminiService, GeminiParseError } from '../gemini-service';
import type { MealType, NutritionSummary } from '../../domain/meal';

// GeminiService 모킹
jest.mock('../gemini-service');

describe('식단 서비스', () => {
  let mealService: MealService;
  let mockGeminiService: jest.Mocked<GeminiService>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockGeminiService = {
      generateJsonWithImage: jest.fn(),
      generateJson: jest.fn(),
      generateText: jest.fn(),
      generateWithImage: jest.fn(),
    } as unknown as jest.Mocked<GeminiService>;
    mealService = new MealService(mockGeminiService);
  });

  describe('음식 사진 분석', () => {
    it('이미지를 분석하여 음식 정보를 반환한다', async () => {
      const mockResponse = {
        isFood: true,
        foods: [
          {
            name: '비빔밥',
            estimatedCalories: 520,
            carbs: 72,
            protein: 18,
            fat: 12,
            confidence: 'high',
          },
        ],
        totalCalories: 520,
        totalCarbs: 72,
        totalProtein: 18,
        totalFat: 12,
      };

      mockGeminiService.generateJsonWithImage.mockResolvedValue(mockResponse);

      const result = await mealService.analyzeMealPhoto('base64data');

      expect(result.isFood).toBe(true);
      expect(result.foods).toHaveLength(1);
      expect(result.foods[0].name).toBe('비빔밥');
      expect(result.totalCalories).toBe(520);
    });

    it('음식이 아닌 사진이면 isFood가 false로 반환된다', async () => {
      mockGeminiService.generateJsonWithImage.mockResolvedValue({
        isFood: false,
        foods: [],
        totalCalories: 0,
        totalCarbs: 0,
        totalProtein: 0,
        totalFat: 0,
      });

      const result = await mealService.analyzeMealPhoto('not-food-image');

      expect(result.isFood).toBe(false);
      expect(result.foods).toHaveLength(0);
    });

    it('여러 음식이 있는 사진을 분석한다', async () => {
      mockGeminiService.generateJsonWithImage.mockResolvedValue({
        isFood: true,
        foods: [
          { name: '비빔밥', estimatedCalories: 520, carbs: 72, protein: 18, fat: 12, confidence: 'high' },
          { name: '된장찌개', estimatedCalories: 60, carbs: 6, protein: 4, fat: 2, confidence: 'medium' },
        ],
        totalCalories: 580,
        totalCarbs: 78,
        totalProtein: 22,
        totalFat: 14,
      });

      const result = await mealService.analyzeMealPhoto('multi-food-image');

      expect(result.foods).toHaveLength(2);
      expect(result.totalCalories).toBe(580);
    });
  });

  describe('코칭 메시지 생성', () => {
    it('하루 영양 요약을 기반으로 코칭 메시지를 생성한다', async () => {
      const dailySummary: NutritionSummary = {
        date: '2026-03-09',
        totalCalories: 1200,
        totalCarbs: 150,
        totalProtein: 60,
        totalFat: 30,
        targetCalories: 2000,
        mealCount: 2,
      };

      mockGeminiService.generateJson.mockResolvedValue({
        message: '단백질이 부족해요. 저녁에 생선구이 어때요?',
        emphasis: 'positive',
      });

      const result = await mealService.generateCoachingMessage(dailySummary, '18:00');

      expect(result.message).toContain('단백질');
      expect(result.emphasis).toBe('positive');
    });

    it('코칭 메시지의 emphasis는 positive, warning, neutral 중 하나이다', async () => {
      const dailySummary: NutritionSummary = {
        date: '2026-03-09',
        totalCalories: 2500,
        totalCarbs: 300,
        totalProtein: 80,
        totalFat: 60,
        targetCalories: 2000,
        mealCount: 3,
      };

      mockGeminiService.generateJson.mockResolvedValue({
        message: '오늘은 좀 많이 먹었지만 괜찮아요.',
        emphasis: 'warning',
      });

      const result = await mealService.generateCoachingMessage(dailySummary, '21:00');

      expect(['positive', 'warning', 'neutral']).toContain(result.emphasis);
    });
  });

  describe('시간대별 식사 타입 자동 분류', () => {
    const testCases: Array<{ hour: number; minute: number; expected: MealType; description: string }> = [
      { hour: 5, minute: 0, expected: 'breakfast', description: '05:00은 아침이다' },
      { hour: 7, minute: 30, expected: 'breakfast', description: '07:30은 아침이다' },
      { hour: 9, minute: 59, expected: 'breakfast', description: '09:59는 아침이다' },
      { hour: 10, minute: 0, expected: 'lunch', description: '10:00은 점심이다' },
      { hour: 12, minute: 0, expected: 'lunch', description: '12:00은 점심이다' },
      { hour: 13, minute: 59, expected: 'lunch', description: '13:59는 점심이다' },
      { hour: 14, minute: 0, expected: 'snack', description: '14:00은 간식이다' },
      { hour: 16, minute: 59, expected: 'snack', description: '16:59는 간식이다' },
      { hour: 17, minute: 0, expected: 'dinner', description: '17:00은 저녁이다' },
      { hour: 20, minute: 59, expected: 'dinner', description: '20:59는 저녁이다' },
      { hour: 21, minute: 0, expected: 'snack', description: '21:00은 간식이다' },
      { hour: 23, minute: 59, expected: 'snack', description: '23:59는 간식이다' },
      { hour: 0, minute: 0, expected: 'snack', description: '00:00은 간식이다' },
      { hour: 4, minute: 59, expected: 'snack', description: '04:59는 간식이다' },
    ];

    testCases.forEach(({ hour, minute, expected, description }) => {
      it(description, () => {
        const date = new Date(2026, 2, 9, hour, minute);
        const result = mealService.getMealTypeByTime(date);
        expect(result).toBe(expected);
      });
    });
  });
});
