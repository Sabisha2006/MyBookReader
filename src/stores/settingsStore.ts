/**
 * MyBookReader - 設定 Store
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Settings, ReadingThemeType, MarginSize, ScreenOrientation } from '../types';

const DEFAULT_SETTINGS: Settings = {
  fontSize: 18,
  fontFamily: 'System',
  fontWeight: 400,
  lineHeight: 1.75,
  margin: 'medium',
  theme: 'day',
  brightness: 1,
  autoBrightness: false,
  screenOrientation: 'auto',
  ttsSpeed: 1.0,
  ttsVoice: '',
  ttsEnabled: true,
};

interface SettingsState extends Settings {
  isDarkMode: boolean;
  isLoading: boolean;
  setFontSize: (size: number) => void;
  setFontFamily: (family: string) => void;
  setFontWeight: (weight: number) => void;
  setLineHeight: (height: number) => void;
  setMargin: (margin: MarginSize) => void;
  setTheme: (theme: ReadingThemeType) => void;
  setBrightness: (brightness: number) => void;
  setAutoBrightness: (enabled: boolean) => void;
  setScreenOrientation: (orientation: ScreenOrientation) => void;
  setTtsSpeed: (speed: number) => void;
  setTtsVoice: (voice: string) => void;
  setTtsEnabled: (enabled: boolean) => void;
  toggleDarkMode: () => void;
  resetSettings: () => void;
  loadSettings: () => Promise<void>;
  saveSettings: () => Promise<void>;
}

const STORAGE_KEY = '@mybookreader_settings';

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  isDarkMode: false,
  isLoading: false,
  
  setFontSize: (fontSize) => { set({ fontSize }); get().saveSettings(); },
  setFontFamily: (fontFamily) => { set({ fontFamily }); get().saveSettings(); },
  setFontWeight: (fontWeight) => { set({ fontWeight: Math.max(100, Math.min(900, fontWeight)) }); get().saveSettings(); },
  setLineHeight: (lineHeight) => { set({ lineHeight }); get().saveSettings(); },
  setMargin: (margin) => { set({ margin }); get().saveSettings(); },
  
  setTheme: (theme) => {
    const isDarkMode = theme === 'night';
    set({ theme, isDarkMode });
    get().saveSettings();
  },
  
  setBrightness: (brightness) => {
    set({ brightness: Math.max(0, Math.min(1, brightness)) });
    get().saveSettings();
  },
  
  setAutoBrightness: (autoBrightness) => { set({ autoBrightness }); get().saveSettings(); },
  setScreenOrientation: (screenOrientation) => { set({ screenOrientation }); get().saveSettings(); },
  
  setTtsSpeed: (ttsSpeed) => {
    set({ ttsSpeed: Math.max(0.5, Math.min(2.0, ttsSpeed)) });
    get().saveSettings();
  },
  
  setTtsVoice: (ttsVoice) => { set({ ttsVoice }); get().saveSettings(); },
  setTtsEnabled: (ttsEnabled) => { set({ ttsEnabled }); get().saveSettings(); },
  
  toggleDarkMode: () => {
    const { isDarkMode } = get();
    set({ isDarkMode: !isDarkMode, theme: !isDarkMode ? 'night' : 'day' });
    get().saveSettings();
  },
  
  resetSettings: () => {
    set({ ...DEFAULT_SETTINGS, isDarkMode: false });
    get().saveSettings();
  },
  
  loadSettings: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const settings = JSON.parse(stored) as Partial<Settings>;
        set({ ...DEFAULT_SETTINGS, ...settings, isDarkMode: settings.theme === 'night', isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
      set({ isLoading: false });
    }
  },
  
  saveSettings: async () => {
    try {
      const { fontSize, fontFamily, fontWeight, lineHeight, margin, theme, brightness, autoBrightness, screenOrientation, ttsSpeed, ttsVoice, ttsEnabled } = get();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ fontSize, fontFamily, fontWeight, lineHeight, margin, theme, brightness, autoBrightness, screenOrientation, ttsSpeed, ttsVoice, ttsEnabled }));
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  },
}));

export const getMarginValue = (margin: MarginSize): number => {
  switch (margin) {
    case 'small': return 12;
    case 'medium': return 24;
    case 'large': return 40;
    default: return 24;
  }
};
