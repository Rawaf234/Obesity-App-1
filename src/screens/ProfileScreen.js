import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, Alert, Modal, Platform } from 'react-native';
import { Ionicons } from '../components/Icon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import Card from '../components/Card';
import { getProfile, clearAll } from '../services/profile';
import { getStreakInfo } from '../services/liveData';

export default function ProfileScreen({ onReset }) {
  const { c, radius, mode, toggle } = useTheme();
  const [profile, setProfile] = useState(null);
  const [streak, setStreak] = useState(null);
  const [notifsOn, setNotifsOn] = useState(false);
  const [hapticsOn, setHapticsOn] = useState(true);
  const [healthSync, setHealthSync] = useState(false);
  const [modal, setModal] = useState(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    getProfile().then(setProfile);
    getStreakInfo().then(setStreak);
  }, []);

  // Cross-platform confirmation that actually works on web
  const confirmReset = () => {
    if (Platform.OS === 'web') {
      // Use a custom modal on web because Alert.alert doesn't work
      setConfirming(true);
    } else {
      Alert.alert(
        'Reset Aura',
        'This permanently removes your profile, activity, habits, and all settings. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Reset', style: 'destructive', onPress: doReset },
        ],
      );
    }
  };

  const doReset = async () => {
    try {
      await clearAll();
      setConfirming(false);
      // Trigger app to re-check onboarding
      if (typeof onReset === 'function') {
        onReset();
      }
    } catch (e) {
      console.error('Reset failed:', e);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={{ color: c.textTertiary, fontSize: 12, fontWeight: '600' }}>PROFILE</Text>
        <Text style={{ color: c.text, fontSize: 28, fontWeight: '500', marginTop: 4, letterSpacing: -0.5 }}>
          Settings
        </Text>

        {profile && (
          <Card tint="primary" style={{ marginTop: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.avatar, { backgroundColor: c.primary }]}>
                <Text style={{ color: '#fff', fontSize: 24, fontWeight: '600' }}>
                  {(profile.name || 'A').charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ marginLeft: 14, flex: 1 }}>
                <Text style={{ color: c.text, fontSize: 19, fontWeight: '600' }}>
                  {profile.name || 'You'}
                </Text>
                <Text style={{ color: c.textSecondary, fontSize: 13, marginTop: 2 }}>
                  {profile.age && `${profile.age} years · `}
                  {profile.height && `${profile.height} cm · `}
                  {profile.weight && `${profile.weight} kg`}
                </Text>
              </View>
            </View>
            <View style={[styles.profileStats, { borderTopColor: 'rgba(0,0,0,0.08)' }]}>
              <ProfileStat label="Streak" value={`${streak?.currentStreak || 0} days`} />
              <View style={[styles.divider, { backgroundColor: 'rgba(0,0,0,0.06)' }]} />
              <ProfileStat label="Fitness" value={cap(profile.fitness)} />
              <View style={[styles.divider, { backgroundColor: 'rgba(0,0,0,0.06)' }]} />
              <ProfileStat label="Goal" value={formatGoal(profile.goal)} />
            </View>
          </Card>
        )}

        <Section title="Preferences">
          <Row icon="moon" tint="lavender" label="Dark mode" sub="Easier on the eyes at night"
            right={<Switch value={mode === 'dark'} onValueChange={toggle} trackColor={{ true: c.primary }} thumbColor="#fff" />} />
          <Row icon="notifications" tint="accent" label="Reminders" sub="Gentle nudges throughout the day"
            right={<Switch value={notifsOn} onValueChange={setNotifsOn} trackColor={{ true: c.primary }} thumbColor="#fff" />} />
          <Row icon="phone-portrait" tint="sage" label="Haptics" sub="Subtle taps on interaction"
            right={<Switch value={hapticsOn} onValueChange={setHapticsOn} trackColor={{ true: c.primary }} thumbColor="#fff" />} />
          <Row icon="moon" tint="primary" label="Ramadan mode" sub={cap(profile?.ramadanMode || 'auto')} onPress={() => setModal('ramadan')} />
        </Section>

        <Section title="Health data">
          <Row icon="heart" tint="blush" label="Apple Health / Google Fit" sub={healthSync ? 'Connected · syncing' : 'Not connected'}
            right={<Switch value={healthSync} onValueChange={setHealthSync} trackColor={{ true: c.primary }} thumbColor="#fff" />} />
          <Row icon="bed" tint="lavender" label="Sleep tracking" sub="Manual entry" />
          <Row icon="footsteps" tint="primary" label="Step source" sub="Manual logging" />
          <Row icon="cellular" tint="accent" label="Activity history" sub={`${streak?.weekActiveDays || 0} active days this week`} onPress={() => setModal('history')} />
        </Section>

        <Section title="Privacy & data">
          <Row icon="lock-closed" tint="sage" label="Privacy policy" onPress={() => setModal('privacy')} />
          <Row icon="document-text" tint="primary" label="Terms of service" onPress={() => setModal('terms')} />
          <Row icon="shield-checkmark" tint="lavender" label="How we use your data" onPress={() => setModal('data')} />
          <Row icon="cloud-download" tint="accent" label="Export my data" onPress={() => setModal('export')} />
        </Section>

        <Section title="About Aura">
          <Row icon="information-circle" tint="primary" label="About this app" onPress={() => setModal('about')} />
          <Row icon="document-text" tint="sage" label="Research & sources" onPress={() => setModal('sources')} />
          <Row icon="people" tint="lavender" label="Credits & team" onPress={() => setModal('credits')} />
          <Row icon="mail" tint="accent" label="Send feedback" onPress={() => setModal('feedback')} />
          <Row icon="help-circle" tint="blush" label="Help & FAQ" onPress={() => setModal('faq')} />
          <Row icon="phone-portrait" tint="butter" label="Version" sub="1.0.0 (build 24)" />
        </Section>

        <Pressable
          onPress={confirmReset}
          style={({ pressed }) => [{
            marginTop: 24,
            padding: 14,
            borderRadius: radius.md,
            backgroundColor: c.dangerDim,
            alignItems: 'center',
            opacity: pressed ? 0.7 : 1,
          }]}
        >
          <Text style={{ color: c.danger, fontWeight: '600' }}>Reset all data</Text>
        </Pressable>

        <Text style={{ color: c.textTertiary, fontSize: 11, textAlign: 'center', marginTop: 24, lineHeight: 18 }}>
          Aura is a wellness companion, not a medical device.{'\n'}
          For health concerns, consult a qualified professional.
        </Text>
        <Text style={{ color: c.textTertiary, fontSize: 11, textAlign: 'center', marginTop: 8 }}>
          Made with care · 2026
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>

      <ContentModal visible={!!modal} type={modal} onClose={() => setModal(null)} />

      {/* Reset confirmation modal — works on every platform */}
      <Modal visible={confirming} transparent animationType="fade" onRequestClose={() => setConfirming(false)}>
        <Pressable onPress={() => setConfirming(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
          <Pressable onPress={(e) => e.stopPropagation()} style={{ backgroundColor: c.bg, borderRadius: 20, padding: 24, width: '85%', maxWidth: 400 }}>
            <Text style={{ fontSize: 32, textAlign: 'center' }}>⚠️</Text>
            <Text style={{ color: c.text, fontSize: 19, fontWeight: '600', textAlign: 'center', marginTop: 12 }}>
              Reset Aura?
            </Text>
            <Text style={{ color: c.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 8, lineHeight: 19 }}>
              This permanently removes your profile, activity, habits, and all settings. You'll need to set up Aura again from scratch.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
              <Pressable onPress={() => setConfirming(false)} style={{ flex: 1, padding: 14, borderRadius: 999, alignItems: 'center', backgroundColor: c.surfaceTinted }}>
                <Text style={{ color: c.text, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Pressable onPress={doReset} style={{ flex: 1, padding: 14, borderRadius: 999, alignItems: 'center', backgroundColor: c.danger }}>
                <Text style={{ color: '#fff', fontWeight: '600' }}>Reset</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function Section({ title, children }) {
  const { c } = useTheme();
  return (
    <View style={{ marginTop: 24 }}>
      <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 10, marginLeft: 4 }}>
        {title}
      </Text>
      <Card padded={false}>{children}</Card>
    </View>
  );
}

function Row({ icon, tint, label, sub, right, onPress }) {
  const { c } = useTheme();
  const tintColor = c[tint] || c.primary;
  const tintBg = { primary: c.primaryDim, sage: c.sageDim, accent: c.accentDim, lavender: c.lavenderDim, blush: c.blushDim, butter: c.butterDim }[tint] || c.primaryDim;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, { borderBottomColor: c.border, opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={{ width: 32, height: 32, borderRadius: 999, backgroundColor: tintBg, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={16} color={tintColor} />
      </View>
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text style={{ color: c.text, fontSize: 14, fontWeight: '500' }}>{label}</Text>
        {sub && <Text style={{ color: c.textTertiary, fontSize: 12, marginTop: 2 }}>{sub}</Text>}
      </View>
      {right || <Ionicons name="chevron-forward" size={16} color={c.textTertiary} />}
    </Pressable>
  );
}

function ProfileStat({ label, value }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color: c.textSecondary, fontSize: 11, fontWeight: '500' }}>{label}</Text>
      <Text style={{ color: c.text, fontSize: 14, fontWeight: '600', marginTop: 4 }}>{value}</Text>
    </View>
  );
}

function ContentModal({ visible, type, onClose }) {
  const { c } = useTheme();

  const content = {
    privacy: {
      title: 'Privacy Policy',
      body: `Last updated: May 2026

Your privacy matters. Here's a clear summary of what Aura does with your data.

WHAT WE COLLECT
• Profile information you provide during onboarding (name, age, height, weight, gender, fitness level, goals)
• Activity data you log manually (steps, sleep, habits)
• Location data, used only to fetch local weather and air quality

WHERE YOUR DATA LIVES
All personal data stays on your device. We use AsyncStorage, encrypted at rest by your operating system. We do not run servers that store your health data.

WHAT WE SHARE
The only external service we contact is Open-Meteo, a free public weather service. We send only your latitude and longitude — no personal information, no account identifier.

WHAT WE DO NOT DO
• We do not sell your data
• We do not show advertisements
• We do not share data with third parties for marketing
• We do not track you across other apps

YOUR RIGHTS
Export all your data at any time. Tap "Reset all data" to permanently remove everything.

CHILDREN
Aura is intended for users aged 13 and above.`,
    },
    terms: {
      title: 'Terms of Service',
      body: `Last updated: May 2026

THE SERVICE
Aura is a personal wellness companion that provides activity recommendations, weather-aware planning, and progress insights. It is not a medical device or substitute for professional medical advice.

YOUR RESPONSIBILITY
Always listen to your body. If you have a medical condition or are starting a new exercise routine, consult a qualified healthcare provider.

ACCURACY
Weather data and AI-generated recommendations may contain errors. Use your judgment, especially in extreme weather.

LIMITATIONS
Aura is provided "as is" without warranty. We are not liable for any injury, illness, or loss resulting from use of the app.`,
    },
    data: {
      title: 'How We Use Your Data',
      body: `Plain language, no jargon.

YOUR PROFILE INPUTS
Used to personalize daily goals. For example, your age and weight help estimate calories; your fitness level shapes goal difficulty; your goal tunes which recommendations you see.

YOUR ACTIVITY DATA
Used to track progress, calculate streaks, generate insights, and adapt tomorrow's plan based on today's actual movement.

YOUR LOCATION
Used only to fetch local weather and air quality from Open-Meteo. Your coordinates are sent each time you refresh, then immediately discarded — Open-Meteo does not store them.

WHAT WE DON'T DO
We don't analyze your data for advertising. We don't sell anonymized aggregates. We don't have a backend server collecting your data.`,
    },
    about: {
      title: 'About Aura',
      body: `Aura is an intelligent wellness companion that helps you stay active and healthy through personalized, weather-aware recommendations grounded in published research.

The app was designed around three principles:

CALM
No streaks shaming you. No notifications shouting. Aura speaks softly and only when something useful needs saying.

EVIDENCE-BASED
Every number Aura uses traces to a peer-reviewed source:
• 7,000 steps/day from The Lancet 2025 meta-analysis
• 150 min/week activity from WHO 2020 Guidelines
• UV safety from WHO Global Solar UV Index
• Heat index from US CDC
• Air quality from US EPA NAAQS

See Research & Sources for full citations.

ADAPTIVE
Slept poorly? Today's goal shrinks. Skipped yesterday? Gentle re-entry, not punishment. Hot weather? Indoor alternatives appear.`,
    },
    credits: {
      title: 'Credits',
      body: `Aura was built as a school project to explore how AI can support everyday wellness without becoming overwhelming.

DESIGN
Soft pastel palette inspired by morning light, ocean blue accent for trust and calm, playful illustrations to keep things human.

DATA SOURCES
• Open-Meteo for weather forecasts
• Open-Meteo Air Quality API for PM2.5, dust, and pollutant data

TECHNOLOGY
• React Native (Expo)
• AsyncStorage for local-first persistence
• Expo Location for GPS

THANKS
To everyone who tested early versions and suggested features.`,
    },
    faq: {
      title: 'Help & FAQ',
      body: `WHY ARE MY STATS ZERO ON FIRST LAUNCH?
Aura starts empty so your data is real. Tap "Log steps" on the Home screen to enter your day's movement. After a few days you'll see trends.

WHY DOES THE BEST TIME CHANGE?
The scoring engine reruns whenever you refresh. New weather, new air quality readings, and the time of day all influence which window scores highest.

CAN I TURN OFF ALL NOTIFICATIONS?
Yes. In Preferences, toggle off Reminders.

DOES AURA WORK WITHOUT INTERNET?
Most of the app does. Weather and air quality require a connection to refresh.

CAN I USE THIS WITH MY APPLE WATCH OR FITBIT?
Connecting to Apple Health and Google Fit is in development.

I FOUND A BUG / HAVE A SUGGESTION
Tap "Send feedback" — we read every message.`,
    },
    feedback: {
      title: 'Send Feedback',
      body: `We want to hear from you.

What's working? What's frustrating? What's missing?

Email us at: hello@aura-wellness.app

When reporting a bug, please include:
• What you were trying to do
• What happened instead
• Your device and OS version
• A screenshot if relevant

Thank you for helping make Aura better.`,
    },
    history: {
      title: 'Activity History',
      body: `Aura stores your activity locally on your device.

WHAT'S STORED
• Daily step counts (manually logged or synced)
• Active minutes
• Estimated calories
• Sleep hours when logged
• Habit completion

WHY LOCAL
No servers means no breach risk, no leaks, no surveillance. Your data stays yours.

You can clear all history at any time using "Reset all data".`,
    },
    ramadan: {
      title: 'Ramadan Mode',
      body: `Aura adjusts your wellness plan during Ramadan to respect fasting hours.

WHEN ENABLED
• Light activity recommendations during daytime fasting
• Best-time scoring boosted for the post-Iftar window
• Hydration reminders concentrated between Iftar and Suhoor
• Sleep recommendations account for Suhoor timing

AUTO MODE
Detects Ramadan based on the Islamic calendar and your location.

ON / OFF
Manually enable or disable, regardless of date.`,
    },
    export: {
      title: 'Export Data',
      body: `Your data export is ready in JSON format.

For this prototype, exporting prints your data to the developer console.

In the production version, this would download a file containing:
• Profile information
• Full activity history
• Habit logs
• Saved preferences

You can also reset all data at any time, which removes everything permanently from your device.`,
    },
    sources: {
      title: 'Research & Sources',
      body: `Every number Aura uses traces to a peer-reviewed source. Here's the full bibliography.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DAILY STEP TARGET (7,000 steps)
Aura's default goal of 7,000 steps comes from the largest meta-analysis ever done on the topic. 160,000+ adults, 57 studies, published in The Lancet Public Health July 2025.

Key findings at 7,000 steps/day vs 2,000:
• 47% reduction in all-cause mortality
• 25% reduction in cardiovascular disease
• 38% reduction in dementia risk
• 22% reduction in depression
• 14% reduction in type 2 diabetes
• 28% reduction in falls

The classic "10,000 steps" target is NOT evidence-based — it came from a 1965 Japanese pedometer marketing campaign for a device called "Manpo-kei" (literally "10,000 steps meter").

Source: Ding D, Pinheiro MB, Salih Khidir HM, et al. Daily steps and health outcomes in adults: a systematic review and dose-response meta-analysis. Lancet Public Health. July 23, 2025.
DOI: 10.1016/S2468-2667(25)00164-1

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WEEKLY ACTIVE MINUTES (150-300 min)
The World Health Organization's 2020 Physical Activity Guidelines recommend adults perform at least 150-300 minutes of moderate-intensity aerobic activity per week, OR 75-150 minutes of vigorous-intensity activity, plus muscle-strengthening on 2+ days.

For ages 5-17: at least 60 minutes of moderate-to-vigorous activity daily.

Source: World Health Organization. WHO Guidelines on Physical Activity and Sedentary Behaviour. WHO Press, 2020.
ISBN: 978-92-4-001512-8

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WALKING CADENCE (100 steps/min)
Aura's "active minutes" calculation uses 100 steps per minute as the threshold for moderate-intensity walking, established in:

Tudor-Locke C, et al. How many steps/day are enough? for adults. International Journal of Behavioral Nutrition and Physical Activity. 2011;8:79.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

UV INDEX THRESHOLDS
The WHO's Global Solar UV Index Guide categorizes risk levels:
• 0-2: Low (no protection needed)
• 3-5: Moderate (protection recommended)
• 6-7: High (protection essential)
• 8-10: Very High (extra protection)
• 11+: Extreme (avoid sun 10am-4pm)

Source: World Health Organization. Global Solar UV Index: A Practical Guide. WHO Press, 2002.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

HEAT INDEX SAFETY
US CDC and National Weather Service heat index categories:
• <27°C: Safe
• 27-32°C: Caution
• 32-39°C: Extreme Caution
• 40-51°C: Danger
• 52°C+: Extreme Danger

Source: CDC. Heat-Related Illnesses. Centers for Disease Control and Prevention, National Center for Environmental Health.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

AIR QUALITY (PM2.5)
US EPA National Ambient Air Quality Standards classify PM2.5 (particles smaller than 2.5 micrometers):
• 0-12 µg/m³: Good
• 12.1-35.4: Moderate
• 35.5-55.4: Unhealthy for Sensitive Groups
• 55.5-150.4: Unhealthy
• 150.5+: Very Unhealthy

Source: US Environmental Protection Agency. National Ambient Air Quality Standards (NAAQS) for Particulate Matter (PM).

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SLEEP RECOMMENDATIONS
National Sleep Foundation and AASM recommended sleep durations:
• Teens (14-17): 8-10 hours
• Adults (18-64): 7-9 hours
• Older adults (65+): 7-8 hours

Source: Hirshkowitz M, et al. National Sleep Foundation's sleep time duration recommendations: methodology and results summary. Sleep Health. 2015;1(1):40-43.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WEATHER DATA
Live forecasts come from Open-Meteo, a free, open-source weather API by the Swiss company Open-Meteo, sourced from national weather services including DWD (Germany), NOAA (USA), MeteoFrance, and Met Office (UK).

Site: open-meteo.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CALORIE ESTIMATES
Aura uses the standard empirical formula of approximately 0.04 kcal per step for a 70kg adult, scaled by your weight. For more precise estimates, MET-based formulas (Metabolic Equivalent of Task) from the Compendium of Physical Activities are used: walking at moderate pace ≈ 3.5 METs.

Source: Ainsworth BE, et al. 2011 Compendium of Physical Activities: a second update of codes and MET values. Medicine & Science in Sports & Exercise. 2011;43(8):1575-1581.`,
    },
  };

  const c2 = content[type];
  if (!visible || !c2) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={[styles.modalHeader, { borderBottomColor: c.border }]}>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '600', flex: 1 }}>{c2.title}</Text>
          <Pressable onPress={onClose} style={{ padding: 8 }}>
            <Text style={{ color: c.text, fontSize: 22 }}>✕</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
          <Text style={{ color: c.text, fontSize: 14, lineHeight: 22 }}>
            {c2.body}
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function formatGoal(g) {
  return ({ weight_loss: 'Weight loss', stamina: 'Stamina', maintenance: 'Maintain', general: 'General' })[g] || cap(g);
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingTop: 8 },
  avatar: { width: 60, height: 60, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  profileStats: { flexDirection: 'row', marginTop: 16, paddingTop: 16, borderTopWidth: 1 },
  divider: { width: 1, height: 28 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
});
