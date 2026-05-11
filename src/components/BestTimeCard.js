import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Ionicons } from './Icon';
import { useTheme } from '../theme/ThemeContext';
import { format12h } from '../utils/time';

export function ConditionScore({ score = 0 }) {
  const { c } = useTheme();
  const color = score >= 75 ? c.success : score >= 50 ? c.warning : c.danger;
  return (
    <View style={{ alignItems: 'center', minWidth: 56 }}>
      <Text style={{ color, fontSize: 28, fontWeight: '700', lineHeight: 32 }}>{score}</Text>
      <Text style={{ color: c.textTertiary, fontSize: 9, letterSpacing: 1.5, fontWeight: '700', marginTop: 2 }}>SCORE</Text>
      <View style={{ width: 44, height: 4, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 999, marginTop: 6, overflow: 'hidden' }}>
        <View style={{ width: `${score}%`, height: '100%', backgroundColor: color, borderRadius: 999 }} />
      </View>
    </View>
  );
}

export function BestTimeCard({ window, onStart }) {
  const { c, radius } = useTheme();
  if (!window) return null;

  const tempC = Math.round(window.temperature);
  const isGood = window.score >= 75;
  const isFair = window.score >= 50;

  const cardShadow = Platform.select({
    ios: { shadowColor: c.primary, shadowOpacity: 0.18, shadowRadius: 22, shadowOffset: { width: 0, height: 10 } },
    android: { elevation: 10 },
    web: { boxShadow: `0 10px 32px ${c.primary}30` },
  });

  return (
    <View style={[styles.heroCard, {
      backgroundColor: c.primaryDim,
      borderRadius: radius.xl,
      ...cardShadow,
    }]}>
      {/* Subtle gradient stripe top */}
      <View style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '35%',
        backgroundColor: c.primary,
        opacity: 0.08,
        borderTopLeftRadius: radius.xl,
        borderTopRightRadius: radius.xl,
      }} />

      {/* Sun/moon emoji */}
      <View style={styles.emoji}>
        <Text style={{ fontSize: 52 }}>{window.isDay ? '☀️' : '🌙'}</Text>
      </View>

      <Text style={{ color: c.primaryDeep, fontSize: 11, letterSpacing: 2.5, fontWeight: '700' }}>
        BEST TIME TODAY
      </Text>
      <Text style={{ color: c.text, fontSize: 44, fontWeight: '300', marginTop: 8, letterSpacing: -1.5 }}>
        {format12h(window.time)}
      </Text>
      <Text style={{ color: c.textSecondary, fontSize: 13, marginTop: 4 }}>
        {tempC}°C · UV {Math.round(window.uv)} · {window.isDay ? 'Daylight' : 'Evening'}
      </Text>

      <View style={[styles.divider, { backgroundColor: 'rgba(0,0,0,0.06)' }]} />

      <View style={styles.bottom}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '600', lineHeight: 20 }}>
            {isGood ? '✅ Excellent for a walk' : isFair ? '⚠️ Decent — stay hydrated' : '🌡️ Try indoors instead'}
          </Text>
          {window.reasons.length > 0 && (
            <Text style={{ color: c.textTertiary, fontSize: 12, marginTop: 2 }}>
              {window.reasons.slice(0, 2).join(' · ')}
            </Text>
          )}
        </View>
        <ConditionScore score={window.score} />
        <Pressable
          onPress={onStart}
          style={({ pressed }) => [styles.startBtn, {
            backgroundColor: c.primary,
            opacity: pressed ? 0.8 : 1,
            ...Platform.select({
              ios: { shadowColor: c.primary, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
              android: { elevation: 6 },
              web: { boxShadow: `0 4px 14px ${c.primary}66` },
            }),
          }]}
        >
          <Text style={{ color: '#fff', fontSize: 16 }}>▶</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 24, overflow: 'hidden', position: 'relative' },
  emoji: { position: 'absolute', top: 14, right: 18, opacity: 0.95 },
  divider: { height: 1, marginVertical: 18 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  startBtn: {
    width: 48, height: 48, borderRadius: 999,
    alignItems: 'center', justifyContent: 'center',
  },
});
