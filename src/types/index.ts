/**
 * MyBookReader - TypeScript 類型定義
 */

export type BookFormat = 'epub' | 'pdf' | 'mobi' | 'azw3' | 'txt' | 'fb2' | 'doc' | 'docx' | 'djvu' | 'cbr' | 'cbz' | 'rtf' | 'odt';
export type BookStatus = 'reading' | 'completed' | 'archived';

export interface Book {
  id: string;
  title: string;
  author?: string;
  filePath: string;
  coverPath?: string;
  format: BookFormat;
  totalPages: number;
  currentPage: number;
  currentPosition: number;
  lastReadAt: number;
  addedAt: number;
  status: BookStatus;
  isFavorite: boolean;
}

export interface Bookmark {
  id: string;
  bookId: string;
  page: number;
  position: number;
  title?: string;
  createdAt: number;
}

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink';

export interface Highlight {
  id: string;
  bookId: string;
  text: string;
  note?: string;
  color: HighlightColor;
  position: { start: number; end: number };
  createdAt: number;
}

export type ReadingThemeType = 'day' | 'night' | 'sepia' | 'twilight';
export type MarginSize = 'small' | 'medium' | 'large';
export type ScreenOrientation = 'auto' | 'portrait' | 'landscape';

export interface Settings {
  fontSize: number;
  fontFamily: string;
  fontWeight: number;  // 字體粗細 (100-900)
  lineHeight: number;
  margin: MarginSize;
  theme: ReadingThemeType;
  brightness: number;
  autoBrightness: boolean;
  screenOrientation: ScreenOrientation;
  ttsSpeed: number;
  ttsVoice: string;
  ttsEnabled: boolean;
}

// 字體粗細選項
export const FONT_WEIGHT_OPTIONS = [
  { label: '極細', value: 100 },
  { label: '細', value: 300 },
  { label: '正常', value: 400 },
  { label: '中', value: 500 },
  { label: '粗', value: 600 },
  { label: '極粗', value: 700 },
  { label: '超粗', value: 900 },
];

// 可用的字體選項
export const FONT_OPTIONS = [
  { label: '系統預設', value: 'System' },
  { label: 'Serif', value: 'serif' },
  { label: 'Sans-Serif', value: 'sans-serif' },
  { label: 'Monospace', value: 'monospace' },
  { label: 'Helvetica', value: 'Helvetica' },
  { label: 'Times New Roman', value: 'Times New Roman' },
  { label: 'Courier New', value: 'Courier New' },
];

export type LibraryFilter = 'all' | 'reading' | 'completed' | 'favorite';
export type LibrarySortBy = 'title' | 'lastRead' | 'addedAt' | 'progress';

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  accent: string;
  toolbar: string;
}
