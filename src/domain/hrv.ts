// 스트레스 레벨 5단계
export type StressLevel = 'very_low' | 'low' | 'moderate' | 'high' | 'very_high';

// HRV 측정 기록
export interface HrvRecord {
  readonly id: string;
  readonly sdnn: number;
  readonly hrvScore: number;
  readonly stressScore: number;
  readonly stressLevel: StressLevel;
  readonly measuredAt: string;
  readonly source: string;
  readonly createdAt: string;
}

// 스트레스 기준선 (7일 이동 평균)
export interface StressBaseline {
  readonly id: string;
  readonly movingAverage7d: number;
  readonly dataPointCount: number;
  readonly isEstablished: boolean;
  readonly updatedAt: string;
}

// 일일 스트레스 요약
export interface DailyStressSummary {
  readonly date: string;
  readonly avgStressScore: number;
  readonly maxStressScore: number;
  readonly minStressScore: number;
  readonly measurementCount: number;
  readonly avgSdnn: number;
}

// HRV 기록 생성에 필요한 입력
type CreateHrvRecordInput = Omit<HrvRecord, 'id' | 'createdAt'>;

// HRV 측정 기록 생성 헬퍼
export function createHrvRecord(params: CreateHrvRecordInput): HrvRecord {
  return {
    id: crypto.randomUUID(),
    ...params,
    createdAt: new Date().toISOString(),
  };
}

// 스트레스 기준선 생성에 필요한 입력
type CreateStressBaselineInput = Omit<StressBaseline, 'id' | 'updatedAt'>;

// 스트레스 기준선 생성 헬퍼
export function createStressBaseline(params: CreateStressBaselineInput): StressBaseline {
  return {
    id: crypto.randomUUID(),
    ...params,
    updatedAt: new Date().toISOString(),
  };
}
