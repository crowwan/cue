import { create } from 'zustand';
import type { MealRecord, NutritionSummary } from '../domain/meal';

// 식단 스토어 상태 타입
interface MealStoreState {
  // 오늘 식사 목록
  readonly todayMeals: ReadonlyArray<MealRecord>;
  // 일일 영양 요약
  readonly dailySummary: NutritionSummary | null;
  // 분석 중 여부
  readonly isAnalyzing: boolean;
  // 분석 에러 메시지
  readonly analysisError: string | null;
  // 선택된 날짜
  readonly selectedDate: string;
}

// 식단 스토어 액션 타입
interface MealStoreActions {
  // 오늘 식사 목록 설정
  setTodayMeals: (meals: ReadonlyArray<MealRecord>) => void;
  // 식사 기록 추가
  addMeal: (meal: MealRecord) => void;
  // 일일 요약 설정
  setDailySummary: (summary: NutritionSummary | null) => void;
  // 분석 상태 설정
  setAnalyzing: (isAnalyzing: boolean) => void;
  // 분석 에러 설정
  setAnalysisError: (error: string | null) => void;
  // 선택 날짜 변경
  setSelectedDate: (date: string) => void;
}

// 오늘 날짜를 YYYY-MM-DD 형식으로 반환
function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const useMealStore = create<MealStoreState & MealStoreActions>((set) => ({
  // 초기 상태
  todayMeals: [],
  dailySummary: null,
  isAnalyzing: false,
  analysisError: null,
  selectedDate: getTodayDate(),

  // 액션
  setTodayMeals: (meals) => set({ todayMeals: meals }),

  addMeal: (meal) =>
    set((state) => ({
      todayMeals: [...state.todayMeals, meal],
    })),

  setDailySummary: (summary) => set({ dailySummary: summary }),

  setAnalyzing: (isAnalyzing) =>
    set({
      isAnalyzing,
      // 분석 시작 시 이전 에러 초기화
      ...(isAnalyzing ? { analysisError: null } : {}),
    }),

  setAnalysisError: (error) =>
    set({
      analysisError: error,
      isAnalyzing: false,
    }),

  setSelectedDate: (date) => set({ selectedDate: date }),
}));
