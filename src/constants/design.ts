// Cue MVP 디자인 상수 (다크 모드 우선)

export const COLORS = {
  // 배경
  background: '#111214',
  card: '#1C1E22',
  cardElevated: '#252830',

  // 텍스트
  textPrimary: '#F2F2F7',
  textSecondary: '#8E8E93',
  textTertiary: '#636366',

  // 브랜드 강조색 (인디고)
  brand: '#6366F1',
  brandLight: '#818CF8',

  // 매크로 영양소 색상
  carbs: '#FF9F0A',
  protein: '#32ADE6',
  fat: '#FF453A',

  // 상태 색상
  success: '#34C759',
  warning: '#FF9F0A',
  error: '#FF453A',

  // 기타
  border: '#2C2C2E',
  overlay: 'rgba(0, 0, 0, 0.6)',
  white: '#FFFFFF',
  fabBackground: '#6366F1',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const FONT_SIZE = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  hero: 48,
} as const;

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;
