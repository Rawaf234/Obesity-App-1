import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, Pressable, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, Animated, Dimensions, Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { saveProfile } from '../services/profile';
import { requestLocation } from '../services/location';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const STEPS = ['welcome', 'basics', 'fitness', 'goal', 'schedule', 'location', 'done'];

export default function OnboardingScreen({ onComplete }) {
  const { c, radius } = useTheme();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    name: '', age: '', height: '', weight: '', gender: '',
    fitness: 'light', goal: 'general',
    sleepStart: '23', sleepEnd: '7',
    schedule: 'flexible', ramadanMode: 'auto',
  });

  // Animated values for floating cards
  const orb1 = useRef(new Animated.Value(0)).current;
  const orb2 = useRef(new Animated.Value(0)).current;
  const orb3 = useRef(new Animated.Value(0)).current;
  const cardEntry = useRef(new Animated.Value(0)).current;

  // Continuous floating animations
  useEffect(() => {
    const float = (anim, duration, delay = 0) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration, delay, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
          Animated.timing(anim, { toValue: 0, duration, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        ])
      );
    };
    float(orb1, 4000).start();
    float(orb2, 5500, 500).start();
    float(orb3, 6500, 1000).start();
  }, []);

  // Entry animation when step changes
  useEffect(() => {
    cardEntry.setValue(0);
    Animated.timing(cardEntry, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start();
  }, [step]);

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));
  const update = (k, v) => setProfile((p) => ({ ...p, [k]: v }));

  const finish = async () => {
    await saveProfile(profile);
    onComplete?.();
  };

  const current = STEPS[step];

  const orb1Y = orb1.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
  const orb2Y = orb2.interpolate({ inputRange: [0, 1], outputRange: [0, 15] });
  const orb3Y = orb3.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });

  const cardTranslate = cardEntry.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });
  const cardOpacity = cardEntry;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {/* Gradient background orbs — pure View, web-safe */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.orb,
          {
            backgroundColor: c.primary,
            opacity: 0.18,
            width: 360, height: 360,
            top: -80, right: -100,
            transform: [{ translateY: orb1Y }],
          },
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.orb,
          {
            backgroundColor: c.sage,
            opacity: 0.22,
            width: 280, height: 280,
            top: 150, left: -100,
            transform: [{ translateY: orb2Y }],
          },
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.orb,
          {
            backgroundColor: c.lavender,
            opacity: 0.18,
            width: 240, height: 240,
            bottom: 100, right: -50,
            transform: [{ translateY: orb3Y }],
          },
        ]}
      />

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          {/* Progress dots */}
          <View style={styles.progressRow}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={{
                  width: i === step ? 24 : 6,
                  height: 6,
                  backgroundColor: i <= step ? c.primary : 'rgba(0,0,0,0.1)',
                  borderRadius: 999,
                  marginHorizontal: 3,
                }}
              />
            ))}
          </View>

          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              style={{
                opacity: cardOpacity,
                transform: [{ translateY: cardTranslate }],
              }}
            >
              {current === 'welcome' && (
                <View style={styles.stepBlock}>
                  {/* Hero floating glass cards stack */}
                  <View style={styles.heroStack}>
                    <FloatingCard
                      tint={c.primary}
                      offset={{ top: 0, left: 30 }}
                      rotate="-8deg"
                      delay={200}
                    >
                      <Text style={{ fontSize: 36 }}>☀️</Text>
                      <Text style={{ color: c.text, fontWeight: '700', marginTop: 4 }}>6:14 PM</Text>
                      <Text style={{ color: c.textSecondary, fontSize: 10 }}>BEST TIME</Text>
                      <View style={{ flexDirection: 'row', marginTop: 6, alignItems: 'center' }}>
                        <View style={{ width: 6, height: 6, borderRadius: 99, backgroundColor: c.success, marginRight: 4 }} />
                        <Text style={{ color: c.success, fontSize: 11, fontWeight: '600' }}>92 score</Text>
                      </View>
                    </FloatingCard>

                    <FloatingCard
                      tint={c.sage}
                      offset={{ top: 80, right: 20 }}
                      rotate="6deg"
                      delay={400}
                    >
                      <Text style={{ fontSize: 36 }}>👟</Text>
                      <Text style={{ color: c.text, fontWeight: '700', marginTop: 4 }}>7,234</Text>
                      <Text style={{ color: c.textSecondary, fontSize: 10 }}>STEPS</Text>
                      <View style={{ marginTop: 6, height: 3, width: 50, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 99 }}>
                        <View style={{ width: '72%', height: '100%', backgroundColor: c.sage, borderRadius: 99 }} />
                      </View>
                    </FloatingCard>

                    <FloatingCard
                      tint={c.accent}
                      offset={{ top: 200, left: 10 }}
                      rotate="-4deg"
                      delay={600}
                    >
                      <Text style={{ fontSize: 36 }}>💧</Text>
                      <Text style={{ color: c.text, fontWeight: '700', marginTop: 4 }}>5 / 8</Text>
                      <Text style={{ color: c.textSecondary, fontSize: 10 }}>HYDRATION</Text>
                    </FloatingCard>

                    <FloatingCard
                      tint={c.lavender}
                      offset={{ top: 250, right: 30 }}
                      rotate="9deg"
                      delay={800}
                    >
                      <Text style={{ fontSize: 32 }}>🌙</Text>
                      <Text style={{ color: c.text, fontWeight: '700', marginTop: 4 }}>7.5h</Text>
                      <Text style={{ color: c.textSecondary, fontSize: 10 }}>SLEEP</Text>
                    </FloatingCard>
                  </View>

                  <View style={{ marginTop: 40 }}>
                    <Text style={[styles.kicker, { color: c.primary }]}>WELCOME TO AURA</Text>
                    <Text style={[styles.title, { color: c.text }]}>
                      Wellness that{'\n'}feels like calm.
                    </Text>
                    <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                      Aura learns your rhythm, reads the weather, and gently suggests when to move — backed by 2025 research from The Lancet and the WHO.
                    </Text>
                  </View>
                </View>
              )}

              {current === 'basics' && (
                <View style={styles.stepBlock}>
                  <Text style={[styles.kicker, { color: c.primary }]}>STEP 1 OF 5</Text>
                  <Text style={[styles.title, { color: c.text }]}>The basics</Text>
                  <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                    Used only for personalized recommendations. Nothing leaves your device.
                  </Text>

                  <Field label="What should we call you?" value={profile.name} onChangeText={(v) => update('name', v)} placeholder="Your name" />

                  <View style={styles.row}>
                    <Field label="Age" value={profile.age} onChangeText={(v) => update('age', v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" placeholder="25" style={{ flex: 1 }} />
                    <View style={{ width: 12 }} />
                    <Field label="Height (cm)" value={profile.height} onChangeText={(v) => update('height', v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" placeholder="170" style={{ flex: 1 }} />
                  </View>

                  <Field label="Weight (kg)" value={profile.weight} onChangeText={(v) => update('weight', v.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" placeholder="65" />

                  <Label>Gender</Label>
                  <PillRow
                    options={[
                      { label: 'Female', value: 'female' },
                      { label: 'Male', value: 'male' },
                      { label: 'Prefer not to say', value: 'other' },
                    ]}
                    value={profile.gender}
                    onChange={(v) => update('gender', v)}
                  />
                </View>
              )}

              {current === 'fitness' && (
                <View style={styles.stepBlock}>
                  <Text style={[styles.kicker, { color: c.primary }]}>STEP 2 OF 5</Text>
                  <Text style={[styles.title, { color: c.text }]}>How active are you?</Text>
                  <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                    The Lancet's 2025 meta-analysis found 7,000 steps/day is the new evidence-based benchmark. We'll set your goal around that.
                  </Text>
                  <PillColumn
                    options={[
                      { label: 'Mostly sedentary', desc: '5,000 step daily target', value: 'sedentary' },
                      { label: 'Lightly active', desc: '7,000 step target · Lancet recommendation', value: 'light' },
                      { label: 'Moderately active', desc: '8,500 step target', value: 'moderate' },
                      { label: 'Very active', desc: '10,000 step target', value: 'active' },
                      { label: 'Athletic', desc: '12,000 step target', value: 'athlete' },
                    ]}
                    value={profile.fitness}
                    onChange={(v) => update('fitness', v)}
                  />
                </View>
              )}

              {current === 'goal' && (
                <View style={styles.stepBlock}>
                  <Text style={[styles.kicker, { color: c.primary }]}>STEP 3 OF 5</Text>
                  <Text style={[styles.title, { color: c.text }]}>What matters most?</Text>
                  <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                    Your focus shapes the daily plan.
                  </Text>
                  <PillColumn
                    options={[
                      { label: 'General health', desc: 'Stay well, feel good', value: 'general' },
                      { label: 'Weight loss', desc: 'Sustainable progress', value: 'weight_loss' },
                      { label: 'Build stamina', desc: 'More endurance, more energy', value: 'stamina' },
                      { label: 'Maintain', desc: 'Keep current fitness', value: 'maintenance' },
                    ]}
                    value={profile.goal}
                    onChange={(v) => update('goal', v)}
                  />
                </View>
              )}

              {current === 'schedule' && (
                <View style={styles.stepBlock}>
                  <Text style={[styles.kicker, { color: c.primary }]}>STEP 4 OF 5</Text>
                  <Text style={[styles.title, { color: c.text }]}>Your rhythm</Text>
                  <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                    Helps us pick times that fit your day.
                  </Text>

                  <Label>Schedule type</Label>
                  <PillRow
                    options={[
                      { label: 'Flexible', value: 'flexible' },
                      { label: 'Work', value: 'work' },
                      { label: 'School', value: 'school' },
                    ]}
                    value={profile.schedule}
                    onChange={(v) => update('schedule', v)}
                  />

                  <Label>Sleep window (24h)</Label>
                  <View style={styles.row}>
                    <Field label="From" value={profile.sleepStart} onChangeText={(v) => update('sleepStart', v.replace(/[^0-9]/g, '').slice(0, 2))} keyboardType="number-pad" placeholder="23" style={{ flex: 1 }} />
                    <View style={{ width: 12 }} />
                    <Field label="To" value={profile.sleepEnd} onChangeText={(v) => update('sleepEnd', v.replace(/[^0-9]/g, '').slice(0, 2))} keyboardType="number-pad" placeholder="7" style={{ flex: 1 }} />
                  </View>

                  <Label>Ramadan-aware planning</Label>
                  <PillRow
                    options={[
                      { label: 'Auto', value: 'auto' },
                      { label: 'On', value: 'on' },
                      { label: 'Off', value: 'off' },
                    ]}
                    value={profile.ramadanMode}
                    onChange={(v) => update('ramadanMode', v)}
                  />
                </View>
              )}

              {current === 'location' && (
                <View style={styles.stepBlock}>
                  <Text style={[styles.kicker, { color: c.primary }]}>STEP 5 OF 5</Text>
                  <Text style={[styles.title, { color: c.text }]}>Local conditions</Text>
                  <Text style={[styles.subtitle, { color: c.textSecondary }]}>
                    We use weather data from Open-Meteo (free, no tracking) and UV/air quality readings to find safe windows for you.
                  </Text>

                  <Pressable
                    onPress={async () => {
                      const result = await requestLocation();
                      if (!result.error) {
                        update('locationGranted', true);
                        next();
                      } else next();
                    }}
                    style={({ pressed }) => [
                      styles.glassCard,
                      {
                        backgroundColor: c.primaryDim,
                        borderRadius: radius.xl,
                        opacity: pressed ? 0.85 : 1,
                        marginTop: 24,
                      },
                    ]}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <View style={{ width: 52, height: 52, borderRadius: 999, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 26 }}>📍</Text>
                      </View>
                      <View style={{ marginLeft: 14, flex: 1 }}>
                        <Text style={{ color: c.text, fontWeight: '700', fontSize: 16 }}>Allow location</Text>
                        <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2, lineHeight: 17 }}>
                          One-time permission · stored only on your device
                        </Text>
                      </View>
                      <Text style={{ color: c.primary, fontSize: 22 }}>→</Text>
                    </View>
                  </Pressable>

                  <View style={{ marginTop: 16, padding: 14, backgroundColor: c.sageDim, borderRadius: radius.md }}>
                    <Text style={{ color: c.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1 }}>
                      DATA SOURCES
                    </Text>
                    <Text style={{ color: c.text, fontSize: 12, marginTop: 6, lineHeight: 18 }}>
                      • Weather: <Text style={{ fontWeight: '600' }}>Open-Meteo</Text> (free, no API key, no tracking){'\n'}
                      • Air quality: <Text style={{ fontWeight: '600' }}>Open-Meteo Air Quality API</Text>{'\n'}
                      • Health benchmarks: <Text style={{ fontWeight: '600' }}>WHO 2020</Text> & <Text style={{ fontWeight: '600' }}>Lancet 2025</Text>
                    </Text>
                  </View>

                  <Pressable onPress={next} style={{ alignSelf: 'center', marginTop: 24 }}>
                    <Text style={{ color: c.textTertiary, fontSize: 13, fontWeight: '500' }}>Skip for now</Text>
                  </Pressable>
                </View>
              )}

              {current === 'done' && (
                <View style={[styles.stepBlock, { alignItems: 'center', paddingTop: 40 }]}>
                  {/* Stack of success cards */}
                  <View style={{ height: 200, width: '100%', position: 'relative', marginBottom: 24 }}>
                    <FloatingCard tint={c.primary} offset={{ top: 0, left: '50%', marginLeft: -55 }} rotate="0deg" delay={100} large>
                      <Text style={{ fontSize: 44 }}>✨</Text>
                    </FloatingCard>
                    <FloatingCard tint={c.sage} offset={{ top: 30, left: 30 }} rotate="-10deg" delay={300}>
                      <Text style={{ fontSize: 24 }}>🌱</Text>
                    </FloatingCard>
                    <FloatingCard tint={c.accent} offset={{ top: 30, right: 30 }} rotate="10deg" delay={500}>
                      <Text style={{ fontSize: 24 }}>☀️</Text>
                    </FloatingCard>
                  </View>

                  <Text style={[styles.title, { color: c.text, textAlign: 'center', marginTop: 0 }]}>
                    You're all set,{'\n'}{profile.name || 'friend'}!
                  </Text>
                  <Text style={[styles.subtitle, { color: c.textSecondary, textAlign: 'center' }]}>
                    Aura is quietly building today's plan. Tap "Log steps" on the home screen to start tracking.
                  </Text>
                </View>
              )}
            </Animated.View>
          </ScrollView>

          <View style={styles.footer}>
            {step > 0 && step < STEPS.length - 1 && (
              <Pressable onPress={back} style={styles.backBtn}>
                <Text style={{ color: c.textSecondary, fontWeight: '500' }}>‹ Back</Text>
              </Pressable>
            )}
            <View style={{ flex: 1 }} />
            <Pressable
              onPress={current === 'done' ? finish : next}
              style={({ pressed }) => [
                styles.nextBtn,
                {
                  backgroundColor: c.primary,
                  opacity: pressed ? 0.85 : 1,
                  shadowColor: c.primary,
                  shadowOpacity: 0.4,
                  shadowRadius: 16,
                  shadowOffset: { width: 0, height: 6 },
                  elevation: 8,
                },
              ]}
            >
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>
                {current === 'done' ? 'Enter Aura' : current === 'welcome' ? 'Get started' : 'Continue'}
              </Text>
              <Text style={{ color: '#fff', marginLeft: 8, fontSize: 16 }}>→</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// Floating glass card with depth shadow + entry animation
function FloatingCard({ children, tint, offset = {}, rotate = '0deg', delay = 0, large }) {
  const { c, radius, mode } = useTheme();
  const anim = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 800,
      delay,
      useNativeDriver: true,
      easing: Easing.out(Easing.back(1.2)),
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 3000 + delay, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(float, { toValue: 0, duration: 3000 + delay, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ])
    ).start();
  }, []);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  const opacity = anim;
  const floatY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          ...offset,
          backgroundColor: '#fff',
          borderRadius: radius.lg,
          padding: large ? 18 : 14,
          opacity,
          minWidth: large ? 110 : 100,
          transform: [
            { scale },
            { rotate },
            { translateY: floatY },
          ],
          // Layered shadow for depth
          shadowColor: '#1F2937',
          shadowOpacity: mode === 'dark' ? 0.5 : 0.15,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 12 },
          elevation: 12,
          borderWidth: 1,
          borderColor: tint + '40',
        },
      ]}
    >
      <View style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, height: '40%',
        backgroundColor: tint + '20',
        borderTopLeftRadius: radius.lg,
        borderTopRightRadius: radius.lg,
      }} />
      <View style={{ position: 'relative' }}>{children}</View>
    </Animated.View>
  );
}

