import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import type { MealRecord, MealType } from '../../domain/meal';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/design';

interface MealCardProps {
  readonly meal: MealRecord;
  readonly onPress?: (meal: MealRecord) => void;
}

// 식사 타입 한글 표시
const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: '아침',
  lunch: '점심',
  dinner: '저녁',
  snack: '간식',
};

// 식사 시간 포맷 (HH:mm)
function formatTime(isoString: string): string {
  const date = new Date(isoString);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// 음식 이름 요약 (첫 번째 + 외 N개)
function getFoodSummary(meal: MealRecord): string {
  if (meal.foods.length === 0) return '음식 없음';
  const firstName = meal.foods[0].name;
  if (meal.foods.length === 1) return firstName;
  return `${firstName} 외 ${meal.foods.length - 1}개`;
}

// 식사 카드 컴포넌트
export function MealCard({ meal, onPress }: MealCardProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress?.(meal)}
      activeOpacity={0.7}
    >
      {/* 썸네일 이미지 */}
      <Image
        source={{ uri: meal.photoUri }}
        style={styles.thumbnail}
      />

      {/* 식사 정보 */}
      <View style={styles.infoContainer}>
        <View style={styles.topRow}>
          <Text style={styles.mealType}>{MEAL_TYPE_LABELS[meal.mealType]}</Text>
          <Text style={styles.time}>{formatTime(meal.createdAt)}</Text>
        </View>
        <Text style={styles.foodName} numberOfLines={1}>
          {getFoodSummary(meal)}
        </Text>
        <Text style={styles.calories}>{meal.totalCalories} kcal</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.border,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mealType: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.brand,
  },
  time: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textTertiary,
  },
  foodName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  calories: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
});
