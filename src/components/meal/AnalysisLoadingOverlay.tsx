import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/design';

interface AnalysisLoadingOverlayProps {
  readonly photoUri: string;
  readonly onCancel: () => void;
}

// 분석 중 진행 메시지 (단계적 변경)
const PROGRESS_MESSAGES = [
  'AI가 음식을 분석하고 있어요...',
  '영양 정보를 계산하고 있어요...',
  '거의 다 됐어요...',
];

// 분석 중 로딩 오버레이
export function AnalysisLoadingOverlay({ photoUri, onCancel }: AnalysisLoadingOverlayProps) {
  const [messageIndex, setMessageIndex] = useState(0);

  // 2초마다 메시지 변경
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) =>
        prev < PROGRESS_MESSAGES.length - 1 ? prev + 1 : prev
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      {/* 배경 사진 (어둡게 오버레이) */}
      <Image source={{ uri: photoUri }} style={styles.backgroundImage} />
      <View style={styles.overlay} />

      {/* 로딩 인디케이터 + 메시지 */}
      <View style={styles.content}>
        <ActivityIndicator size="large" color={COLORS.brand} />
        <Text style={styles.message}>{PROGRESS_MESSAGES[messageIndex]}</Text>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelText}>취소</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  content: {
    alignItems: 'center',
    gap: SPACING.lg,
  },
  message: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  cancelButton: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.textSecondary,
    marginTop: SPACING.lg,
  },
  cancelText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
});
