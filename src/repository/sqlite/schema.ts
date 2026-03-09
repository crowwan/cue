import type { SQLiteDatabase } from 'expo-sqlite';

// 마이그레이션 버전
const CURRENT_VERSION = 1;

// 마이그레이션 SQL 문
const MIGRATIONS: Record<number, string> = {
  1: `
    -- 식사 기록 테이블
    CREATE TABLE IF NOT EXISTS meals (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL,
      meal_type TEXT NOT NULL,
      photo_uri TEXT NOT NULL,
      foods TEXT NOT NULL DEFAULT '[]',
      total_calories REAL NOT NULL DEFAULT 0,
      total_carbs REAL NOT NULL DEFAULT 0,
      total_protein REAL NOT NULL DEFAULT 0,
      total_fat REAL NOT NULL DEFAULT 0,
      coaching_message TEXT NOT NULL DEFAULT '',
      coaching_emphasis TEXT NOT NULL DEFAULT 'neutral',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_meals_date ON meals(date);

    -- HRV 측정 기록 테이블
    CREATE TABLE IF NOT EXISTS hrv_records (
      id TEXT PRIMARY KEY NOT NULL,
      sdnn REAL NOT NULL,
      hrv_score INTEGER NOT NULL,
      stress_score INTEGER NOT NULL,
      stress_level TEXT NOT NULL,
      measured_at TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_hrv_records_measured_at ON hrv_records(measured_at);

    -- 스트레스 기준선 테이블
    CREATE TABLE IF NOT EXISTS stress_baselines (
      id TEXT PRIMARY KEY NOT NULL,
      moving_average_7d REAL NOT NULL,
      data_point_count INTEGER NOT NULL,
      is_established INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    -- 일일 스트레스 요약 테이블
    CREATE TABLE IF NOT EXISTS daily_stress_summaries (
      date TEXT PRIMARY KEY NOT NULL,
      avg_stress_score REAL NOT NULL,
      max_stress_score REAL NOT NULL,
      min_stress_score REAL NOT NULL,
      measurement_count INTEGER NOT NULL,
      avg_sdnn REAL NOT NULL
    );

    -- 모닝 브리핑 테이블
    CREATE TABLE IF NOT EXISTS morning_briefings (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL UNIQUE,
      sleep_hours REAL,
      sleep_deep_minutes REAL,
      sleep_rem_minutes REAL,
      sleep_status TEXT,
      avg_stress_score REAL,
      stress_status TEXT,
      baseline_comparison REAL,
      step_count INTEGER,
      active_calories REAL,
      activity_status TEXT,
      total_meal_calories REAL,
      meal_count INTEGER,
      condition_summary TEXT NOT NULL,
      condition_level TEXT NOT NULL,
      recommendations TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_morning_briefings_date ON morning_briefings(date);
  `,
};

// DB 초기화 및 마이그레이션 실행
export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  // 현재 DB 버전 확인
  const result = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= CURRENT_VERSION) {
    return;
  }

  // 마이그레이션 실행
  for (let version = currentVersion + 1; version <= CURRENT_VERSION; version++) {
    const migration = MIGRATIONS[version];
    if (migration) {
      await db.execAsync(migration);
    }
  }

  // 버전 업데이트
  await db.execAsync(`PRAGMA user_version = ${CURRENT_VERSION}`);
}
