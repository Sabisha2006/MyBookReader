/**
 * MyBookReader - BookGrid 元件
 * 效能優化版本
 */

import React, { useCallback, useMemo } from 'react';
import { FlatList, View, StyleSheet, Dimensions, ListRenderItem } from 'react-native';
import { spacing } from '../../constants/theme';
import BookCard from './BookCard';
import EmptyLibrary from './EmptyLibrary';
import type { Book } from '../../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const NUM_COLUMNS = 2;

// ✅ 計算常量放在組件外面
const ITEM_HEIGHT = 220;

interface BookGridProps {
  books: Book[];
  onBookPress: (book: Book) => void;
  onBookLongPress?: (book: Book) => void;
  onAddBook: () => void;
  ListHeaderComponent?: React.ReactElement;
  ListFooterComponent?: React.ReactElement;
}

// ✅ 使用 React.memo 避免不必要的重渲染
export const BookGrid: React.FC<BookGridProps> = React.memo(({
  books,
  onBookPress,
  onBookLongPress,
  onAddBook,
  ListHeaderComponent,
  ListFooterComponent,
}) => {
  
  // ✅ 使用 useMemo 優化 columnWrapperStyle
  const columnWrapperStyle = useMemo(() => {
    return books.length > 0 ? styles.row : undefined;
  }, [books.length]);

  // ✅ 使用 useMemo 優化 contentContainerStyle
  const contentContainerStyle = useMemo(() => {
    return [
      styles.container,
      books.length === 0 && styles.emptyContainer
    ];
  }, [books.length]);

  // ✅ 使用 useCallback 優化 renderItem
  const renderItem: ListRenderItem<Book> = useCallback(({ item, index }) => {
    const isLeftColumn = index % NUM_COLUMNS === 0;
    return (
      <View style={[styles.cardWrapper, isLeftColumn ? styles.leftCard : styles.rightCard]}>
        <BookCard
          book={item}
          onPress={() => onBookPress(item)}
          onLongPress={onBookLongPress ? () => onBookLongPress(item) : undefined}
        />
      </View>
    );
  }, [onBookPress, onBookLongPress]);

  // ✅ 使用 useCallback 優化 keyExtractor
  const keyExtractor = useCallback((item: Book) => item.id, []);

  // ✅ 使用 useCallback 優化 getItemLayout（可選，用於固定高度列表）
  const getItemLayout = useCallback(
    (_data: Book[] | null, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  // ✅ 使用 useCallback 優化 ListEmptyComponent
  const ListEmptyComponent = useCallback(
    () => <EmptyLibrary onAddBook={onAddBook} />,
    [onAddBook]
  );

  return (
    <FlatList
      data={books}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={NUM_COLUMNS}
      contentContainerStyle={contentContainerStyle}
      columnWrapperStyle={columnWrapperStyle}
      ListHeaderComponent={ListHeaderComponent}
      ListFooterComponent={ListFooterComponent}
      ListEmptyComponent={ListEmptyComponent}
      showsVerticalScrollIndicator={false}
      // ✅ 效能優化選項
      removeClippedSubviews={true} // 離開螢幕的項目不渲染
      maxToRenderPerBatch={10} // 每次最多渲染 10 個項目
      windowSize={5} // 螢幕上下各維持 5 個項目的渲染
      initialNumToRender={8} // 初始渲染 8 個項目
      updateCellsBatchingPeriod={50} // 批量更新間隔
    />
  );
});

// ✅ 顯示名稱有助於調試
BookGrid.displayName = 'BookGrid';

const styles = StyleSheet.create({
  container: { 
    paddingHorizontal: spacing.md, 
    paddingTop: spacing.md, 
    paddingBottom: spacing.xxl * 2 
  },
  emptyContainer: { flex: 1 },
  row: { justifyContent: 'space-between', marginBottom: spacing.md },
  cardWrapper: { flex: 1 },
  leftCard: { marginRight: spacing.sm },
  rightCard: { marginLeft: spacing.sm },
});

export default BookGrid;
