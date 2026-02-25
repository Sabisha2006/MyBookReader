/**
 * MyBookReader - Button 元件
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { colors, borderRadius, spacing, typography } from '../../constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps {
  title?: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title, onPress, variant = 'primary', size = 'medium',
  disabled = false, loading = false, icon, iconPosition = 'left', style, textStyle,
}) => {
  const isDisabled = disabled || loading;

  const getContainerStyle = (): ViewStyle[] => {
    const base: ViewStyle[] = [styles.container, styles[`${size}Container`]];
    if (variant === 'primary') base.push(styles.primaryContainer);
    else if (variant === 'secondary') base.push(styles.secondaryContainer);
    else if (variant === 'ghost') base.push(styles.ghostContainer);
    else if (variant === 'icon') base.push(styles.iconContainer);
    if (isDisabled) base.push(styles.disabled);
    if (style) base.push(style);
    return base;
  };

  const getTextStyle = (): TextStyle[] => {
    const base: TextStyle[] = [styles.text, styles[`${size}Text`]];
    if (variant === 'primary') base.push(styles.primaryText);
    else if (variant === 'secondary' || variant === 'ghost') base.push(styles.ghostText);
    if (textStyle) base.push(textStyle);
    return base;
  };

  return (
    <TouchableOpacity style={getContainerStyle()} onPress={onPress} disabled={isDisabled} activeOpacity={0.7}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#FFF' : colors.primary} size="small" />
      ) : (
        <>
          {icon && iconPosition === 'left' && icon}
          {title && <Text style={getTextStyle()}>{title}</Text>}
          {icon && iconPosition === 'right' && icon}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: borderRadius.full, gap: spacing.sm },
  smallContainer: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, minHeight: 36 },
  mediumContainer: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, minHeight: 44 },
  largeContainer: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xl, minHeight: 52 },
  primaryContainer: { backgroundColor: colors.primary },
  secondaryContainer: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
  ghostContainer: { backgroundColor: 'transparent' },
  iconContainer: { width: 44, height: 44, borderRadius: borderRadius.full, backgroundColor: colors.backgroundLight },
  disabled: { opacity: 0.5 },
  text: { ...typography.button },
  smallText: { fontSize: 14 },
  mediumText: { fontSize: 16 },
  largeText: { fontSize: 18 },
  primaryText: { color: '#FFFFFF' },
  ghostText: { color: colors.primary },
});

export default Button;
