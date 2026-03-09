import { StressLevel } from './hrv';

// 수면 상태
export type SleepStatus = 'good' | 'moderate' | 'poor';

// 활동 상태
export type ActivityStatus = 'achieved' | 'moderate' | 'insufficient';

// 컨디션 레벨
export type ConditionLevel = 'good' | 'moderate' | 'poor';

// 추천 행동 아이콘 유형
export type RecommendationIcon = 'exercise' | 'food' | 'rest' | 'focus' | 'social';

// 브리핑 추천 항목
export interface BriefingRecommendation {
  readonly icon: RecommendationIcon;
  readonly text: string;
}

// 모닝 브리핑
export interface MorningBriefing {
  readonly id: string;
  readonly date: string;

  // 수면 데이터 (HealthKit)
  readonly sleepHours: number | null;
  readonly sleepDeepMinutes: number | null;
  readonly sleepRemMinutes: number | null;
  readonly sleepStatus: SleepStatus | null;

  // HRV/스트레스 데이터
  readonly avgStressScore: number | null;
  readonly stressStatus: StressLevel | null;
  readonly baselineComparison: number | null;

  // 활동 데이터
  readonly stepCount: number | null;
  readonly activeCalories: number | null;
  readonly activityStatus: ActivityStatus | null;

  // 식단 데이터 (기능 1 연동)
  readonly totalMealCalories: number | null;
  readonly mealCount: number | null;

  // AI 생성 데이터
  readonly conditionSummary: string;
  readonly conditionLevel: ConditionLevel;
  readonly recommendations: ReadonlyArray<BriefingRecommendation>;

  readonly createdAt: string;
  readonly updatedAt: string;
}

// 모닝 브리핑 생성에 필요한 입력
type CreateMorningBriefingInput = Omit<MorningBriefing, 'id' | 'createdAt' | 'updatedAt'>;

// 모닝 브리핑 생성 헬퍼
export function createMorningBriefing(params: CreateMorningBriefingInput): MorningBriefing {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    ...params,
    createdAt: now,
    updatedAt: now,
  };
}
