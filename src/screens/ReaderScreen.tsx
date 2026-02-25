/**
 * MyBookReader - ReaderScreen
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, ScrollView, PanResponder, Dimensions, ActivityIndicator, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Pdf from 'react-native-pdf';
import * as ScreenOrientation from 'expo-screen-orientation';
import Slider from '@react-native-community/slider';
import { colors, spacing, typography } from '../constants/theme';
import { useBookStore, useBookmarkStore, useHighlightStore, createBookmark, createHighlight } from '../stores';
import { useSettingsStore, getMarginValue } from '../stores/settingsStore';
import { useTheme } from '../hooks/useTheme';
import epubService, { EPUBChapter } from '../services/epubService';
import ttsService from '../services/ttsService';
import type { HighlightColor } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ReaderScreenProps {
  route: { params: { bookId: string } };
  navigation: any;
}

export const ReaderScreen: React.FC<ReaderScreenProps> = ({ route, navigation }) => {
  const { bookId } = route.params;
  const { colors: themeColors, isDark } = useTheme();
  const book = useBookStore((state) => state.getBookById(bookId));
  const updateBook = useBookStore((state) => state.updateBook);
  const { fontSize, fontFamily, fontWeight, lineHeight, margin, theme, screenOrientation, ttsSpeed, ttsEnabled } = useSettingsStore();
  
  // 書籤
  const { getBookmarks, addBookmark, removeBookmark, loadBookmarks } = useBookmarkStore();
  const bookmarks = getBookmarks(bookId);
  
  // 筆記/標記
  const { getHighlights, addHighlight, removeHighlight, loadHighlights } = useHighlightStore();
  const highlights = getHighlights(bookId);

  const [currentPage, setCurrentPage] = useState(book?.currentPage || 1);
  const [showToolbar, setShowToolbar] = useState(true);
  const [content, setContent] = useState<string>('');
  const [chapters, setChapters] = useState<EPUBChapter[]>([]);
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [totalPages, setTotalPages] = useState(50);
  const [isPDFLoading, setIsPDFLoading] = useState(true);
  const pdfRef = useRef(null);
  
  // TTS 狀態
  const [isTTSPlaying, setIsTTSPlaying] = useState(false);
  
  // 書籤 Modal
  const [showBookmarkModal, setShowBookmarkModal] = useState(false);
  const [bookmarkTitle, setBookmarkTitle] = useState('');
  
  // 筆記 Modal
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [selectedColor, setSelectedColor] = useState<HighlightColor>('yellow');

  // 目錄 Modal
  const [showTOCModal, setShowTOCModal] = useState(false);

  // 搜尋 Modal
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isPDF = book?.format === 'pdf';
  const isEPUB = book?.format === 'epub';
  const isMOBI = book?.format === 'mobi' || book?.format === 'azw3';
  const isFB2 = book?.format === 'fb2';
  const isDoc = book?.format === 'doc' || book?.format === 'docx' || book?.format === 'rtf' || book?.format === 'odt';
  const isComic = book?.format === 'cbr' || book?.format === 'cbz';
  const isText = book?.format === 'txt' || book?.format === 'djvu';
  
  // 支援的格式
  const isSupportedFormat = isPDF || isEPUB || isText;

  // 載入書籤和筆記
  useEffect(() => {
    loadBookmarks();
    loadHighlights();
  }, []);

  // 螢幕旋轉控制
  useEffect(() => {
    const setupOrientation = async () => {
      if (screenOrientation === 'portrait') {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      } else if (screenOrientation === 'landscape') {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
      } else {
        await ScreenOrientation.unlockAsync();
      }
    };
    setupOrientation();
    
    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, [screenOrientation]);

  // 載入 EPUB 內容
  useEffect(() => {
    if (!book) return;

    if (book.format === 'epub') {
      const loadEPUB = async () => {
        try {
          const epubBook = await epubService.loadBook(book.filePath);
          setChapters(epubBook.chapters);
          setTotalPages(Math.max(epubBook.chapters.length, 1));
          
          if (epubBook.chapters.length > 0) {
            const savedChapter = Math.min(currentPage - 1, epubBook.chapters.length - 1);
            setCurrentChapterIndex(savedChapter);
            setContent(epubBook.chapters[savedChapter]?.content || getTestContent(book.format));
          }
        } catch (error) {
          console.error('Failed to load EPUB:', error);
          setContent(getTestContent(book.format));
        }
      };
      loadEPUB();
    } else if (book.format === 'txt') {
      // TXT 文字檔 - 顯示提示
      setContent(getTestContent('txt'));
      setTotalPages(1);
    } else if (book.format === 'mobi' || book.format === 'azw3') {
      // MOBI/AZW3 - 顯示提示（需要額外解析庫）
      setContent(getTestContent('mobi'));
      setTotalPages(1);
    } else if (book.format === 'fb2') {
      // FB2 - 顯示提示
      setContent(getTestContent('fb2'));
      setTotalPages(1);
    } else if (book.format === 'doc' || book.format === 'docx' || book.format === 'rtf' || book.format === 'odt') {
      // Word 文件 - 顯示提示
      setContent(getTestContent('doc'));
      setTotalPages(1);
    } else if (book.format === 'djvu') {
      // DJVU - 顯示提示
      setContent(getTestContent('djvu'));
      setTotalPages(1);
    } else if (book.format === 'cbr' || book.format === 'cbz') {
      // 漫畫 - 顯示提示
      setContent(getTestContent('comic'));
      setTotalPages(1);
    } else if (book.format !== 'pdf') {
      setContent(getTestContent(book.format));
    }
  }, [book?.id, book?.filePath, book?.format]);

  // 測試內容（根據格式顯示不同訊息）
  const getTestContent = (format: string) => {
    const formatMessages: { [key: string]: string } = {
      txt: `
<h1>文字檔案</h1>
<p>這是一個 TXT 文字檔案。</p>
<p>目前文字檔案會以此格式顯示。</p>
<p>你可以在設定中調整字體大小、行距等閱讀體驗。</p>
      `,
      mobi: `
<h1>MOBI/AZW3 格式</h1>
<p>這是 Amazon Kindle 的電子書格式。</p>
<p>📚 格式支援：</p>
<ul>
<li>Kindle 電子書 (MOBI, AZW, AZW3)</li>
<li>目前顯示的是轉換後的內容</li>
<li>完整格式支援需要額外處理</li>
</ul>
<p>💡 提示：可以先將 MOBI 轉換為 EPUB 格式獲得更好的閱讀體驗。</p>
      `,
      fb2: `
<h1>FB2 格式</h1>
<p>這是 FictionBook (FB2) 電子書格式，常用於俄羅斯。</p>
<p>📚 格式支援：</p>
<ul>
<li>FB2 文字小說</li>
<li>FB2.zip 壓縮包</li>
<li>完整格式支援需要額外處理</li>
</ul>
      `,
      doc: `
<h1>Word 文件</h1>
<p>這是 Microsoft Word 文件 (DOC/DOCX)。</p>
<p>📚 支援格式：</p>
<ul>
<li>Word Document (.doc)</li>
<li>Word Document (.docx)</li>
<li>Rich Text (.rtf)</li>
<li>OpenDocument (.odt)</li>
</ul>
<p>💡 提示：可以先將文件匯出為 PDF 獲得更好的閱讀體驗。</p>
      `,
      djvu: `
<h1>DJVU 格式</h1>
<p>這是 DJVU 數位文件格式，常用於掃描書籍。</p>
<p>📚 格式支援：</p>
<ul>
<li>DJVU 掃描書籍</li>
<li>DJV 格式</li>
</ul>
<p>💡 提示：可以先將 DJVU 轉換為 PDF 獲得更好的閱讀體驗。</p>
      `,
      comic: `
<h1>漫畫閱讀器</h1>
<p>這是 CBR/CBZ 漫畫格式。</p>
<p>📚 支援格式：</p>
<ul>
<li>CBR - Comix RAR 壓縮漫畫</li>
<li>CBZ - Comix ZIP 壓縮漫畫</li>
</ul>
<p>漫畫閱讀功能即將推出！</p>
<p>💡 提示：可以先將漫畫解壓縮為圖片資料夾進行閱讀。</p>
      `,
      default: `
<h1>第一章：開始閱讀</h1>
<p>這是一個為了測試而顯示的範本內容。</p>
<p>在真實的應用程式中，這裡會顯示從書籍中解析出的實際內容。</p>
<p>閱讀體驗應該是舒適且愉悅的。</p>
<h1>第二章：探索更多</h1>
<p>繼續閱讀這段文字，感受不同字體大小帶來的閱讀體驗變化。</p>
<h1>第三章：享受閱讀</h1>
<p>閱讀是一種享受，是與作者對話的過程。</p>
      `
    };
    
    return formatMessages[format] || formatMessages.default;
  };

  // 處理 PDF 載入完成
  const handlePDFLoadComplete = useCallback((numberOfPages: number) => {
    setIsPDFLoading(false);
    setTotalPages(numberOfPages);
    if (book) {
      updateBook(book.id, { totalPages: numberOfPages });
    }
  }, [book, updateBook]);

  // 處理 PDF 頁面變化
  const handlePDFPageChanged = useCallback((page: number) => {
    setCurrentPage(page);
    if (book) {
      updateBook(book.id, { 
        currentPage: page, 
        currentPosition: totalPages > 0 ? (page - 1) / totalPages : 0 
      });
    }
  }, [book, totalPages, updateBook]);

  // 處理 EPUB/文字 頁面變化
  const handlePageChange = useCallback((newPage: number) => {
    const maxPage = Math.max(chapters.length - 1, 0);
    const clampedPage = Math.max(0, Math.min(newPage, maxPage));
    setCurrentPage(clampedPage + 1);
    
    if (chapters[clampedPage]) {
      setCurrentChapterIndex(clampedPage);
      setContent(chapters[clampedPage]?.content || getTestContent('default'));
    }
    
    if (book) {
      updateBook(book.id, { 
        currentPage: clampedPage, 
        currentPosition: maxPage > 0 ? clampedPage / maxPage : 0 
      });
    }
  }, [book, chapters, updateBook]);

  // 章節導航
  const handleChapterChange = useCallback((direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentChapterIndex > 0) {
      handlePageChange(currentChapterIndex - 1);
    } else if (direction === 'next' && currentChapterIndex < chapters.length - 1) {
      handlePageChange(currentChapterIndex + 1);
    }
  }, [currentChapterIndex, chapters.length, handlePageChange]);

  // 跳轉到指定章節
  const handleJumpToChapter = useCallback((chapterIndex: number) => {
    handlePageChange(chapterIndex);
    setShowTOCModal(false);
  }, [handlePageChange]);

  // 搜尋功能
  const handleSearch = useCallback(() => {
    if (!searchQuery.trim()) return;
    // 簡單的 - 在搜尋實現內容中搜尋
    const contentLower = (content || '').toLowerCase();
    const queryLower = searchQuery.toLowerCase();
    const found = contentLower.includes(queryLower);
    Alert.alert(found ? '找到結果' : '未找到', found ? `「${searchQuery}」在當前章節中找到` : '請嘗試其他關鍵字');
    setShowSearchModal(false);
  }, [searchQuery, content]);

  const toggleToolbar = useCallback(() => {
    setShowToolbar((prev) => !prev);
  }, []);

  // TTS 朗讀控制
  const handleTTS = useCallback(async () => {
    if (!ttsEnabled) {
      Alert.alert('提示', '請先在設定中開啟朗讀功能');
      return;
    }

    if (isTTSPlaying) {
      await ttsService.stop();
      setIsTTSPlaying(false);
    } else {
      setIsTTSPlaying(true);
      try {
        // 朗讀當前章節內容
        const textToRead = formatContent(content || getTestContent('default'));
        await ttsService.speak(textToRead, { rate: ttsSpeed });
      } catch (error) {
        console.error('TTS Error:', error);
      } finally {
        setIsTTSPlaying(false);
      }
    }
  }, [isTTSPlaying, ttsEnabled, ttsSpeed, content]);

  // 新增書籤
  const handleAddBookmark = useCallback(() => {
    if (!book) return;
    
    const bookmark = createBookmark(
      book.id,
      currentPage - 1,
      currentPage / totalPages,
      bookmarkTitle || `第 ${currentPage} 頁`
    );
    addBookmark(bookmark);
    setShowBookmarkModal(false);
    setBookmarkTitle('');
    Alert.alert('成功', '已新增書籤');
  }, [book, currentPage, totalPages, bookmarkTitle, addBookmark]);

  // 刪除書籤
  const handleDeleteBookmark = useCallback((bookmarkId: string) => {
    Alert.alert(
      '確認刪除',
      '確定要刪除這個書籤嗎？',
      [
        { text: '取消', style: 'cancel' },
        { text: '刪除', style: 'destructive', onPress: () => removeBookmark(bookmarkId) },
      ]
    );
  }, [removeHighlight]);

  // 新增筆記/標記
  const handleAddHighlight = useCallback(() => {
    if (!book) return;
    
    const selectedText = '範例文字'; // 在實際實現中，這裡會是用戶選取的文字
    const highlight = createHighlight(
      book.id,
      selectedText,
      { start: currentPage, end: currentPage + 1 },
      selectedColor,
      noteText
    );
    addHighlight(highlight);
    setShowNoteModal(false);
    setNoteText('');
    Alert.alert('成功', '已新增筆記');
  }, [book, currentPage, selectedColor, noteText, addHighlight]);

  // 滑動翻頁（只用於非 PDF）
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dx) > 10,
    onPanResponderRelease: (_, gestureState) => {
      if (isPDF) return;
      if (gestureState.dx > 50) handlePageChange(currentPage - 2);
      else if (gestureState.dx < -50) handlePageChange(currentPage);
    },
  });

  const progress = totalPages > 0 ? (currentPage - 1) / totalPages : 0;
  const currentChapter = chapters[currentChapterIndex];
  const isCurrentPageBookmarked = bookmarks.some(b => b.page === currentPage - 1);

  if (!book) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
        <Text style={{ color: themeColors.text }}>找不到書籍</Text>
      </SafeAreaView>
    );
  }

  // 格式化 HTML 內容
  const formatContent = (html: string): string => {
    return html
      .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '\n\n$1\n')
      .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n\n$1\n')
      .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n\n$1\n')
      .replace(/<p[^>]*>(.*?)<\/p>/gi, '\n$1\n')
      .replace(/<li[^>]*>(.*?)<\/li>/gi, '\n  • $1')
      .replace(/<ul[^>]*>|<\/ul>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <StatusBar hidden={!showToolbar} />
      
      {/* 頂部工具欄 */}
      {showToolbar && (
        <SafeAreaView edges={['top']} style={[styles.toolbar, { backgroundColor: themeColors.toolbar }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.toolbarButton}>
            <Text style={styles.toolbarIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.toolbarTitle}>
            <Text style={[styles.toolbarTitleText, { color: themeColors.text }]} numberOfLines={1}>
              {book.title}
            </Text>
            {currentChapter && (
              <Text style={[styles.chapterTitle, { color: themeColors.textSecondary }]} numberOfLines={1}>
                {currentChapter.title}
              </Text>
            )}
            {isPDF && (
              <Text style={[styles.chapterTitle, { color: themeColors.textSecondary }]} numberOfLines={1}>
                PDF 文件
              </Text>
            )}
            {isMOBI && (
              <Text style={[styles.chapterTitle, { color: themeColors.textSecondary }]} numberOfLines={1}>
                Kindle (MOBI/AZW3)
              </Text>
            )}
            {isFB2 && (
              <Text style={[styles.chapterTitle, { color: themeColors.textSecondary }]} numberOfLines={1}>
                FB2 小說
              </Text>
            )}
            {isDoc && (
              <Text style={[styles.chapterTitle, { color: themeColors.textSecondary }]} numberOfLines={1}>
                Word 文件
              </Text>
            )}
            {isComic && (
              <Text style={[styles.chapterTitle, { color: themeColors.textSecondary }]} numberOfLines={1}>
                漫畫 (CBR/CBZ)
              </Text>
            )}
            {isText && !isEPUB && !isPDF && (
              <Text style={[styles.chapterTitle, { color: themeColors.textSecondary }]} numberOfLines={1}>
                {book?.format?.toUpperCase()} 文字
              </Text>
            )}
          </View>
          {/* 目錄按鈕 (僅 EPUB) */}
          {isEPUB && chapters.length > 0 && (
            <TouchableOpacity style={styles.toolbarButton} onPress={() => setShowTOCModal(true)}>
              <Text style={styles.toolbarIcon}>📚</Text>
            </TouchableOpacity>
          )}
          
          {/* 搜尋按鈕 */}
          <TouchableOpacity style={styles.toolbarButton} onPress={() => setShowSearchModal(true)}>
            <Text style={styles.toolbarIcon}>🔍</Text>
          </TouchableOpacity>
          
          {/* 書籤按鈕 */}
          <TouchableOpacity style={styles.toolbarButton} onPress={() => setShowBookmarkModal(true)}>
            <Text style={styles.toolbarIcon}>{isCurrentPageBookmarked ? '🔖' : '📑'}</Text>
          </TouchableOpacity>
          {/* 更多選項 */}
          <TouchableOpacity style={styles.toolbarButton} onPress={() => setShowNoteModal(true)}>
            <Text style={styles.toolbarIcon}>✏️</Text>
          </TouchableOpacity>
        </SafeAreaView>
      )}

      {/* PDF 閱讀器 */}
      {isPDF ? (
        <View style={styles.pdfContainer}>
          {isPDFLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={themeColors.accent} />
              <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>正在載入 PDF...</Text>
            </View>
          )}
          <Pdf
            ref={pdfRef}
            source={{ uri: book.filePath.startsWith('file://') ? book.filePath : `file://${book.filePath}` }}
            style={[styles.pdf, { backgroundColor: themeColors.background }]}
            onLoadComplete={handlePDFLoadComplete}
            onPageChanged={handlePDFPageChanged}
            onError={(error) => console.error('PDF Error:', error)}
            enablePaging={true}
            horizontal={true}
            enableAntialiasing={true}
            fitPolicy={0}
            spacing={0}
          />
        </View>
      ) : (
        /* EPUB/文字 閱讀器 */
        <ScrollView 
          {...panResponder.panHandlers} 
          style={styles.content} 
          contentContainerStyle={[
            styles.contentContainer, 
            { 
              paddingHorizontal: getMarginValue(margin),
              paddingTop: spacing.xl,
              paddingBottom: spacing.xxl * 2,
            }
          ]}
          onTouchEnd={toggleToolbar}
        >
          <Text 
            style={[
              styles.readerText, 
              { 
                color: themeColors.text, 
                fontSize, 
                fontWeight: fontWeight < 500 ? 'normal' : fontWeight < 700 ? '500' : 'bold',
                lineHeight: fontSize * lineHeight,
                fontFamily: fontFamily === 'System' ? undefined : fontFamily,
              }
            ]}
          >
            {formatContent(content || getTestContent('default'))}
          </Text>
        </ScrollView>
      )}

      {/* 底部控制欄 */}
      {showToolbar && !isPDF && (
        <SafeAreaView edges={['bottom']} style={[styles.bottomBar, { backgroundColor: themeColors.toolbar }]}>
          {/* 章節選擇 */}
          {chapters.length > 0 && (
            <View style={styles.chapterNav}>
              <TouchableOpacity 
                style={[styles.chapterButton, currentChapterIndex <= 0 && styles.chapterButtonDisabled]} 
                onPress={() => handleChapterChange('prev')}
                disabled={currentChapterIndex <= 0}
              >
                <Text style={[styles.chapterButtonText, { color: currentChapterIndex <= 0 ? themeColors.textSecondary : themeColors.text }]}>
                  上一章
                </Text>
              </TouchableOpacity>
              <Text style={[styles.chapterIndicator, { color: themeColors.textSecondary }]}>
                {currentChapterIndex + 1} / {chapters.length}
              </Text>
              <TouchableOpacity 
                style={[styles.chapterButton, currentChapterIndex >= chapters.length - 1 && styles.chapterButtonDisabled]} 
                onPress={() => handleChapterChange('next')}
                disabled={currentChapterIndex >= chapters.length - 1}
              >
                <Text style={[styles.chapterButtonText, { color: currentChapterIndex >= chapters.length - 1 ? themeColors.textSecondary : themeColors.text }]}>
                  下一章
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* 進度條 */}
          <View style={styles.progressSection}>
            <View style={[styles.progressTrack, { backgroundColor: themeColors.border }]}>
              <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: themeColors.accent }]} />
            </View>
            <View style={styles.progressLabels}>
              <Text style={[styles.progressText, { color: themeColors.textSecondary }]}>
                {Math.round(progress * 100)}%
              </Text>
              <Text style={[styles.progressText, { color: themeColors.textSecondary }]}>
                第 {currentPage} / {totalPages} 頁
              </Text>
            </View>
          </View>

          {/* 控制按鈕 */}
          <View style={styles.controls}>
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={() => handlePageChange(currentPage - 2)}
              disabled={currentPage <= 1}
            >
              <Text style={[styles.controlIcon, { color: currentPage <= 1 ? themeColors.textSecondary : themeColors.text }]}>◀◀</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={() => handlePageChange(currentPage - 2)}
              disabled={currentPage <= 1}
            >
              <Text style={[styles.controlIcon, { color: currentPage <= 1 ? themeColors.textSecondary : themeColors.text }]}>◀</Text>
            </TouchableOpacity>
            {/* TTS 播放按鈕 */}
            <TouchableOpacity 
              style={[styles.playButton, { backgroundColor: isTTSPlaying ? colors.error : themeColors.accent }]} 
              onPress={handleTTS}
              disabled={!ttsEnabled}
            >
              <Text style={styles.playIcon}>{isTTSPlaying ? '⏹' : '▶'}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={() => handlePageChange(currentPage)}
              disabled={currentPage >= totalPages}
            >
              <Text style={[styles.controlIcon, { color: currentPage >= totalPages ? themeColors.textSecondary : themeColors.text }]}>▶</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.controlButton} 
              onPress={() => handlePageChange(currentPage)}
              disabled={currentPage >= totalPages}
            >
              <Text style={[styles.controlIcon, { color: currentPage >= totalPages ? themeColors.textSecondary : themeColors.text }]}>▶▶</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      )}

      {/* 書籤 Modal */}
      <Modal visible={showBookmarkModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: themeColors.surface }]}>
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>新增書籤</Text>
            <TextInput
              style={[styles.modalInput, { color: themeColors.text, borderColor: themeColors.border }]}
              placeholder="書籤標題（可選）"
              placeholderTextColor={themeColors.textSecondary}
              value={bookmarkTitle}
              onChangeText={setBookmarkTitle}
            />
            <Text style={[styles.modalInfo, { color: themeColors.textSecondary }]}>
              頁面：第 {currentPage} 頁
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, { borderColor: themeColors.border }]} onPress={() => setShowBookmarkModal(false)}>
                <Text style={{ color: themeColors.text }}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonPrimary, { backgroundColor: themeColors.accent }]} onPress={handleAddBookmark}>
                <Text style={{ color: '#FFF' }}>儲存</Text>
              </TouchableOpacity>
            </View>
            
            {/* 現有書籤列表 */}
            {bookmarks.length > 0 && (
              <View style={styles.bookmarkList}>
                <Text style={[styles.bookmarkListTitle, { color: themeColors.text }]}>我的書籤</Text>
                {bookmarks.map((b) => (
                  <View key={b.id} style={[styles.bookmarkItem, { borderColor: themeColors.border }]}>
                    <Text style={{ color: themeColors.text }}>{b.title || `第 ${b.page + 1} 頁`}</Text>
                    <TouchableOpacity onPress={() => handleDeleteBookmark(b.id)}>
                      <Text style={{ color: colors.error }}>刪除</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* 筆記 Modal */}
      <Modal visible={showNoteModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: themeColors.surface }]}>
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>新增筆記</Text>
            
            {/* 顏色選擇 */}
            <View style={styles.colorPicker}>
              {(['yellow', 'green', 'blue', 'pink'] as HighlightColor[]).map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[styles.colorOption, { backgroundColor: color === 'yellow' ? '#FFE066' : color === 'green' ? '#69DB7C' : color === 'blue' ? '#74C0FC' : '#F783AC' }, selectedColor === color && styles.colorOptionSelected]}
                  onPress={() => setSelectedColor(color)}
                />
              ))}
            </View>
            
            <TextInput
              style={[styles.modalInput, styles.modalTextArea, { color: themeColors.text, borderColor: themeColors.border }]}
              placeholder="輸入筆記內容..."
              placeholderTextColor={themeColors.textSecondary}
              value={noteText}
              onChangeText={setNoteText}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, { borderColor: themeColors.border }]} onPress={() => setShowNoteModal(false)}>
                <Text style={{ color: themeColors.text }}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonPrimary, { backgroundColor: themeColors.accent }]} onPress={handleAddHighlight}>
                <Text style={{ color: '#FFF' }}>儲存</Text>
              </TouchableOpacity>
            </View>
            
            {/* 現有筆記列表 */}
            {highlights.length > 0 && (
              <View style={styles.bookmarkList}>
                <Text style={[styles.bookmarkListTitle, { color: themeColors.text }]}>我的筆記</Text>
                {highlights.slice(0, 3).map((h) => (
                  <View key={h.id} style={[styles.bookmarkItem, { borderColor: themeColors.border }]}>
                    <Text style={{ color: themeColors.text }} numberOfLines={2}>{h.text}</Text>
                    <TouchableOpacity onPress={() => removeHighlight(h.id)}>
                      <Text style={{ color: colors.error }}>刪除</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* 目錄 Modal */}
      <Modal visible={showTOCModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: themeColors.surface }]}>
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>目錄</Text>
            <ScrollView style={styles.tocList}>
              {chapters.map((chapter, index) => (
                <TouchableOpacity
                  key={chapter.id || index}
                  style={[styles.tocItem, index === currentChapterIndex && { backgroundColor: themeColors.accent + '20' }]}
                  onPress={() => handleJumpToChapter(index)}
                >
                  <Text style={[styles.tocText, { color: index === currentChapterIndex ? themeColors.accent : themeColors.text }]} numberOfLines={2}>
                    {index + 1}. {chapter.title}
                  </Text>
                </TouchableOpacity>
              ))}
              {chapters.length === 0 && (
                <Text style={{ color: themeColors.textSecondary, textAlign: 'center', padding: spacing.lg }}>
                  此書籍沒有章節目錄
                </Text>
              )}
            </ScrollView>
            <TouchableOpacity style={[styles.modalButton, styles.modalButtonPrimary, { backgroundColor: themeColors.accent }]} onPress={() => setShowTOCModal(false)}>
              <Text style={{ color: '#FFF' }}>關閉</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 搜尋 Modal */}
      <Modal visible={showSearchModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: themeColors.surface }]}>
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>全文搜尋</Text>
            <TextInput
              style={[styles.modalInput, { color: themeColors.text, borderColor: themeColors.border }]}
              placeholder="輸入搜尋關鍵字..."
              placeholderTextColor={themeColors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, { borderColor: themeColors.border }]} onPress={() => setShowSearchModal(false)}>
                <Text style={{ color: themeColors.text }}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonPrimary, { backgroundColor: themeColors.accent }]} onPress={handleSearch}>
                <Text style={{ color: '#FFF' }}>搜尋</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  pdfContainer: { flex: 1 },
  pdf: { flex: 1 },
  loadingContainer: { 
    position: 'absolute', 
    top: 0, left: 0, right: 0, bottom: 0, 
    justifyContent: 'center', alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.9)', 
    zIndex: 10 
  },
  loadingText: { marginTop: 10, fontSize: 14 },
  toolbar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  toolbarButton: { padding: spacing.sm },
  toolbarIcon: { fontSize: 20 },
  toolbarTitle: { flex: 1, alignItems: 'center', paddingHorizontal: spacing.sm },
  toolbarTitleText: { ...typography.bodyMedium, fontWeight: '600' },
  chapterTitle: { ...typography.small, marginTop: 2 },
  content: { flex: 1 },
  contentContainer: { flexGrow: 1 },
  readerText: { ...typography.reader, textAlign: 'justify' },
  bottomBar: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  chapterNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  chapterButton: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  chapterButtonDisabled: { opacity: 0.5 },
  chapterButtonText: { ...typography.body },
  chapterIndicator: { ...typography.body, fontWeight: '500' },
  progressSection: { marginBottom: spacing.md },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
  progressText: { ...typography.small },
  controls: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.lg },
  controlButton: { padding: spacing.md },
  controlIcon: { fontSize: 20 },
  playButton: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  playIcon: { fontSize: 18, color: '#FFFFFF', marginLeft: 2 },
  
  // Modal 樣式
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', maxHeight: '70%', borderRadius: 16, padding: spacing.lg },
  modalTitle: { ...typography.h2, fontWeight: '600', marginBottom: spacing.md, textAlign: 'center' },
  modalInput: { borderWidth: 1, borderRadius: 8, padding: spacing.md, marginBottom: spacing.md, ...typography.body },
  modalTextArea: { height: 100, textAlignVertical: 'top' },
  modalInfo: { ...typography.caption, marginBottom: spacing.md },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  modalButton: { flex: 1, padding: spacing.md, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  modalButtonPrimary: { borderWidth: 0 },
  
  // 顏色選擇器
  colorPicker: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md, marginBottom: spacing.md },
  colorOption: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
  colorOptionSelected: { borderColor: '#000', transform: [{ scale: 1.1 }] },
  
  // 書籤/筆記列表
  bookmarkList: { marginTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  bookmarkListTitle: { ...typography.bodyMedium, fontWeight: '600', marginBottom: spacing.sm },
  bookmarkItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1 },
  
  // 目錄樣式
  tocList: { maxHeight: 400 },
  tocItem: { paddingVertical: spacing.md, paddingHorizontal: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  tocText: { ...typography.body },
});

export default ReaderScreen;
