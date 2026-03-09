import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/design';

interface MacroSummaryProps {
  readonly carbs: number;
  readonly protein: number;
  readonly fat: number;
  // 목표 그램 (2000kcal 기준: 탄250g, 단150g, 지44g)
  readonly targetCarbs?: number;
  readonly targetProtein?: number;
  readonly targetFat?: number;
}

// 기본 목표 그램 (2000kcal, 50/30/20 비율)
const DEFAULT_TARGET_CARBS = 250;
const DEFAULT_TARGET_PROTEIN = 150;
const DEFAULT_TARGET_FAT = 44;

// 매크로 영양소 요약 (가로 막대 바 3개)
export function MacroSummary({
  carbs,
  protein,
  fat,
  targetCarbs = DEFAULT_TARGET_CARBS,
  targetProtein = DEFAULT_TARGET_PROTEIN,
  targetFat = DEFAULT_TARGET_FAT,
}: MacroSummaryProps) {
  return (
    <View style={styles.container}>
      <MacroBar
        label="탄수화물"
        value={carbs}
        target={targetCarbs}
        color={COLORS.carbs}
      />
      <MacroBar
        label="단백질"
        value={protein}
        target={targetProtein}
        color={COLORS.protein}
      />
      <MacroBar
        label="지방"
        value={fat}
        target={targetFat}
        color={COLORS.fat}
      />
    </View>
  );
}

interface MacroBarProps {
  readonly label: string;
  readonly value: number;
  readonly target: number;
  readonly color: string;
}

function MacroBar({ label, value, target, color }: MacroBarProps) {
  const percentage = target > 0 ? Math.min((value / target) * 100, 100) : 0;

  return (
    <View style={styles.barContainer}>
      <View style={styles.barLabelRow}>
        <Text style={[styles.barLabel, { color }]}>{label}</Text>
        <Text style={styles.barValue}>{value}g</Text>
      </View>
      <View style={styles.barBackground}>
        <View
          style={[
            styles.barFill,
            { width: `${percentage}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  barContainer: {
    gap: SPACING.xs,
  },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  barValue: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  barBackground: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: BORDER_RADIUS.full,
  },
});
