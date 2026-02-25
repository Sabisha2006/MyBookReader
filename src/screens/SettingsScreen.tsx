/**
 * MyBookReader - SettingsScreen
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { colors, spacing, typography, borderRadius } from '../constants/theme';
import { useSettingsStore } from '../stores/settingsStore';
import { useTheme } from '../hooks/useTheme';
import type { ReadingThemeType, ScreenOrientation } from '../types';
import { FONT_OPTIONS, FONT_WEIGHT_OPTIONS } from '../types';

interface SettingsScreenProps {
  navigation: any;
}

const THEME_OPTIONS: { key: ReadingThemeType; label: string; emoji: string }[] = [
  { key: 'day', label: '日間', emoji: '☀️' },
  { key: 'night', label: '夜間', emoji: '🌙' },
  { key: 'sepia', label: '晨曦', emoji: '🌅' },
  { key: 'twilight', label: '暮光', emoji: '🌆' },
];

const LINE_HEIGHT_OPTIONS = [
  { label: '1.0', value: 1.0 },
  { label: '1.25', value: 1.25 },
  { label: '1.5', value: 1.5 },
  { label: '1.75', value: 1.75 },
  { label: '2.0', value: 2.0 },
];

const ORIENTATION_OPTIONS: { key: ScreenOrientation; label: string; emoji: string }[] = [
  { key: 'auto', label: '自動', emoji: '🔄' },
  { key: 'portrait', label: '直向', emoji: '📱' },
  { key: 'landscape', label: '橫向', emoji: '🔁' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const { colors: themeColors, isDark } = useTheme();
  const { 
    fontSize, setFontSize, 
    fontFamily, setFontFamily,
    fontWeight, setFontWeight,
    lineHeight, setLineHeight, 
    margin, setMargin, 
    theme, setTheme, 
    screenOrientation, setScreenOrientation,
    ttsSpeed, setTtsSpeed, 
    ttsEnabled, setTtsEnabled,
    resetSettings 
  } = useSettingsStore();

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: themeColors.text }]}>{title}</Text>
      <View style={[styles.sectionContent, { backgroundColor: themeColors.surface }]}>{children}</View>
    </View>
  );

  const renderSliderRow = (label: string, value: number, min: number, max: number, step: number, onValueChange: (v: number) => void, formatValue?: (v: number) => string) => (
    <View style={styles.settingRow}>
      <View style={styles.settingLabelRow}>
        <Text style={[styles.settingLabel, { color: themeColors.text }]}>{label}</Text>
        <Text style={[styles.settingValue, { color: themeColors.accent }]}>{formatValue ? formatValue(value) : value}</Text>
      </View>
      <Slider style={styles.slider} minimumValue={min} maximumValue={max} step={step} value={value} onValueChange={onValueChange} minimumTrackTintColor={themeColors.accent} maximumTrackTintColor={colors.border} thumbTintColor={themeColors.accent} />
    </View>
  );

  const renderSelectRow = (label: string, value: string | number, options: { label: string; value: string | number }[], onSelect: (v: any) => void) => (
    <View style={styles.settingRow}>
      <Text style={[styles.settingLabel, { color: themeColors.text }]}>{label}</Text>
      <View style={styles.selectOptions}>
        {options.map((option) => (
          <TouchableOpacity key={String(option.value)} style={[styles.selectOption, value === option.value && styles.selectOptionActive, { backgroundColor: value === option.value ? themeColors.accent : 'transparent', borderColor: themeColors.border }]} onPress={() => onSelect(option.value)}>
            <Text style={[styles.selectOptionText, { color: value === option.value ? '#FFF' : themeColors.textSecondary }]}>{option.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderThemeOptions = () => (
    <View style={styles.settingRow}>
      <Text style={[styles.settingLabel, { color: themeColors.text }]}>主題</Text>
      <View style={styles.themeOptions}>
        {THEME_OPTIONS.map((option) => (
          <TouchableOpacity key={option.key} style={[styles.themeOption, theme === option.key && styles.themeOptionActive, { backgroundColor: theme === option.key ? themeColors.accent : themeColors.surface, borderColor: themeColors.border }]} onPress={() => setTheme(option.key)}>
            <Text style={styles.themeEmoji}>{option.emoji}</Text>
            <Text style={[styles.themeLabel, { color: theme === option.key ? '#FFF' : themeColors.textSecondary }]}>{option.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderOrientationOptions = () => (
    <View style={styles.settingRow}>
      <Text style={[styles.settingLabel, { color: themeColors.text }]}>螢幕旋轉</Text>
      <View style={styles.themeOptions}>
        {ORIENTATION_OPTIONS.map((option) => (
          <TouchableOpacity key={option.key} style={[styles.themeOption, screenOrientation === option.key && styles.themeOptionActive, { backgroundColor: screenOrientation === option.key ? themeColors.accent : themeColors.surface, borderColor: themeColors.border }]} onPress={() => setScreenOrientation(option.key)}>
            <Text style={styles.themeEmoji}>{option.emoji}</Text>
            <Text style={[styles.themeLabel, { color: screenOrientation === option.key ? '#FFF' : themeColors.textSecondary }]}>{option.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderTTSEnabledToggle = () => (
    <View style={styles.settingRow}>
      <Text style={[styles.settingLabel, { color: themeColors.text }]}>朗讀功能</Text>
      <View style={styles.selectOptions}>
        <TouchableOpacity 
          style={[styles.selectOption, ttsEnabled && styles.selectOptionActive, { backgroundColor: ttsEnabled ? themeColors.accent : 'transparent', borderColor: themeColors.border }]} 
          onPress={() => setTtsEnabled(true)}
        >
          <Text style={[styles.selectOptionText, { color: ttsEnabled ? '#FFF' : themeColors.textSecondary }]}>開</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.selectOption, !ttsEnabled && styles.selectOptionActive, { backgroundColor: !ttsEnabled ? themeColors.accent : 'transparent', borderColor: themeColors.border }]} 
          onPress={() => setTtsEnabled(false)}
        >
          <Text style={[styles.selectOptionText, { color: !ttsEnabled ? '#FFF' : themeColors.textSecondary }]}>關</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]} edges={['top']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backButton, { color: themeColors.accent }]}>← 返回</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: themeColors.text }]}>設定</Text>
        <View style={{ width: 60 }} />
      </View>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderSection('閱讀設定', <>
          {renderSliderRow('字體大小', fontSize, 14, 28, 1, setFontSize, (v) => `${v}px`)}
          {renderSelectRow('字體類型', fontFamily, FONT_OPTIONS, (v) => setFontFamily(v as string))}
          {renderSelectRow('字體粗細', fontWeight, FONT_WEIGHT_OPTIONS, (v) => setFontWeight(Number(v)))}
          {renderSelectRow('行距', lineHeight, LINE_HEIGHT_OPTIONS, (v) => setLineHeight(Number(v)))}
          {renderSelectRow('頁邊距', margin, [{ label: '小', value: 'small' }, { label: '中', value: 'medium' }, { label: '大', value: 'large' }], (v) => setMargin(v as any))}
        </>)}
        {renderSection('外觀', <>
          {renderThemeOptions()}
          {renderOrientationOptions()}
        </>)}
        {renderSection('朗讀設定', <>
          {renderTTSEnabledToggle()}
          {ttsEnabled && renderSliderRow('朗讀速度', ttsSpeed, 0.5, 2.0, 0.1, setTtsSpeed, (v) => `${v.toFixed(1)}x`)}
        </>)}
        {renderSection('關於', <View style={styles.aboutRow}><Text style={[styles.aboutLabel, { color: themeColors.textSecondary }]}>版本</Text><Text style={[styles.aboutValue, { color: themeColors.text }]}>1.0.0</Text></View>)}
        <View style={styles.resetSection}>
          <TouchableOpacity style={[styles.resetButton, { borderColor: colors.error }]} onPress={resetSettings}>
            <Text style={[styles.resetButtonText, { color: colors.error }]}>重置所有設定</Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.md },
  backButton: { ...typography.body, fontWeight: '600' },
  title: { ...typography.h2, fontWeight: '600' },
  scrollView: { flex: 1, paddingHorizontal: spacing.md },
  section: { marginBottom: spacing.lg },
  sectionTitle: { ...typography.h3, fontWeight: '600', marginBottom: spacing.sm },
  sectionContent: { borderRadius: borderRadius.lg, padding: spacing.md },
  settingRow: { marginBottom: spacing.md },
  settingLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  settingLabel: { ...typography.body },
  settingValue: { ...typography.bodyMedium },
  slider: { width: '100%', height: 40 },
  selectOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  selectOption: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: borderRadius.md, borderWidth: 1 },
  selectOptionActive: { borderWidth: 0 },
  selectOptionText: { ...typography.caption },
  themeOptions: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  themeOption: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: borderRadius.md, borderWidth: 1 },
  themeOptionActive: { borderWidth: 0 },
  themeEmoji: { fontSize: 24, marginBottom: spacing.xs },
  themeLabel: { ...typography.small },
  aboutRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  aboutLabel: { ...typography.body },
  aboutValue: { ...typography.bodyMedium },
  resetSection: { marginTop: spacing.lg, alignItems: 'center' },
  resetButton: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl, borderRadius: borderRadius.md, borderWidth: 1 },
  resetButtonText: { ...typography.bodyMedium },
});

export default SettingsScreen;
