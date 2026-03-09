import type { SQLiteDatabase } from 'expo-sqlite';
import type { MealRecord, FoodItem, NutritionSummary } from '../../domain/meal';
import type { MealRepository } from '../interfaces/meal-repository';

// DB 행 타입 (SQLite 쿼리 결과)
interface MealRow {
  id: string;
  date: string;
  meal_type: string;
  photo_uri: string;
  foods: string;
  total_calories: number;
  total_carbs: number;
  total_protein: number;
  total_fat: number;
  coaching_message: string;
  coaching_emphasis: string;
  created_at: string;
  updated_at: string;
}

// DB 행을 도메인 모델로 변환
function rowToMealRecord(row: MealRow): MealRecord {
  return {
    id: row.id,
    date: row.date,
    mealType: row.meal_type as MealRecord['mealType'],
    photoUri: row.photo_uri,
    foods: JSON.parse(row.foods) as FoodItem[],
    totalCalories: row.total_calories,
    totalCarbs: row.total_carbs,
    totalProtein: row.total_protein,
    totalFat: row.total_fat,
    coachingMessage: row.coaching_message,
    coachingEmphasis: row.coaching_emphasis as MealRecord['coachingEmphasis'],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// 기본 목표 칼로리 (MVP 기본값)
const DEFAULT_TARGET_CALORIES = 2000;

export class SqliteMealRepository implements MealRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async save(meal: MealRecord): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO meals (id, date, meal_type, photo_uri, foods, total_calories, total_carbs, total_protein, total_fat, coaching_message, coaching_emphasis, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        meal.id,
        meal.date,
        meal.mealType,
        meal.photoUri,
        JSON.stringify(meal.foods),
        meal.totalCalories,
        meal.totalCarbs,
        meal.totalProtein,
        meal.totalFat,
        meal.coachingMessage,
        meal.coachingEmphasis,
        meal.createdAt,
        meal.updatedAt,
      ]
    );
  }

  async findByDate(date: string): Promise<MealRecord[]> {
    const rows = await this.db.getAllAsync<MealRow>(
      'SELECT * FROM meals WHERE date = ? ORDER BY created_at DESC',
      [date]
    );
    return rows.map(rowToMealRecord);
  }

  async findById(id: string): Promise<MealRecord | null> {
    const row = await this.db.getFirstAsync<MealRow>(
      'SELECT * FROM meals WHERE id = ?',
      [id]
    );
    return row ? rowToMealRecord(row) : null;
  }

  async getDailySummary(date: string): Promise<NutritionSummary> {
    const row = await this.db.getFirstAsync<{
      total_calories: number;
      total_carbs: number;
      total_protein: number;
      total_fat: number;
      meal_count: number;
    }>(
      `SELECT
        COALESCE(SUM(total_calories), 0) as total_calories,
        COALESCE(SUM(total_carbs), 0) as total_carbs,
        COALESCE(SUM(total_protein), 0) as total_protein,
        COALESCE(SUM(total_fat), 0) as total_fat,
        COUNT(*) as meal_count
       FROM meals WHERE date = ?`,
      [date]
    );

    return {
      date,
      totalCalories: row?.total_calories ?? 0,
      totalCarbs: row?.total_carbs ?? 0,
      totalProtein: row?.total_protein ?? 0,
      totalFat: row?.total_fat ?? 0,
      targetCalories: DEFAULT_TARGET_CALORIES,
      mealCount: row?.meal_count ?? 0,
    };
  }

  async deleteById(id: string): Promise<void> {
    await this.db.runAsync('DELETE FROM meals WHERE id = ?', [id]);
  }

  async update(meal: MealRecord): Promise<void> {
    await this.db.runAsync(
      `UPDATE meals SET
        date = ?, meal_type = ?, photo_uri = ?, foods = ?,
        total_calories = ?, total_carbs = ?, total_protein = ?, total_fat = ?,
        coaching_message = ?, coaching_emphasis = ?, updated_at = ?
       WHERE id = ?`,
      [
        meal.date,
        meal.mealType,
        meal.photoUri,
        JSON.stringify(meal.foods),
        meal.totalCalories,
        meal.totalCarbs,
        meal.totalProtein,
        meal.totalFat,
        meal.coachingMessage,
        meal.coachingEmphasis,
        meal.updatedAt,
        meal.id,
      ]
    );
  }
}
