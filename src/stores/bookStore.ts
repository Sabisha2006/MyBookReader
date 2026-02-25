/**
 * MyBookReader - 書籍資料 Store
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Book, LibraryFilter, LibrarySortBy } from '../types';

interface BookState {
  books: Book[];
  filter: LibraryFilter;
  sortBy: LibrarySortBy;
  searchQuery: string;
  isLoading: boolean;
  isInitialized: boolean;
  
  setBooks: (books: Book[]) => void;
  addBook: (book: Book) => void;
  updateBook: (id: string, updates: Partial<Book>) => void;
  deleteBook: (id: string) => void;
  setFilter: (filter: LibraryFilter) => void;
  setSortBy: (sortBy: LibrarySortBy) => void;
  setSearchQuery: (query: string) => void;
  loadBooks: () => Promise<void>;
  saveBooks: () => Promise<void>;
  getBookById: (id: string) => Book | undefined;
  getFilteredBooks: () => Book[];
}

const STORAGE_KEY = '@mybookreader_books';

export const useBookStore = create<BookState>((set, get) => ({
  books: [],
  filter: 'all',
  sortBy: 'lastRead',
  searchQuery: '',
  isLoading: false,
  isInitialized: false,
  
  setBooks: (books) => {
    set({ books });
    get().saveBooks();
  },
  
  addBook: (book) => {
    set((state) => ({ books: [book, ...state.books] }));
    get().saveBooks();
  },
  
  updateBook: (id, updates) => {
    set((state) => ({
      books: state.books.map((book) =>
        book.id === id ? { ...book, ...updates, lastReadAt: Date.now() } : book
      ),
    }));
    get().saveBooks();
  },
  
  deleteBook: (id) => {
    set((state) => ({ books: state.books.filter((b) => b.id !== id) }));
    get().saveBooks();
  },
  
  setFilter: (filter) => set({ filter }),
  setSortBy: (sortBy) => set({ sortBy }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  
  loadBooks: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        set({ books: JSON.parse(stored), isLoading: false, isInitialized: true });
      } else {
        set({ isLoading: false, isInitialized: true });
      }
    } catch (error) {
      console.error('Failed to load books:', error);
      set({ isLoading: false, isInitialized: true });
    }
  },
  
  saveBooks: async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(get().books));
    } catch (error) {
      console.error('Failed to save books:', error);
    }
  },
  
  getBookById: (id) => get().books.find((book) => book.id === id),
  
  getFilteredBooks: () => {
    const { books, filter, sortBy, searchQuery } = get();
    let filtered = [...books];
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (b) => b.title.toLowerCase().includes(query) || b.author?.toLowerCase().includes(query)
      );
    }
    
    switch (filter) {
      case 'reading': filtered = filtered.filter((b) => b.status === 'reading'); break;
      case 'completed': filtered = filtered.filter((b) => b.status === 'completed'); break;
      case 'favorite': filtered = filtered.filter((b) => b.isFavorite); break;
    }
    
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title': return a.title.localeCompare(b.title);
        case 'lastRead': return (b.lastReadAt || 0) - (a.lastReadAt || 0);
        case 'addedAt': return (b.addedAt || 0) - (a.addedAt || 0);
        case 'progress': return b.currentPosition - a.currentPosition;
        default: return 0;
      }
    });
    
    return filtered;
  },
}));

export const createBook = (
  title: string,
  filePath: string,
  format: Book['format'],
  totalPages: number = 0,
  coverPath?: string,
  author?: string
): Book => ({
  id: `book_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  title,
  author,
  filePath,
  coverPath,
  format,
  totalPages,
  currentPage: 0,
  currentPosition: 0,
  lastReadAt: Date.now(),
  addedAt: Date.now(),
  status: 'reading',
  isFavorite: false,
});
