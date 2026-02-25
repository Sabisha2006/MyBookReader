/**
 * MyBookReader - ProgressBar 元件
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing, typography } from '../../constants/theme';

interface ProgressBarProps {
  progress: number;
  height?: number;
  color?: string;
  backgroundColor?: string;
  showPercentage?: boolean;
  showLabel?: string;
  style?: ViewStyle;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress, height = 4, color = colors.accent, backgroundColor = colors.border,
  showPercentage = false, showLabel, style,
}) => {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const percentage = Math.round(clampedProgress * 100);

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.track, { height, backgroundColor, borderRadius: height / 2 }]}>
        <View style={[styles.fill, { width: `${percentage}%`, height, backgroundColor: color, borderRadius: height / 2 }]} />
      </View>
      {(showPercentage || showLabel) && (
        <View style={styles.labelContainer}>
          {showLabel && <Text style={styles.label}>{showLabel}</Text>}
          {showPercentage && <Text style={styles.percentage}>{percentage}%</Text>}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { width: '100%' },
  track: { width: '100%', overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0 },
  labelContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs },
  label: { ...typography.small, color: colors.textSecondary },
  percentage: { ...typography.small, color: colors.textSecondary },
});

export default ProgressBar;
