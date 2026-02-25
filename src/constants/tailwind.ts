/**
 * MyBookReader - TailwindCSS 風格 Utility 類別
 * 效能優化：所有樣式預先計算，避免重複建立 StyleSheet
 */

// ============================================
// 色彩
// ============================================
export const colors = {
  primary: '#1A1A2E',
  secondary: '#4A4E69',
  accent: '#FF6B6B',
  backgroundLight: '#F8F9FA',
  surfaceLight: '#FFFFFF',
  backgroundDark: '#0F0F23',
  surfaceDark: '#1A1A2E',
  textPrimary: '#2D3436',
  textSecondary: '#636E72',
  textTertiary: '#B2BEC3',
  textInverse: '#FFFFFF',
  textPrimaryDark: '#F5F5F5',
  textSecondaryDark: '#B2BEC3',
  success: '#00B894',
  warning: '#FDCB6E',
  error: '#E17055',
  info: '#74B9FF',
  border: '#E8E8E8',
  borderDark: '#2D2D44',
  divider: '#F0F0F0',
};

// ============================================
// 閱讀主題
// ============================================
export const readingThemes = {
  day: {
    background: '#FFFFFF',
    text: '#1A1A2E',
    accent: '#4A90D9',
    toolbar: 'rgba(255, 255, 255, 0.95)',
  },
  night: {
    background: '#1A1A2E',
    text: '#E8E8E8',
    accent: '#7C9ACC',
    toolbar: 'rgba(26, 26, 46, 0.95)',
  },
  sepia: {
    background: '#F4ECD8',
    text: '#5D4E37',
    accent: '#C4A77D',
    toolbar: 'rgba(244, 236, 216, 0.95)',
  },
  twilight: {
    background: '#2D3436',
    text: '#B2BEC3',
    accent: '#74B9FF',
    toolbar: 'rgba(45, 52, 54, 0.95)',
  },
};

