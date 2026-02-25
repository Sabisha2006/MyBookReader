/**
 * MyBookReader - BookCard 元件
 * 效能優化版本
 */

import React, { useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { colors, borderRadius, spacing, typography, shadows } from '../../constants/theme';
import ProgressBar from '../ui/ProgressBar';
import type { Book } from '../../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - spacing.md * 3) / 2;

interface BookCardProps {
  book: Book;
  onPress: () => void;
  onLongPress?: () => void;
}

// ✅ 格式顏色映射 - 常數放在組件外面
const formatColors: Record<string, string> = {
  epub: '#4A90D9',
  pdf: '#E74C3C',
  mobi: '#FF9900',
  azw3: '#FF9900',
  fb2: '#9B59B6',
  doc: '#2E86DE',
  docx: '#2E86DE',
  rtf: '#2E86DE',
  odt: '#2E86DE',
  djvu: '#1ABC9C',
  cbr: '#F39C12',
  cbz: '#F39C12',
  txt: '#95A5A6',
};

// ✅ 使用 React.memo 避免不必要的重渲染
export const BookCard: React.FC<BookCardProps> = React.memo(({ book, onPress, onLongPress }) => {
  
  // ✅ 使用 useMemo 優化計算
  const progress = useMemo(() => {
    return book.totalPages > 0 ? book.currentPage / book.totalPages : book.currentPosition;
  }, [book.totalPages, book.currentPage, book.currentPosition]);

  const formatColor = useMemo(() => {
    return formatColors[book.format] || colors.primary;
  }, [book.format]);

  const firstChar = useMemo(() => {
    return book.title.charAt(0).toUpperCase();
  }, [book.title]);

  const hasCover = useMemo(() => {
    return !!book.coverPath;
  }, [book.coverPath]);

  const progressPercent = useMemo(() => {
    return Math.round(progress * 100);
  }, [progress]);

  const isFavorite = useMemo(() => {
    return book.isFavorite;
  }, [book.isFavorite]);

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress} 
      onLongPress={onLongPress} 
      activeOpacity={0.8}
    >
      <View style={styles.coverContainer}>
        {hasCover ? (
          <Image 
            source={{ uri: book.coverPath }} 
            style={styles.cover} 
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.placeholderCover, { backgroundColor: formatColor }]}>
            <Text style={styles.placeholderText}>{firstChar}</Text>
          </View>
        )}
        <View style={[styles.formatBadge, { backgroundColor: formatColor }]}>
          <Text style={styles.formatText}>{book.format.toUpperCase()}</Text>
        </View>
      </View>
      
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>{book.title}</Text>
        {book.author && <Text style={styles.author} numberOfLines={1}>{book.author}</Text>}
        <View style={styles.progressContainer}>
          <ProgressBar 
            progress={progress} 
            height={3} 
            color={colors.accent} 
            backgroundColor={colors.border} 
          />
          <Text style={styles.progressText}>{progressPercent}%</Text>
        </View>
      </View>
      
      {isFavorite && (
        <View style={styles.favoriteIcon}>
          <Text style={styles.favoriteText}>❤️</Text>
        </View>
      )}
    </TouchableOpacity>
  );
});

// ✅ 顯示名稱有助於調試
BookCard.displayName = 'BookCard';

const styles = StyleSheet.create({
  container: { 
    width: CARD_WIDTH, 
    backgroundColor: colors.surfaceLight, 
    borderRadius: borderRadius.lg, 
    overflow: 'hidden', 
    ...shadows.md 
  },
  coverContainer: { 
    width: '100%', 
    aspectRatio: 2 / 3, 
    backgroundColor: colors.backgroundLight, 
    position: 'relative' 
  },
  cover: { 
    width: '100%', 
    height: '100%' 
  },
  placeholderCover: { 
    width: '100%', 
    height: '100%', 
    backgroundColor: colors.primary, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  placeholderText: { 
    fontSize: 48, 
    fontWeight: '700', 
    color: '#FFFFFF', 
    opacity: 0.3 
  },
  formatBadge: { 
    position: 'absolute', 
    top: spacing.sm, 
    right: spacing.sm, 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    paddingHorizontal: spacing.sm, 
    paddingVertical: 2, 
    borderRadius: borderRadius.sm 
  },
  formatText: { 
    ...typography.small, 
    color: '#FFFFFF', 
    fontSize: 10, 
    fontWeight: '600' 
  },
  infoContainer: { 
    padding: spacing.md 
  },
  title: { 
    ...typography.bodyMedium, 
    color: colors.textPrimary, 
    marginBottom: spacing.xs 
  },
  author: { 
    ...typography.caption, 
    color: colors.textSecondary, 
    marginBottom: spacing.sm 
  },
  progressContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: spacing.sm 
  },
  progressText: { 
    ...typography.small, 
    color: colors.textTertiary, 
    minWidth: 32, 
    textAlign: 'right' 
  },
  favoriteIcon: { 
    position: 'absolute', 
    top: spacing.sm, 
    left: spacing.sm 
  },
  favoriteText: { 
    fontSize: 16 
  },
});

export default BookCard;
