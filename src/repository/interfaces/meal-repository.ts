import { MealRecord, NutritionSummary } from '../../domain/meal';

// 식사 저장소 인터페이스
export interface MealRepository {
  // 식사 기록 저장
  save(meal: MealRecord): Promise<void>;

  // 날짜별 식사 기록 조회
  findByDate(date: string): Promise<MealRecord[]>;

  // ID로 식사 기록 조회
  findById(id: string): Promise<MealRecord | null>;

  // 하루 영양 요약 조회
  getDailySummary(date: string): Promise<NutritionSummary>;

  // 식사 기록 삭제
  deleteById(id: string): Promise<void>;

  // 식사 기록 업데이트
  update(meal: MealRecord): Promise<void>;
}
