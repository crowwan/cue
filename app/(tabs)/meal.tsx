import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMealStore } from '@/src/store/meal-store';
import { MealService } from '@/src/service/meal-service';
import type { MealAnalysisResult, CoachingResult } from '@/src/service/meal-service';
import { GeminiService } from '@/src/service/gemini-service';
import { createMealRecord, createFoodItem } from '@/src/domain/meal';
import type { MealRecord, MealType, FoodConfidence } from '@/src/domain/meal';

import { CalorieProgressBar } from '@/src/components/meal/CalorieProgressBar';
import { MacroSummary } from '@/src/components/meal/MacroSummary';
import { MealCard } from '@/src/components/meal/MealCard';
import { EmptyState } from '@/src/components/meal/EmptyState';
import { AnalysisLoadingOverlay } from '@/src/components/meal/AnalysisLoadingOverlay';
import { AnalysisResultSheet } from '@/src/components/meal/AnalysisResultSheet';
import { AnalysisErrorView } from '@/src/components/meal/AnalysisErrorView';
import { takePhoto, pickFromGallery } from '@/src/utils/image-picker';
import type { PickedImage } from '@/src/utils/image-picker';

import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '@/src/constants/design';

// 오늘 날짜 포맷
function formatTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const weekday = weekdays[now.getDay()];
  return `${year}년 ${month}월 ${day}일 ${weekday}요일`;
}

// 분석 플로우 상태
type AnalysisPhase =
  | { type: 'idle' }
  | { type: 'loading'; photoUri: string; imageBase64: string }
  | { type: 'result'; photoUri: string; analysisResult: MealAnalysisResult; coachingResult: CoachingResult | null }
  | { type: 'error'; message: string; photoUri: string; imageBase64: string };

