import type { MealType, NutritionSummary, CoachingEmphasis } from '../domain/meal';
import type { GeminiService } from './gemini-service';

// 기본 목표 칼로리 (MVP 기본값)
const DEFAULT_TARGET_CALORIES = 2000;

// 기본 매크로 비율 (MVP 기본값)
const DEFAULT_MACRO_RATIO = {
  carbsPercent: 50,
  proteinPercent: 30,
  fatPercent: 20,
};

// 음식 분석 API 응답 타입
export interface MealAnalysisResult {
  readonly isFood: boolean;
  readonly foods: ReadonlyArray<{
    readonly name: string;
    readonly estimatedCalories: number;
    readonly carbs: number;
    readonly protein: number;
    readonly fat: number;
    readonly confidence: 'high' | 'medium' | 'low';
  }>;
  readonly totalCalories: number;
  readonly totalCarbs: number;
  readonly totalProtein: number;
  readonly totalFat: number;
}

// 코칭 메시지 응답 타입
export interface CoachingResult {
  readonly message: string;
  readonly emphasis: CoachingEmphasis;
}

// 음식 분석 프롬프트
const MEAL_ANALYSIS_PROMPT = `당신은 음식 영양 분석 전문가입니다.
첨부된 음식 사진을 분석하여 다음 JSON 형식으로 응답하세요.

규칙:
1. 사진에 보이는 모든 음식 항목을 개별적으로 식별하세요.
2. 한국 음식인 경우 한국어 음식명을 사용하세요.
3. 칼로리와 영양소는 일반적인 1인분 기준으로 추정하세요.
4. 확신할 수 없는 항목은 가장 유사한 음식으로 추정하되, confidence를 "low"로 설정하세요.
5. 음식이 아닌 사진이면 isFood를 false로 설정하세요.

응답 JSON 형식:
{
  "isFood": true,
  "foods": [
    {
      "name": "음식명",
      "estimatedCalories": 숫자(kcal),
      "carbs": 숫자(g),
      "protein": 숫자(g),
      "fat": 숫자(g),
      "confidence": "high" | "medium" | "low"
    }
  ],
  "totalCalories": 숫자(kcal),
  "totalCarbs": 숫자(g),
  "totalProtein": 숫자(g),
  "totalFat": 숫자(g)
}

JSON만 응답하세요. 다른 텍스트는 포함하지 마세요.`;

// 코칭 메시지 프롬프트 생성
function buildCoachingPrompt(summary: NutritionSummary, currentTime: string): string {
  // 남은 칼로리 기반으로 남은 식사 수 추정
  const remainingCalories = summary.targetCalories - summary.totalCalories;
  const hour = parseInt(currentTime.split(':')[0], 10);
  let remainingMeals = '없음';
  if (hour < 10) remainingMeals = '점심, 저녁';
  else if (hour < 14) remainingMeals = '저녁';
  else if (hour < 21) remainingMeals = '저녁 또는 간식';
  else remainingMeals = '없음 (내일 조절)';

  // 목표 그램 계산 (2000kcal 기준)
  const targetCarbs = Math.round((summary.targetCalories * DEFAULT_MACRO_RATIO.carbsPercent / 100) / 4);
  const targetProtein = Math.round((summary.targetCalories * DEFAULT_MACRO_RATIO.proteinPercent / 100) / 4);
  const targetFat = Math.round((summary.targetCalories * DEFAULT_MACRO_RATIO.fatPercent / 100) / 9);

  return `당신은 친근하고 전문적인 영양 코치입니다.
사용자의 오늘 식단 데이터를 분석하여 다음 식사에 대한 조언을 제공하세요.

사용자 데이터:
- 일일 목표 칼로리: ${summary.targetCalories} kcal
- 목표 매크로 비율: 탄수화물 ${DEFAULT_MACRO_RATIO.carbsPercent}%, 단백질 ${DEFAULT_MACRO_RATIO.proteinPercent}%, 지방 ${DEFAULT_MACRO_RATIO.fatPercent}%
- 현재까지 섭취:
  - 총 칼로리: ${summary.totalCalories} kcal
  - 탄수화물: ${summary.totalCarbs}g (목표 ${targetCarbs}g)
  - 단백질: ${summary.totalProtein}g (목표 ${targetProtein}g)
  - 지방: ${summary.totalFat}g (목표 ${targetFat}g)
- 남은 식사: ${remainingMeals}
- 현재 시각: ${currentTime}

규칙:
1. 한국어로 답변하세요.
2. 반말(~해요 체)로 친근하게 작성하세요.
3. 2문장 이내로 간결하게 작성하세요.
4. 구체적인 음식 추천을 1개 이상 포함하세요.
5. 긍정적인 톤을 유지하되, 과잉 섭취 시에는 부드럽게 경고하세요.

응답 JSON 형식:
{
  "message": "코칭 메시지 텍스트",
  "emphasis": "positive" | "warning" | "neutral"
}

JSON만 응답하세요.`;
}

export class MealService {
  constructor(private readonly geminiService: GeminiService) {}

  // 음식 사진 분석
  async analyzeMealPhoto(imageBase64: string): Promise<MealAnalysisResult> {
    return this.geminiService.generateJsonWithImage<MealAnalysisResult>(
      imageBase64,
      'image/jpeg',
      MEAL_ANALYSIS_PROMPT
    );
  }

  // 코칭 메시지 생성
  async generateCoachingMessage(
    dailySummary: NutritionSummary,
    currentTime: string
  ): Promise<CoachingResult> {
    const prompt = buildCoachingPrompt(dailySummary, currentTime);
    return this.geminiService.generateJson<CoachingResult>(prompt);
  }

  // 시간대별 식사 타입 자동 분류
  getMealTypeByTime(date: Date): MealType {
    const hour = date.getHours();

    if (hour >= 5 && hour <= 9) return 'breakfast';
    if (hour >= 10 && hour <= 13) return 'lunch';
    if (hour >= 14 && hour <= 16) return 'snack';
    if (hour >= 17 && hour <= 20) return 'dinner';
    // 21:00~04:59
    return 'snack';
  }
}
