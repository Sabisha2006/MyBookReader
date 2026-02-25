/**
 * MyBookReader - 設計系統
 * 現代優雅的色彩、字體、間距系統
 */

// ============================================
// 色彩系統
// ============================================

export const colors = {
  // 主色調
  primary: '#1A1A2E',
  secondary: '#4A4E69',
  accent: '#FF6B6B',
  
  // 背景色 - 淺色模式
  backgroundLight: '#F8F9FA',
  surfaceLight: '#FFFFFF',
  
  // 背景色 - 深色模式
  backgroundDark: '#0F0F23',
  surfaceDark: '#1A1A2E',
  
  // 文字顏色
  textPrimary: '#2D3436',
  textSecondary: '#636E72',
  textTertiary: '#B2BEC3',
  textInverse: '#FFFFFF',
  
  // 深色模式文字
  textPrimaryDark: '#F5F5F5',
  textSecondaryDark: '#B2BEC3',
  
  // 狀態色
  success: '#00B894',
  warning: '#FDCB6E',
  error: '#E17055',
  info: '#74B9FF',
  
  // 邊框與分隔
  border: '#E8E8E8',
  borderDark: '#2D2D44',
  divider: '#F0F0F0',
  
  // 陰影
  shadow: 'rgba(0, 0, 0, 0.08)',
  shadowMedium: 'rgba(0, 0, 0, 0.12)',
};

// ============================================
// 閱讀主題色彩
// ============================================

export const readingThemes = {
  day: {
    name: '日間',
    background: '#FFFFFF',
    text: '#1A1A2E',
    accent: '#4A90D9',
    toolbar: 'rgba(255, 255, 255, 0.95)',
  },
  night: {
    name: '夜間',
    background: '#1A1A2E',
    text: '#E8E8E8',
    accent: '#7C9ACC',
    toolbar: 'rgba(26, 26, 46, 0.95)',
  },
  sepia: {
    name: '晨曦',
    background: '#F4ECD8',
    text: '#5D4E37',
    accent: '#C4A77D',
    toolbar: 'rgba(244, 236, 216, 0.95)',
  },
  twilight: {
    name: '暮光',
    background: '#2D3436',
    text: '#B2BEC3',
    accent: '#74B9FF',
    toolbar: 'rgba(45, 52, 54, 0.95)',
  },
};

export type ReadingTheme = typeof readingThemes.day;

// ============================================
// 字體系統
// ============================================

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 36 },
  h2: { fontSize: 22, fontWeight: '600' as const, lineHeight: 28 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodyMedium: { fontSize: 16, fontWeight: '500' as const, lineHeight: 24 },
  caption: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  small: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  button: { fontSize: 16, fontWeight: '600' as const, lineHeight: 20 },
  reader: { fontSize: 18, fontWeight: '400' as const, lineHeight: 1.75 },
};

// ============================================
// 間距系統 (8pt Grid)
// ============================================

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// ============================================
// 圓角系統
// ============================================

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
};

// ============================================
// 陰影系統
// ============================================

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
};

export const theme = {
  colors,
  readingThemes,
  typography,
  spacing,
  borderRadius,
  shadows,
};

export default theme;