// 식단 탭 메인 화면
export default function MealScreen() {
  const insets = useSafeAreaInsets();
  const {
    todayMeals,
    dailySummary,
    addMeal,
    setTodayMeals,
    setDailySummary,
  } = useMealStore();

  const [phase, setPhase] = useState<AnalysisPhase>({ type: 'idle' });

  // Gemini 서비스 (lazy 초기화)
  const [mealService] = useState(() => {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';
    const gemini = new GeminiService(apiKey);
    return new MealService(gemini);
  });

  // 일일 요약 계산
  useEffect(() => {
    const totalCalories = todayMeals.reduce((sum, m) => sum + m.totalCalories, 0);
    const totalCarbs = todayMeals.reduce((sum, m) => sum + m.totalCarbs, 0);
    const totalProtein = todayMeals.reduce((sum, m) => sum + m.totalProtein, 0);
    const totalFat = todayMeals.reduce((sum, m) => sum + m.totalFat, 0);
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    setDailySummary({
      date,
      totalCalories,
      totalCarbs,
      totalProtein,
      totalFat,
      targetCalories: 2000,
      mealCount: todayMeals.length,
    });
  }, [todayMeals, setDailySummary]);

  // 이미지 선택 후 분석 시작
  const handleImageSelected = useCallback(async (image: PickedImage) => {
    setPhase({ type: 'loading', photoUri: image.uri, imageBase64: image.base64 });

    try {
      // 음식 분석
      const analysisResult = await mealService.analyzeMealPhoto(image.base64);

      // 코칭 메시지 생성 (음식인 경우만)
      let coachingResult: CoachingResult | null = null;
      if (analysisResult.isFood && dailySummary) {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        try {
          coachingResult = await mealService.generateCoachingMessage(dailySummary, currentTime);
        } catch {
          // 코칭 메시지 실패는 무시 (분석 결과는 보여줌)
        }
      }

      setPhase({ type: 'result', photoUri: image.uri, analysisResult, coachingResult });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '분석에 실패했어요. 다시 시도해주세요.';
      setPhase({ type: 'error', message, photoUri: image.uri, imageBase64: image.base64 });
    }
  }, [mealService, dailySummary]);

  // 카메라 촬영
  const handleTakePhoto = useCallback(async () => {
    const result = await takePhoto();
    if (result.success) {
      handleImageSelected(result.image);
    } else if (result.error.type === 'permission_denied') {
      Alert.alert('권한 필요', '카메라 접근 권한이 필요합니다. 설정에서 허용해주세요.');
    }
  }, [handleImageSelected]);

  // 갤러리 선택
  const handlePickFromGallery = useCallback(async () => {
    const result = await pickFromGallery();
    if (result.success) {
      handleImageSelected(result.image);
    } else if (result.error.type === 'permission_denied') {
      Alert.alert('권한 필요', '사진 접근 권한이 필요합니다. 설정에서 허용해주세요.');
    }
  }, [handleImageSelected]);

  // 이미지 선택 방법 물어보기
  const handleAddMeal = useCallback(() => {
    Alert.alert(
      '음식 기록',
      '사진을 어떻게 추가할까요?',
      [
        { text: '카메라 촬영', onPress: handleTakePhoto },
        { text: '갤러리에서 선택', onPress: handlePickFromGallery },
        { text: '취소', style: 'cancel' },
      ]
    );
  }, [handleTakePhoto, handlePickFromGallery]);

  // 분석 결과 저장
  const handleSave = useCallback((mealType: MealType) => {
    if (phase.type !== 'result') return;

    const { analysisResult, coachingResult, photoUri } = phase;
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const foods = analysisResult.foods.map((f) =>
      createFoodItem({
        name: f.name,
        estimatedCalories: f.estimatedCalories,
        carbs: f.carbs,
        protein: f.protein,
        fat: f.fat,
        confidence: f.confidence as FoodConfidence,
      })
    );

    const meal = createMealRecord({
      date,
      mealType,
      photoUri,
      foods,
      totalCalories: analysisResult.totalCalories,
      totalCarbs: analysisResult.totalCarbs,
      totalProtein: analysisResult.totalProtein,
      totalFat: analysisResult.totalFat,
      coachingMessage: coachingResult?.message ?? '',
      coachingEmphasis: coachingResult?.emphasis ?? 'neutral',
    });

    addMeal(meal);
    setPhase({ type: 'idle' });

    // TODO: SQLite에 저장 (DB 초기화 후)
  }, [phase, addMeal]);

  // 분석 취소
  const handleCancel = useCallback(() => {
    setPhase({ type: 'idle' });
  }, []);

  // 에러 시 재시도
  const handleRetry = useCallback(() => {
    if (phase.type === 'error') {
      handleImageSelected({ uri: phase.photoUri, base64: phase.imageBase64 });
    }
  }, [phase, handleImageSelected]);

  // 식사 카드 탭
  const handleMealPress = useCallback((_meal: MealRecord) => {
    // TODO: 상세 보기 (Bottom Sheet)
  }, []);

  // 식사 목록 렌더링
  const renderMealItem = useCallback(({ item }: { item: MealRecord }) => (
    <MealCard meal={item} onPress={handleMealPress} />
  ), [handleMealPress]);

  const keyExtractor = useCallback((item: MealRecord) => item.id, []);

  // 빈 상태
  if (todayMeals.length === 0 && phase.type === 'idle') {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.dateHeader}>{formatTodayDate()}</Text>
        <EmptyState onTakePhoto={handleAddMeal} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* 상단: 날짜 + 칼로리 요약 */}
      <View style={styles.header}>
        <Text style={styles.dateHeader}>{formatTodayDate()}</Text>

        {dailySummary && (
          <View style={styles.summaryCard}>
            <CalorieProgressBar
              current={dailySummary.totalCalories}
              target={dailySummary.targetCalories}
            />
            <MacroSummary
              carbs={dailySummary.totalCarbs}
              protein={dailySummary.totalProtein}
              fat={dailySummary.totalFat}
            />
          </View>
        )}
      </View>

      {/* 식사 목록 */}
      <FlatList
        data={[...todayMeals].reverse()}
        renderItem={renderMealItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <Text style={styles.listTitle}>오늘 먹은 것</Text>
        }
      />

      {/* FAB: 음식 촬영 버튼 */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 16 }]}
        onPress={handleAddMeal}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>📷</Text>
        <Text style={styles.fabText}>음식 촬영</Text>
      </TouchableOpacity>

      {/* 분석 중 오버레이 */}
      {phase.type === 'loading' && (
        <Modal transparent animationType="fade">
          <AnalysisLoadingOverlay
            photoUri={phase.photoUri}
            onCancel={handleCancel}
          />
        </Modal>
      )}

      {/* 분석 결과 모달 */}
      {phase.type === 'result' && (
        <Modal animationType="slide">
          <AnalysisResultSheet
            photoUri={phase.photoUri}
            analysisResult={phase.analysisResult}
            coachingResult={phase.coachingResult}
            defaultMealType={mealService.getMealTypeByTime(new Date())}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        </Modal>
      )}

      {/* 에러 모달 */}
      {phase.type === 'error' && (
        <Modal animationType="fade">
          <AnalysisErrorView
            message={phase.message}
            onRetry={handleRetry}
            onCancel={handleCancel}
          />
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  dateHeader: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  listTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 100,
  },
  separator: {
    height: SPACING.sm,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.fabBackground,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    gap: SPACING.sm,
    // 그림자 (iOS)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    // 그림자 (Android)
    elevation: 8,
  },
  fabIcon: {
    fontSize: 20,
  },
  fabText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.white,
  },
});
