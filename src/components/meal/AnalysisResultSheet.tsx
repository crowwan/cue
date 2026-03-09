import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import type { MealType, CoachingEmphasis } from '../../domain/meal';
import type { MealAnalysisResult, CoachingResult } from '../../service/meal-service';
import { MacroSummary } from './MacroSummary';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/design';

interface AnalysisResultSheetProps {
  readonly photoUri: string;
  readonly analysisResult: MealAnalysisResult;
  readonly coachingResult: CoachingResult | null;
  readonly defaultMealType: MealType;
  readonly onSave: (mealType: MealType) => void;
  readonly onCancel: () => void;
}

// 식사 타입 옵션
const MEAL_TYPE_OPTIONS: ReadonlyArray<{ value: MealType; label: string }> = [
  { value: 'breakfast', label: '아침' },
  { value: 'lunch', label: '점심' },
  { value: 'dinner', label: '저녁' },
  { value: 'snack', label: '간식' },
];

// 코칭 메시지 강조 배경색
const EMPHASIS_COLORS: Record<CoachingEmphasis, string> = {
  positive: '#1a3a2a',
  warning: '#3a2a1a',
  neutral: '#1a2a3a',
};

// 분석 결과 바텀시트 컴포넌트
export function AnalysisResultSheet({
  photoUri,
  analysisResult,
  coachingResult,
  defaultMealType,
  onSave,
  onCancel,
}: AnalysisResultSheetProps) {
  const [selectedMealType, setSelectedMealType] = useState<MealType>(defaultMealType);

  // 음식 불인식 상태
  if (!analysisResult.isFood) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContent}>
          <Text style={styles.errorEmoji}>🤔</Text>
          <Text style={styles.errorTitle}>음식을 인식하지 못했어요</Text>
          <Text style={styles.errorSubtitle}>
            음식이 잘 보이는 사진으로 다시 시도해주세요
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={onCancel}>
            <Text style={styles.retryButtonText}>다시 시도</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* 촬영 사진 */}
      <Image source={{ uri: photoUri }} style={styles.photo} />

      {/* 총 칼로리 (대형 볼드 숫자) */}
      <View style={styles.calorieSection}>
        <Text style={styles.totalCalories}>{analysisResult.totalCalories}</Text>
        <Text style={styles.calorieUnit}>kcal</Text>
      </View>

      {/* 음식 항목별 목록 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>인식된 음식</Text>
        {analysisResult.foods.map((food, index) => (
          <View key={`${food.name}-${index}`} style={styles.foodItem}>
            <View style={styles.foodNameRow}>
              <Text style={styles.foodName}>{food.name}</Text>
              {food.confidence === 'low' && (
                <Text style={styles.lowConfidence}>추정</Text>
              )}
            </View>
            <Text style={styles.foodCalories}>{food.estimatedCalories} kcal</Text>
            <Text style={styles.foodMacro}>
              탄 {food.carbs}g / 단 {food.protein}g / 지 {food.fat}g
            </Text>
          </View>
        ))}
      </View>

      {/* 매크로 가로 막대 바 */}
      <View style={styles.section}>
        <MacroSummary
          carbs={analysisResult.totalCarbs}
          protein={analysisResult.totalProtein}
          fat={analysisResult.totalFat}
        />
      </View>

      {/* AI 코칭 메시지 카드 */}
      {coachingResult && (
        <View
          style={[
            styles.coachingCard,
            { backgroundColor: EMPHASIS_COLORS[coachingResult.emphasis] },
          ]}
        >
          <View style={styles.coachingBorder} />
          <Text style={styles.coachingMessage}>{coachingResult.message}</Text>
        </View>
      )}

      {/* 식사 타입 선택 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>식사 타입</Text>
        <View style={styles.mealTypeRow}>
          {MEAL_TYPE_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.mealTypeButton,
                selectedMealType === option.value && styles.mealTypeButtonActive,
              ]}
              onPress={() => setSelectedMealType(option.value)}
            >
              <Text
                style={[
                  styles.mealTypeText,
                  selectedMealType === option.value && styles.mealTypeTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 저장/취소 버튼 */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelButtonText}>취소</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={() => onSave(selectedMealType)}
        >
          <Text style={styles.saveButtonText}>저장</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SPACING.xxxl,
  },
  photo: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },

  // 칼로리 섹션
  calorieSection: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
    gap: SPACING.sm,
  },
  totalCalories: {
    fontSize: FONT_SIZE.hero,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  calorieUnit: {
    fontSize: FONT_SIZE.xl,
    color: COLORS.textSecondary,
  },

  // 섹션
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
  },

  // 음식 항목
  foodItem: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  foodNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodName: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  lowConfidence: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.warning,
    fontStyle: 'italic',
  },
  foodCalories: {
    fontSize: FONT_SIZE.md,
    color: COLORS.brand,
    marginTop: SPACING.xs,
  },
  foodMacro: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  // 코칭 카드
  coachingCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
  },
  coachingBorder: {
    width: 3,
    backgroundColor: COLORS.brand,
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.md,
  },
  coachingMessage: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
    lineHeight: 22,
  },

  // 식사 타입 선택
  mealTypeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  mealTypeButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.card,
    alignItems: 'center',
  },
  mealTypeButtonActive: {
    backgroundColor: COLORS.brand,
  },
  mealTypeText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  mealTypeTextActive: {
    color: COLORS.white,
  },

  // 액션 버튼
  actionRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saveButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.brand,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.white,
  },

  // 에러 상태
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xxxl,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  errorTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  errorSubtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xxl,
  },
  retryButton: {
    backgroundColor: COLORS.brand,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
  },
  retryButtonText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.white,
  },
});
