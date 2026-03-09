import type { SQLiteDatabase } from "expo-sqlite";
import type {
  BriefingRecommendation,
  MorningBriefing,
} from "../../domain/briefing";
import type { BriefingRepository } from "../interfaces/briefing-repository";

// DB 행 타입
interface BriefingRow {
  id: string;
  date: string;
  sleep_hours: number | null;
  sleep_deep_minutes: number | null;
  sleep_rem_minutes: number | null;
  sleep_status: string | null;
  avg_stress_score: number | null;
  stress_status: string | null;
  baseline_comparison: number | null;
  step_count: number | null;
  active_calories: number | null;
  activity_status: string | null;
  total_meal_calories: number | null;
  meal_count: number | null;
  condition_summary: string;
  condition_level: string;
  recommendations: string;
  created_at: string;
  updated_at: string;
}

// DB 행을 MorningBriefing 도메인 모델로 변환
function rowToBriefing(row: BriefingRow): MorningBriefing {
  return {
    id: row.id,
    date: row.date,
    sleepHours: row.sleep_hours,
    sleepDeepMinutes: row.sleep_deep_minutes,
    sleepRemMinutes: row.sleep_rem_minutes,
    sleepStatus: row.sleep_status as MorningBriefing["sleepStatus"],
    avgStressScore: row.avg_stress_score,
    stressStatus: row.stress_status as MorningBriefing["stressStatus"],
    baselineComparison: row.baseline_comparison,
    stepCount: row.step_count,
    activeCalories: row.active_calories,
    activityStatus: row.activity_status as MorningBriefing["activityStatus"],
    totalMealCalories: row.total_meal_calories,
    mealCount: row.meal_count,
    conditionSummary: row.condition_summary,
    conditionLevel: row.condition_level as MorningBriefing["conditionLevel"],
    recommendations: JSON.parse(
      row.recommendations,
    ) as BriefingRecommendation[],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SqliteBriefingRepository implements BriefingRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async save(briefing: MorningBriefing): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO morning_briefings (
        id, date, sleep_hours, sleep_deep_minutes, sleep_rem_minutes, sleep_status,
        avg_stress_score, stress_status, baseline_comparison,
        step_count, active_calories, activity_status,
        total_meal_calories, meal_count,
        condition_summary, condition_level, recommendations,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        briefing.id,
        briefing.date,
        briefing.sleepHours,
        briefing.sleepDeepMinutes,
        briefing.sleepRemMinutes,
        briefing.sleepStatus,
        briefing.avgStressScore,
        briefing.stressStatus,
        briefing.baselineComparison,
        briefing.stepCount,
        briefing.activeCalories,
        briefing.activityStatus,
        briefing.totalMealCalories,
        briefing.mealCount,
        briefing.conditionSummary,
        briefing.conditionLevel,
        JSON.stringify(briefing.recommendations),
        briefing.createdAt,
        briefing.updatedAt,
      ],
    );
  }

  async findByDate(date: string): Promise<MorningBriefing | null> {
    const row = await this.db.getFirstAsync<BriefingRow>(
      "SELECT * FROM morning_briefings WHERE date = ?",
      [date],
    );
    return row ? rowToBriefing(row) : null;
  }

  async findRecent(days: number): Promise<MorningBriefing[]> {
    const rows = await this.db.getAllAsync<BriefingRow>(
      "SELECT * FROM morning_briefings ORDER BY date DESC LIMIT ?",
      [days],
    );
    return rows.map(rowToBriefing);
  }

  async update(briefing: MorningBriefing): Promise<void> {
    await this.db.runAsync(
      `UPDATE morning_briefings SET
        sleep_hours = ?, sleep_deep_minutes = ?, sleep_rem_minutes = ?, sleep_status = ?,
        avg_stress_score = ?, stress_status = ?, baseline_comparison = ?,
        step_count = ?, active_calories = ?, activity_status = ?,
        total_meal_calories = ?, meal_count = ?,
        condition_summary = ?, condition_level = ?, recommendations = ?,
        updated_at = ?
        WHERE id = ?`,
      [
        briefing.sleepHours,
        briefing.sleepDeepMinutes,
        briefing.sleepRemMinutes,
        briefing.sleepStatus,
        briefing.avgStressScore,
        briefing.stressStatus,
        briefing.baselineComparison,
        briefing.stepCount,
        briefing.activeCalories,
        briefing.activityStatus,
        briefing.totalMealCalories,
        briefing.mealCount,
        briefing.conditionSummary,
        briefing.conditionLevel,
        JSON.stringify(briefing.recommendations),
        briefing.updatedAt,
        briefing.id,
      ],
    );
  }
}
