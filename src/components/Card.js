import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export default function Card({ children, style, padded = true, tint, floating = false }) {
  const { c, radius, mode } = useTheme();

  const bg = {
    primary: c.primaryDim,
    sage: c.sageDim,
    accent: c.accentDim,
    blush: c.blushDim,
    lavender: c.lavenderDim,
    butter: c.butterDim,
    warm: c.bgWarm,
    surface: '#fff',
  }[tint] || '#fff';

  const shadow = mode === 'light' ? (floating ? styles.shadowFloat : styles.shadow) : {};

  return (
    <View
      style={[
        {
          backgroundColor: bg,
          borderRadius: radius.lg,
          padding: padded ? 18 : 0,
          ...shadow,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: Platform.select({
    ios: {
      shadowColor: '#1F2937',
      shadowOpacity: 0.06,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 4 },
    },
    android: { elevation: 2 },
    web: {
      boxShadow: '0 4px 14px rgba(31, 41, 55, 0.06)',
    },
    default: {},
  }),
  shadowFloat: Platform.select({
    ios: {
      shadowColor: '#1F2937',
      shadowOpacity: 0.12,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 12 },
    },
    android: { elevation: 8 },
    web: {
      boxShadow: '0 12px 24px rgba(31, 41, 55, 0.12)',
    },
    default: {},
  }),
});
