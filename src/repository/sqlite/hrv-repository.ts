import type { SQLiteDatabase } from 'expo-sqlite';
import type { HrvRecord, StressBaseline, DailyStressSummary } from '../../domain/hrv';
import type { HrvRepository } from '../interfaces/hrv-repository';

// DB 행 타입 (HRV 기록)
interface HrvRow {
  id: string;
  sdnn: number;
  hrv_score: number;
  stress_score: number;
  stress_level: string;
  measured_at: string;
  source: string;
  created_at: string;
}

// DB 행 타입 (기준선)
interface BaselineRow {
  id: string;
  moving_average_7d: number;
  data_point_count: number;
  is_established: number;
  updated_at: string;
}

// DB 행 타입 (일일 요약)
interface DailySummaryRow {
  date: string;
  avg_stress_score: number;
  max_stress_score: number;
  min_stress_score: number;
  measurement_count: number;
  avg_sdnn: number;
}

// DB 행을 HrvRecord 도메인 모델로 변환
function rowToHrvRecord(row: HrvRow): HrvRecord {
  return {
    id: row.id,
    sdnn: row.sdnn,
    hrvScore: row.hrv_score,
    stressScore: row.stress_score,
    stressLevel: row.stress_level as HrvRecord['stressLevel'],
    measuredAt: row.measured_at,
    source: row.source,
    createdAt: row.created_at,
  };
}

// DB 행을 StressBaseline 도메인 모델로 변환
function rowToBaseline(row: BaselineRow): StressBaseline {
  return {
    id: row.id,
    movingAverage7d: row.moving_average_7d,
    dataPointCount: row.data_point_count,
    isEstablished: row.is_established === 1,
    updatedAt: row.updated_at,
  };
}

// DB 행을 DailyStressSummary 도메인 모델로 변환
function rowToDailySummary(row: DailySummaryRow): DailyStressSummary {
  return {
    date: row.date,
    avgStressScore: row.avg_stress_score,
    maxStressScore: row.max_stress_score,
    minStressScore: row.min_stress_score,
    measurementCount: row.measurement_count,
    avgSdnn: row.avg_sdnn,
  };
}

export class SqliteHrvRepository implements HrvRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async save(record: HrvRecord): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO hrv_records (id, sdnn, hrv_score, stress_score, stress_level, measured_at, source, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.sdnn,
        record.hrvScore,
        record.stressScore,
        record.stressLevel,
        record.measuredAt,
        record.source,
        record.createdAt,
      ]
    );
  }

  async saveBatch(records: HrvRecord[]): Promise<void> {
    await this.db.withTransactionAsync(async () => {
      for (const record of records) {
        await this.save(record);
      }
    });
  }

  async findRecent(hours: number): Promise<HrvRecord[]> {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    const rows = await this.db.getAllAsync<HrvRow>(
      'SELECT * FROM hrv_records WHERE measured_at >= ? ORDER BY measured_at DESC',
      [cutoff]
    );
    return rows.map(rowToHrvRecord);
  }

  async findByDateRange(startDate: string, endDate: string): Promise<HrvRecord[]> {
    const rows = await this.db.getAllAsync<HrvRow>(
      'SELECT * FROM hrv_records WHERE measured_at >= ? AND measured_at < ? ORDER BY measured_at ASC',
      [startDate, endDate]
    );
    return rows.map(rowToHrvRecord);
  }

  async getBaseline(): Promise<StressBaseline | null> {
    const row = await this.db.getFirstAsync<BaselineRow>(
      'SELECT * FROM stress_baselines ORDER BY updated_at DESC LIMIT 1'
    );
    return row ? rowToBaseline(row) : null;
  }

  async updateBaseline(baseline: StressBaseline): Promise<void> {
    // UPSERT: 기존 기준선이 있으면 업데이트, 없으면 삽입
    await this.db.runAsync(
      `INSERT INTO stress_baselines (id, moving_average_7d, data_point_count, is_established, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         moving_average_7d = excluded.moving_average_7d,
         data_point_count = excluded.data_point_count,
         is_established = excluded.is_established,
         updated_at = excluded.updated_at`,
      [
        baseline.id,
        baseline.movingAverage7d,
        baseline.dataPointCount,
        baseline.isEstablished ? 1 : 0,
        baseline.updatedAt,
      ]
    );
  }

  async getDailySummary(date: string): Promise<DailyStressSummary | null> {
    const row = await this.db.getFirstAsync<DailySummaryRow>(
      'SELECT * FROM daily_stress_summaries WHERE date = ?',
      [date]
    );
    return row ? rowToDailySummary(row) : null;
  }

  async getDailySummaries(days: number): Promise<DailyStressSummary[]> {
    const rows = await this.db.getAllAsync<DailySummaryRow>(
      'SELECT * FROM daily_stress_summaries ORDER BY date DESC LIMIT ?',
      [days]
    );
    return rows.map(rowToDailySummary);
  }

  async findLatest(): Promise<HrvRecord | null> {
    const row = await this.db.getFirstAsync<HrvRow>(
      'SELECT * FROM hrv_records ORDER BY measured_at DESC LIMIT 1'
    );
    return row ? rowToHrvRecord(row) : null;
  }
}
