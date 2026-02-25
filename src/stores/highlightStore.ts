/**
 * MyBookReader - 筆記/螢光標記 Store
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Highlight, HighlightColor } from '../types';

interface HighlightState {
  highlights: Highlight[];
  isLoading: boolean;
  
  addHighlight: (highlight: Highlight) => void;
  updateHighlight: (id: string, updates: Partial<Highlight>) => void;
  removeHighlight: (id: string) => void;
  getHighlights: (bookId: string) => Highlight[];
  loadHighlights: () => Promise<void>;
  saveHighlights: () => Promise<void>;
}

const STORAGE_KEY = '@mybookreader_highlights';

export const useHighlightStore = create<HighlightState>((set, get) => ({
  highlights: [],
  isLoading: false,
  
  addHighlight: (highlight) => {
    set((state) => ({ 
      highlights: [...state.highlights, highlight] 
    }));
    get().saveHighlights();
  },
  
  updateHighlight: (id, updates) => {
    set((state) => ({ 
      highlights: state.highlights.map((h) => 
        h.id === id ? { ...h, ...updates } : h
      ) 
    }));
    get().saveHighlights();
  },
  
  removeHighlight: (id) => {
    set((state) => ({ 
      highlights: state.highlights.filter((h) => h.id !== id) 
    }));
    get().saveHighlights();
  },
  
  getHighlights: (bookId) => {
    return get().highlights
      .filter((h) => h.bookId === bookId)
      .sort((a, b) => a.position.start - b.position.start);
  },
  
  loadHighlights: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        set({ highlights: JSON.parse(stored), isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load highlights:', error);
      set({ isLoading: false });
    }
  },
  
  saveHighlights: async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(get().highlights));
    } catch (error) {
      console.error('Failed to save highlights:', error);
    }
  },
}));

export const createHighlight = (
  bookId: string,
  text: string,
  position: { start: number; end: number },
  color: HighlightColor = 'yellow',
  note?: string
): Highlight => ({
  id: `highlight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  bookId,
  text,
  position,
  color,
  note,
  createdAt: Date.now(),
});
