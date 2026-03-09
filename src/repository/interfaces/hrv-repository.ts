import { HrvRecord, StressBaseline, DailyStressSummary } from '../../domain/hrv';

// HRV 저장소 인터페이스
export interface HrvRepository {
  // HRV 기록 저장
  save(record: HrvRecord): Promise<void>;

  // HRV 기록 일괄 저장
  saveBatch(records: HrvRecord[]): Promise<void>;

  // 최근 N시간 HRV 기록 조회
  findRecent(hours: number): Promise<HrvRecord[]>;

  // 날짜 범위로 HRV 기록 조회
  findByDateRange(startDate: string, endDate: string): Promise<HrvRecord[]>;

  // 현재 스트레스 기준선 조회
  getBaseline(): Promise<StressBaseline | null>;

  // 스트레스 기준선 업데이트
  updateBaseline(baseline: StressBaseline): Promise<void>;

  // 일일 스트레스 요약 조회
  getDailySummary(date: string): Promise<DailyStressSummary | null>;

  // 최근 N일 일일 스트레스 요약 조회
  getDailySummaries(days: number): Promise<DailyStressSummary[]>;

  // 가장 최근 HRV 기록 조회
  findLatest(): Promise<HrvRecord | null>;
}
