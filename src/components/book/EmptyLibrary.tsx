/**
 * MyBookReader - EmptyLibrary 元件
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';
import Button from '../ui/Button';

interface EmptyLibraryProps {
  onAddBook: () => void;
}

export const EmptyLibrary: React.FC<EmptyLibraryProps> = ({ onAddBook }) => {
  return (
    <View style={styles.container}>
      <View style={styles.illustrationContainer}>
        <View style={styles.bookStack}>
          <View style={[styles.book, styles.bookBottom]} />
          <View style={[styles.book, styles.bookMiddle]} />
          <View style={[styles.book, styles.bookTop]}>
            <Text style={styles.questionMark}>?</Text>
          </View>
        </View>
      </View>
      <Text style={styles.title}>還沒有任何書籍</Text>
      <Text style={styles.description}>
        開始你的閱讀之旅！{"\n"}
        點擊下方按鈕匯入你的第一本電子書
      </Text>
      <Button title="新增書籍" onPress={onAddBook} variant="primary" size="large" style={styles.button} />
      <View style={styles.formatsContainer}>
        <Text style={styles.formatsLabel}>支援格式</Text>
        <View style={styles.formatTags}>
          <Text style={styles.formatTag}>EPUB</Text>
          <Text style={styles.formatTag}>PDF</Text>
          <Text style={styles.formatTag}>MOBI</Text>
          <Text style={styles.formatTag}>TXT</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xl },
  illustrationContainer: { width: 160, height: 160, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.xl },
  bookStack: { position: 'relative', width: 100, height: 120 },
  book: { position: 'absolute', width: 80, height: 110, backgroundColor: colors.secondary, borderRadius: 4 },
  bookBottom: { left: 20, top: 10, opacity: 0.5, transform: [{ rotate: '-10deg' }] },
  bookMiddle: { left: 10, top: 5, opacity: 0.7, transform: [{ rotate: '-5deg' }] },
  bookTop: { left: 0, top: 0, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  questionMark: { fontSize: 48, fontWeight: '700', color: '#FFFFFF' },
  title: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.md, textAlign: 'center' },
  description: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl, lineHeight: 24 },
  button: { minWidth: 200 },
  formatsContainer: { marginTop: spacing.xl, alignItems: 'center' },
  formatsLabel: { ...typography.caption, color: colors.textTertiary, marginBottom: spacing.sm },
  formatTags: { flexDirection: 'row', gap: spacing.sm },
  formatTag: { ...typography.small, color: colors.textSecondary, backgroundColor: colors.backgroundLight, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: 12 },
});

export default EmptyLibrary;
