/**
 * MyBookReader - LibraryScreen
 * 效能優化版本 + 動畫過渡
 */

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, TextInput, Alert, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { colors, spacing, typography, borderRadius, shadows } from '../constants/theme';
import { BookGrid } from '../components';
import { useBookStore, createBook } from '../stores';
import { useTheme } from '../hooks/useTheme';
import type { Book, LibraryFilter } from '../types';

// 常數 - 不會改變的值放在組件外面
const FILTER_TABS: { key: LibraryFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'reading', label: '閱讀中' },
  { key: 'completed', label: '已完成' },
  { key: 'favorite', label: '收藏' },
];

// 文件類型常數
const DOCUMENT_TYPES = [
  'application/epub+zip',
  'application/pdf',
  'text/plain',
  'application/x-mobipocket-ebook',
  'application/vnd.amazon.ebook',
  'application/fb2',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/rtf',
  'application/vnd.oasis.opendocument.text',
  'image/vnd.djvu',
  'application/x-cbr',
  'application/x-cbz',
];

export const LibraryScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors: themeColors, isDark } = useTheme();
  const { filter, setFilter, searchQuery, setSearchQuery, isInitialized, addBook, loadBooks, getFilteredBooks, deleteBook } = useBookStore();
  const [isImporting, setIsImporting] = useState(false);

  // ✅ useEffect 依賴優化
  useEffect(() => {
    if (!isInitialized) {
      loadBooks();
    }
  }, [isInitialized, loadBooks]);

  // ✅ 使用 useMemo 緩存過濾後的書籍
  const filteredBooks = useMemo(() => getFilteredBooks(), [getFilteredBooks()]);

  // ✅ 格式化偵測函數優化
  const detectFormat = useCallback((fileName: string): Book['format'] => {
    const lower = fileName.toLowerCase();
    if (lower.endsWith('.epub')) return 'epub';
    if (lower.endsWith('.pdf')) return 'pdf';
    if (lower.endsWith('.mobi') || lower.endsWith('.azw') || lower.endsWith('.azw3')) return 'mobi';
    if (lower.endsWith('.fb2') || lower.endsWith('.fb2.zip')) return 'fb2';
    if (lower.endsWith('.doc')) return 'doc';
    if (lower.endsWith('.docx')) return 'docx';
    if (lower.endsWith('.rtf')) return 'rtf';
    if (lower.endsWith('.odt')) return 'odt';
    if (lower.endsWith('.djvu') || lower.endsWith('.djv')) return 'djvu';
    if (lower.endsWith('.cbr')) return 'cbr';
    if (lower.endsWith('.cbz')) return 'cbz';
    if (lower.endsWith('.txt')) return 'txt';
    return 'txt';
  }, []);

  // ✅ useCallback 優化事件處理函數
  const handleImportBook = useCallback(async () => {
    try {
      setIsImporting(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: DOCUMENT_TYPES,
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.length) return;

      const file = result.assets[0];
      const fileName = file.name || 'Unknown';
      const format = detectFormat(fileName);
      const title = fileName.replace(/\.[^/.]+$/, '');
      
      const newBook = createBook(title, file.uri, format, 0);
      addBook(newBook);
    } catch (error) {
      console.error('Failed to import book:', error);
    } finally {
      setIsImporting(false);
    }
  }, [addBook, detectFormat]);

  const handleBookPress = useCallback((book: Book) => {
    navigation.navigate('book', { bookId: book.id });
  }, [navigation]);

  const handleBookLongPress = useCallback((book: Book) => {
    Alert.alert(
      '刪除書籍',
      `確定要刪除「${book.title}」嗎？`,
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '刪除', 
          style: 'destructive',
          onPress: () => deleteBook(book.id)
        },
      ]
    );
  }, [deleteBook]);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, [setSearchQuery]);

  const handleOpenSettings = useCallback(() => {
    navigation.navigate('settings');
  }, [navigation]);

  // ✅ 使用 useMemo 緩存樣式
  const headerStyle = useMemo(() => [
    styles.header,
    { backgroundColor: themeColors.background }
  ], [themeColors.background]);

  const searchContainerStyle = useMemo(() => [
    styles.searchContainer,
    { backgroundColor: themeColors.surface }
  ], [themeColors.surface]);

  const searchInputStyle = useMemo(() => [
    styles.searchInput,
    { color: themeColors.text }
  ], [themeColors.text]);

  const fabStyle = useMemo(() => [
    styles.fab,
    shadows.lg,
    { backgroundColor: colors.accent }
  ], []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]} edges={['top']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      {/* 標題列 */}
      <View style={headerStyle}>
        <Text style={[styles.title, { color: themeColors.text }]}>我的書庫</Text>
        <TouchableOpacity style={styles.settingsButton} onPress={handleOpenSettings}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* 搜尋列 */}
      <View style={searchContainerStyle}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={searchInputStyle}
          placeholder="搜尋書籍..."
          placeholderTextColor={themeColors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={handleClearSearch}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 篩選標籤 */}
      <View style={styles.filterContainer}>
        {FILTER_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.filterTab,
              filter === tab.key && styles.filterTabActive,
              filter === tab.key && { borderBottomColor: themeColors.accent }
            ]}
            onPress={() => setFilter(tab.key)}
          >
            <Text style={[
              styles.filterText,
              filter === tab.key && styles.filterTextActive,
              { color: filter === tab.key ? themeColors.accent : themeColors.textSecondary }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 書籍列表 */}
      <BookGrid
        books={filteredBooks}
        onBookPress={handleBookPress}
        onBookLongPress={handleBookLongPress}
        onAddBook={handleImportBook}
        ListFooterComponent={isImporting ? (
          <View style={styles.importingContainer}>
            <Text style={[styles.importingText, { color: themeColors.textSecondary }]}>正在匯入書籍...</Text>
          </View>
        ) : undefined}
      />

      {/* FAB 按鈕 */}
      <TouchableOpacity style={fabStyle} onPress={handleImportBook} activeOpacity={0.8}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.md },
  title: { ...typography.h1, fontWeight: '700' },
  settingsButton: { padding: spacing.sm },
  settingsIcon: { fontSize: 24 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.md, marginBottom: spacing.md, paddingHorizontal: spacing.md, height: 48, borderRadius: borderRadius.lg, gap: spacing.sm },
  searchIcon: { fontSize: 16, opacity: 0.5 },
  searchInput: { flex: 1, ...typography.body },
  clearIcon: { fontSize: 16, color: colors.textSecondary, padding: spacing.xs },
  filterContainer: { flexDirection: 'row', paddingHorizontal: spacing.md, marginBottom: spacing.md },
  filterTab: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, marginRight: spacing.sm, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  filterTabActive: { borderBottomWidth: 2 },
  filterText: { ...typography.caption },
  filterTextActive: { fontWeight: '600' },
  importingContainer: { padding: spacing.xl, alignItems: 'center' },
  importingText: { ...typography.body },
  fab: { position: 'absolute', bottom: spacing.xl, right: spacing.md, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
  fabIcon: { fontSize: 32, color: '#FFFFFF', fontWeight: '300', marginTop: -2 },
});

export default LibraryScreen;
