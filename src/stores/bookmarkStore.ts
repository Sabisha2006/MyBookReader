/**
 * MyBookReader - 書籤 Store
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Bookmark } from '../types';

interface BookmarkState {
  bookmarks: Bookmark[];
  isLoading: boolean;
  
  addBookmark: (bookmark: Bookmark) => void;
  removeBookmark: (id: string) => void;
  getBookmarks: (bookId: string) => Bookmark[];
  loadBookmarks: () => Promise<void>;
  saveBookmarks: () => Promise<void>;
}

const STORAGE_KEY = '@mybookreader_bookmarks';

export const useBookmarkStore = create<BookmarkState>((set, get) => ({
  bookmarks: [],
  isLoading: false,
  
  addBookmark: (bookmark) => {
    set((state) => ({ 
      bookmarks: [...state.bookmarks, bookmark] 
    }));
    get().saveBookmarks();
  },
  
  removeBookmark: (id) => {
    set((state) => ({ 
      bookmarks: state.bookmarks.filter((b) => b.id !== id) 
    }));
    get().saveBookmarks();
  },
  
  getBookmarks: (bookId) => {
    return get().bookmarks
      .filter((b) => b.bookId === bookId)
      .sort((a, b) => b.createdAt - a.createdAt);
  },
  
  loadBookmarks: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        set({ bookmarks: JSON.parse(stored), isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load bookmarks:', error);
      set({ isLoading: false });
    }
  },
  
  saveBookmarks: async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(get().bookmarks));
    } catch (error) {
      console.error('Failed to save bookmarks:', error);
    }
  },
}));

export const createBookmark = (
  bookId: string,
  page: number,
  position: number,
  title?: string
): Bookmark => ({
  id: `bookmark_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  bookId,
  page,
  position,
  title,
  createdAt: Date.now(),
});
