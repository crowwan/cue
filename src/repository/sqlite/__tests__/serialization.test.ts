import { FoodItem } from '../../../domain/meal';
import { BriefingRecommendation } from '../../../domain/briefing';

describe('Repository JSON 직렬화/역직렬화', () => {
  describe('FoodItem 배열', () => {
    it('FoodItem 배열을 JSON 문자열로 직렬화한다', () => {
      const foods: FoodItem[] = [
        {
          name: '비빔밥',
          estimatedCalories: 520,
          carbs: 72,
          protein: 18,
          fat: 12,
          confidence: 'high',
        },
        {
          name: '된장찌개',
          estimatedCalories: 60,
          carbs: 6,
          protein: 4,
          fat: 2,
          confidence: 'medium',
        },
      ];

      const json = JSON.stringify(foods);
      const parsed = JSON.parse(json) as FoodItem[];

      expect(parsed).toHaveLength(2);
      expect(parsed[0].name).toBe('비빔밥');
      expect(parsed[0].estimatedCalories).toBe(520);
      expect(parsed[1].name).toBe('된장찌개');
      expect(parsed[1].confidence).toBe('medium');
    });

    it('빈 배열을 직렬화한다', () => {
      const foods: FoodItem[] = [];
      const json = JSON.stringify(foods);
      const parsed = JSON.parse(json) as FoodItem[];

      expect(parsed).toHaveLength(0);
      expect(json).toBe('[]');
    });

    it('한글 음식명이 올바르게 직렬화/역직렬화된다', () => {
      const foods: FoodItem[] = [
        {
          name: '김치찌개 (돼지고기)',
          estimatedCalories: 150,
          carbs: 10,
          protein: 12,
          fat: 6,
          confidence: 'high',
        },
      ];

      const json = JSON.stringify(foods);
      const parsed = JSON.parse(json) as FoodItem[];

      expect(parsed[0].name).toBe('김치찌개 (돼지고기)');
    });
  });

  describe('BriefingRecommendation 배열', () => {
    it('추천 배열을 JSON 문자열로 직렬화한다', () => {
      const recs: BriefingRecommendation[] = [
        { icon: 'focus', text: '오전 집중 업무에 활용하세요' },
        { icon: 'food', text: '단백질 위주 아침 식사를 추천해요' },
      ];

      const json = JSON.stringify(recs);
      const parsed = JSON.parse(json) as BriefingRecommendation[];

      expect(parsed).toHaveLength(2);
      expect(parsed[0].icon).toBe('focus');
      expect(parsed[0].text).toBe('오전 집중 업무에 활용하세요');
      expect(parsed[1].icon).toBe('food');
    });

    it('빈 추천 배열을 직렬화한다', () => {
      const recs: BriefingRecommendation[] = [];
      const json = JSON.stringify(recs);

      expect(json).toBe('[]');
    });
  });
});
