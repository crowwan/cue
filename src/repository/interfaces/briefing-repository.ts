import { MorningBriefing } from '../../domain/briefing';

// 모닝 브리핑 저장소 인터페이스
export interface BriefingRepository {
  // 브리핑 저장
  save(briefing: MorningBriefing): Promise<void>;

  // 날짜로 브리핑 조회
  findByDate(date: string): Promise<MorningBriefing | null>;

  // 최근 N일 브리핑 조회
  findRecent(days: number): Promise<MorningBriefing[]>;

  // 브리핑 업데이트
  update(briefing: MorningBriefing): Promise<void>;
}