// ============================================
// 間距 (spacing)
// ============================================
export const spacing = {
  0: 0,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

// ============================================
// 字體大小
// ============================================
export const fontSize = {
  xs: 10,
  sm: 12,
  base: 14,
  lg: 16,
  xl: 18,
  '2xl': 22,
  '3xl': 28,
  '4xl': 34,
};

// ============================================
// 字體粗細
// ============================================
export const fontWeight = {
  light: '300',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

// ============================================
// 行高
// ============================================
export const lineHeight = {
  none: 1,
  tight: 1.25,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.75,
  loose: 2,
};

// ============================================
// 圓角
// ============================================
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

// ============================================
// 陰影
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

// ============================================
// Flexbox 工具
// ============================================
export const flex = {
  row: { flexDirection: 'row' },
  col: { flexDirection: 'column' },
  rowReverse: { flexDirection: 'row-reverse' },
  colReverse: { flexDirection: 'column-reverse' },
  wrap: { flexWrap: 'wrap' },
  nowrap: { flexWrap: 'nowrap' },
  1: { flex: 1 },
  2: { flex: 2 },
  3: { flex: 3 },
  auto: { flex: 'auto' },
  none: { flex: 'none' },
  initial: { flex: 0 },
};

// ============================================
// 對齊工具
// ============================================
export const align = {
  start: { alignItems: 'flex-start' },
  center: { alignItems: 'center' },
  end: { alignItems: 'flex-end' },
  stretch: { alignItems: 'stretch' },
  baseline: { alignItems: 'baseline' },
};

export const justify = {
  start: { justifyContent: 'flex-start' },
  center: { justifyContent: 'center' },
  end: { justifyContent: 'flex-end' },
  between: { justifyContent: 'space-between' },
  around: { justifyContent: 'space-around' },
  evenly: { justifyContent: 'space-evenly' },
};

export const self = {
  start: { alignSelf: 'flex-start' },
  center: { alignSelf: 'center' },
  end: { alignSelf: 'flex-end' },
  stretch: { alignSelf: 'stretch' },
  auto: { alignSelf: 'auto' },
};

// ============================================
// 間距工具 (margin/padding)
// ============================================
export const createSpacing = (prefix: string) => {
  const result: any = {};
  Object.entries(spacing).forEach(([key, value]) => {
    if (typeof value === 'number') {
      result[key] = { [prefix]: value };
    }
  });
  return result;
};

export const m = createSpacing('margin');
export const p = createSpacing('padding');
export const mx = { ...createSpacing('marginHorizontal'), ...createSpacing('paddingHorizontal') };
export const my = { ...createSpacing('marginVertical'), ...createSpacing('paddingVertical') };

// ============================================
// 文字工具
// ============================================
export const text = {
  xs: { fontSize: fontSize.xs },
  sm: { fontSize: fontSize.sm },
  base: { fontSize: fontSize.base },
  lg: { fontSize: fontSize.lg },
  xl: { fontSize: fontSize.xl },
  '2xl': { fontSize: fontSize['2xl'] },
  light: { fontWeight: fontWeight.light },
  normal: { fontWeight: fontWeight.normal },
  medium: { fontWeight: fontWeight.medium },
  semibold: { fontWeight: fontWeight.semibold },
  bold: { fontWeight: fontWeight.bold },
  left: { textAlign: 'left' },
  center: { textAlign: 'center' },
  right: { textAlign: 'right' },
  justify: { textAlign: 'justify' },
  underline: { textDecorationLine: 'underline' },
  lineThrough: { textDecorationLine: 'line-through' },
  none: { textDecorationLine: 'none' },
};

// ============================================
// 尺寸工具
// ============================================
export const size = {
  full: { width: '100%', height: '100%' },
  auto: { width: 'auto', height: 'auto' },
  screen: { width: '100%', height: '100%' },
  half: { width: '50%', height: '50%' },
};

// ============================================
// 位置工具
// ============================================
export const position = {
  relative: { position: 'relative' },
  absolute: { position: 'absolute' },
  fixed: { position: 'fixed' },
};

export const inset = {
  0: { top: 0, right: 0, bottom: 0, left: 0 },
  x: { left: 0, right: 0 },
  y: { top: 0, bottom: 0 },
};

// ============================================
// 邊框工具
// ============================================
export const border = {
  none: { borderWidth: 0 },
  sm: { borderWidth: 1 },
  md: { borderWidth: 2 },
  lg: { borderWidth: 3 },
  t: { borderTopWidth: 1 },
  b: { borderBottomWidth: 1 },
  l: { borderLeftWidth: 1 },
  r: { borderRightWidth: 1 },
};

// ============================================
// 透明度
// ============================================
export const opacity = {
  0: { opacity: 0 },
  25: { opacity: 0.25 },
  50: { opacity: 0.5 },
  75: { opacity: 0.75 },
  100: { opacity: 1 },
};

// ============================================
// 間距快捷方式
// ============================================
export const gap = (value: number) => ({ gap: value });
export const rowGap = (value: number) => ({ rowGap: value });
export const columnGap = (value: number) => ({ columnGap: value });

// ============================================
// Z-Index
// ============================================
export const zIndex = {
  0: { zIndex: 0 },
  10: { zIndex: 10 },
  20: { zIndex: 20 },
  30: { zIndex: 30 },
  40: { zIndex: 40 },
  50: { zIndex: 50 },
};

// ============================================
// 常用組合
// ============================================
export const utilities = {
  // Flex 常用組合
  flexCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  flexStart: { flex: 1, justifyContent: 'flex-start', alignItems: 'flex-start' },
  flexBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  flexCol: { flexDirection: 'column' },
  flexRow: { flexDirection: 'row' },
  
  // 卡片
  card: { 
    backgroundColor: colors.surfaceLight, 
    borderRadius: borderRadius.lg, 
    padding: spacing.md,
    ...shadows.md,
  },
  
  // 按鈕
  button: { 
    paddingVertical: spacing.sm, 
    paddingHorizontal: spacing.md, 
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // 輸入框
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  
  // 列表項
  listItem: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
};

export default {
  colors,
  readingThemes,
  spacing,
  fontSize,
  fontWeight,
  lineHeight,
  borderRadius,
  shadows,
  flex,
  align,
  justify,
  self,
  m,
  p,
  mx,
  my,
  text,
  size,
  position,
  inset,
  border,
  opacity,
  gap,
  rowGap,
  columnGap,
  zIndex,
  utilities,
};
