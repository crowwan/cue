import {
  MorningBriefing,
  BriefingRecommendation,
  SleepStatus,
  ActivityStatus,
  ConditionLevel,
  RecommendationIcon,
  createMorningBriefing,
} from '../briefing';

describe('모닝 브리핑 도메인 모델', () => {
  describe('BriefingRecommendation', () => {
    it('추천 행동을 표현한다', () => {
      const rec: BriefingRecommendation = {
        icon: 'exercise',
        text: '가벼운 아침 산책으로 하루를 시작해보세요',
      };

      expect(rec.icon).toBe('exercise');
      expect(rec.text).toBe('가벼운 아침 산책으로 하루를 시작해보세요');
    });
  });

  describe('MorningBriefing', () => {
    it('모든 데이터가 있는 브리핑을 생성한다', () => {
      const recommendations: BriefingRecommendation[] = [
        { icon: 'focus', text: '오전 집중 업무에 활용하세요' },
        { icon: 'food', text: '단백질 위주 아침 식사를 추천해요' },
      ];

      const briefing: MorningBriefing = createMorningBriefing({
        date: '2026-03-09',
        sleepHours: 7.2,
        sleepDeepMinutes: 90,
        sleepRemMinutes: 120,
        sleepStatus: 'good',
        avgStressScore: 35,
        stressStatus: 'low',
        baselineComparison: -5,
        stepCount: 8200,
        activeCalories: 320,
        activityStatus: 'moderate',
        totalMealCalories: 1850,
        mealCount: 3,
        conditionSummary: '어젯밤 7시간 넘게 푹 잤네요!',
        conditionLevel: 'good',
        recommendations,
      });

      expect(briefing.id).toBeDefined();
      expect(briefing.date).toBe('2026-03-09');
      expect(briefing.sleepHours).toBe(7.2);
      expect(briefing.sleepDeepMinutes).toBe(90);
      expect(briefing.sleepRemMinutes).toBe(120);
      expect(briefing.sleepStatus).toBe('good');
      expect(briefing.avgStressScore).toBe(35);
      expect(briefing.stressStatus).toBe('low');
      expect(briefing.baselineComparison).toBe(-5);
      expect(briefing.stepCount).toBe(8200);
      expect(briefing.activeCalories).toBe(320);
      expect(briefing.activityStatus).toBe('moderate');
      expect(briefing.totalMealCalories).toBe(1850);
      expect(briefing.mealCount).toBe(3);
      expect(briefing.conditionSummary).toBe('어젯밤 7시간 넘게 푹 잤네요!');
      expect(briefing.conditionLevel).toBe('good');
      expect(briefing.recommendations).toHaveLength(2);
      expect(briefing.createdAt).toBeDefined();
      expect(briefing.updatedAt).toBeDefined();
    });

    it('부분 데이터로 브리핑을 생성한다 (수면 데이터 없음)', () => {
      const briefing = createMorningBriefing({
        date: '2026-03-09',
        sleepHours: null,
        sleepDeepMinutes: null,
        sleepRemMinutes: null,
        sleepStatus: null,
        avgStressScore: 40,
        stressStatus: 'moderate',
        baselineComparison: 10,
        stepCount: 5000,
        activeCalories: 200,
        activityStatus: 'insufficient',
        totalMealCalories: null,
        mealCount: null,
        conditionSummary: '스트레스 데이터로 봤을 때 괜찮은 상태예요.',
        conditionLevel: 'moderate',
        recommendations: [
          { icon: 'exercise', text: '가벼운 아침 산책으로 하루를 시작해보세요' },
        ],
      });

      expect(briefing.sleepHours).toBeNull();
      expect(briefing.sleepDeepMinutes).toBeNull();
      expect(briefing.sleepStatus).toBeNull();
      expect(briefing.avgStressScore).toBe(40);
      expect(briefing.totalMealCalories).toBeNull();
      expect(briefing.mealCount).toBeNull();
    });

    it('생성 시 id가 자동으로 부여된다', () => {
      const briefing1 = createMorningBriefing({
        date: '2026-03-09',
        sleepHours: null,
        sleepDeepMinutes: null,
        sleepRemMinutes: null,
        sleepStatus: null,
        avgStressScore: null,
        stressStatus: null,
        baselineComparison: null,
        stepCount: null,
        activeCalories: null,
        activityStatus: null,
        totalMealCalories: null,
        mealCount: null,
        conditionSummary: '데이터가 없어요',
        conditionLevel: 'moderate',
        recommendations: [],
      });

      const briefing2 = createMorningBriefing({
        date: '2026-03-09',
        sleepHours: null,
        sleepDeepMinutes: null,
        sleepRemMinutes: null,
        sleepStatus: null,
        avgStressScore: null,
        stressStatus: null,
        baselineComparison: null,
        stepCount: null,
        activeCalories: null,
        activityStatus: null,
        totalMealCalories: null,
        mealCount: null,
        conditionSummary: '데이터가 없어요',
        conditionLevel: 'moderate',
        recommendations: [],
      });

      expect(briefing1.id).not.toBe(briefing2.id);
    });
  });

  describe('타입 정의', () => {
    it('수면 상태가 3단계로 정의된다', () => {
      const statuses: SleepStatus[] = ['good', 'moderate', 'poor'];
      expect(statuses).toHaveLength(3);
    });

    it('활동 상태가 3단계로 정의된다', () => {
      const statuses: ActivityStatus[] = ['achieved', 'moderate', 'insufficient'];
      expect(statuses).toHaveLength(3);
    });

    it('컨디션 레벨이 3단계로 정의된다', () => {
      const levels: ConditionLevel[] = ['good', 'moderate', 'poor'];
      expect(levels).toHaveLength(3);
    });

    it('추천 아이콘이 5종류로 정의된다', () => {
      const icons: RecommendationIcon[] = [
        'exercise',
        'food',
        'rest',
        'focus',
        'social',
      ];
      expect(icons).toHaveLength(5);
    });
  });
});