function Field({ label, style, ...props }) {
  const { c, radius } = useTheme();
  return (
    <View style={[{ marginTop: 18 }, style]}>
      {label && <Label>{label}</Label>}
      <TextInput
        placeholderTextColor={c.textTertiary}
        style={{
          backgroundColor: c.surface,
          borderRadius: radius.md,
          padding: 14,
          fontSize: 16,
          color: c.text,
          shadowColor: '#1F2937',
          shadowOpacity: 0.04,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
        }}
        {...props}
      />
    </View>
  );
}

function Label({ children }) {
  const { c } = useTheme();
  return (
    <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '600', marginTop: 18, marginBottom: 8 }}>
      {children}
    </Text>
  );
}

function PillRow({ options, value, onChange }) {
  const { c, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => {
        const sel = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={{
              backgroundColor: sel ? c.primary : '#fff',
              borderRadius: radius.full,
              paddingHorizontal: 16,
              paddingVertical: 10,
              shadowColor: sel ? c.primary : '#1F2937',
              shadowOpacity: sel ? 0.25 : 0.05,
              shadowRadius: sel ? 12 : 4,
              shadowOffset: { width: 0, height: sel ? 4 : 2 },
            }}
          >
            <Text style={{ color: sel ? '#fff' : c.text, fontSize: 14, fontWeight: '600' }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function PillColumn({ options, value, onChange }) {
  const { c, radius } = useTheme();
  return (
    <View style={{ marginTop: 16, gap: 10 }}>
      {options.map((o) => {
        const sel = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={{
              backgroundColor: sel ? c.primaryDim : '#fff',
              borderRadius: radius.lg,
              padding: 16,
              flexDirection: 'row',
              alignItems: 'center',
              shadowColor: '#1F2937',
              shadowOpacity: sel ? 0.08 : 0.04,
              shadowRadius: sel ? 12 : 6,
              shadowOffset: { width: 0, height: sel ? 4 : 2 },
              borderWidth: sel ? 2 : 0,
              borderColor: c.primary,
            }}
          >
            <View style={{
              width: 22, height: 22, borderRadius: 999,
              borderWidth: 2,
              borderColor: sel ? c.primary : 'rgba(0,0,0,0.15)',
              backgroundColor: sel ? c.primary : 'transparent',
              alignItems: 'center', justifyContent: 'center',
            }}>
              {sel && <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>✓</Text>}
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={{ color: c.text, fontWeight: '600', fontSize: 15 }}>{o.label}</Text>
              {o.desc && (
                <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>{o.desc}</Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 16,
  },
  scroll: { padding: 24, paddingBottom: 40 },
  stepBlock: { paddingTop: 12 },
  heroStack: {
    height: 320,
    position: 'relative',
    marginBottom: 8,
  },
  kicker: { fontSize: 11, letterSpacing: 2.5, fontWeight: '700', marginBottom: 16 },
  title: { fontSize: 34, fontWeight: '700', lineHeight: 42, letterSpacing: -1 },
  subtitle: { fontSize: 15, lineHeight: 23, marginTop: 14 },
  row: { flexDirection: 'row' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backBtn: { padding: 8 },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 26,
    paddingVertical: 16,
    borderRadius: 999,
  },
  glassCard: {
    padding: 18,
    shadowColor: '#1F2937',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
});
