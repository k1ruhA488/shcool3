import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type Props = {
  label: string;
  onPress: () => void;
  style?: ViewStyle;
  variant?: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function GlassButton({ label, onPress, style, variant = 'primary', disabled, accessibilityLabel }: Props) {
  const colors =
    variant === 'primary'
      ? ['rgba(59,130,246,0.85)', 'rgba(139,92,246,0.75)']
      : variant === 'danger'
      ? ['rgba(239,68,68,0.75)', 'rgba(244,63,94,0.65)']
      : ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.08)'];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.btn, style, pressed && !disabled && { opacity: 0.85, transform: [{ scale: 0.99 }] }, disabled && { opacity: 0.5 }]}
    >
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    paddingHorizontal: 16,
  },
  label: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
