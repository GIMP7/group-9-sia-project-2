import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Feather, Ionicons } from '@expo/vector-icons';

import FadeIn from '../components/FadeIn';
import PressableScale from '../components/PressableScale';
import { showAlert } from '../components/Dialog';
import { useGoogleSignIn } from '../auth/googleAuth';
import { CATEGORIES } from '../data/categories';
import { continueAsGuest, signInWithGoogle } from '../storage/settingsStore';
import { APP_NAME, APP_TAGLINE, fontSize, palettes, radius, spacing, useStyles } from '../theme';

// Bright format colors that read well on the dark gradient.
const CHIP_COLORS = palettes.dark.category;

// Shown until the student signs in (App.js decides). "Get Started" signs in
// with Google; the profile name, email and photo then come from that account.
export default function WelcomeScreen() {
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const google = useGoogleSignIn(signInWithGoogle);

  const lmsSignIn = () =>
    showAlert(
      'Canvas LMS sign-in',
      "Signing in through Canvas isn't connected yet. Most schools give students a Google account, so you can sign in with your school Google account instead.",
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Use Google', onPress: google.signIn },
      ]
    );

  return (
    <LinearGradient colors={['#211D63', '#3A2EA0', '#1B1650', '#0B0926']} locations={[0, 0.4, 0.75, 1]} style={styles.fill}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xl * 2, paddingBottom: insets.bottom + spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <FadeIn style={styles.brand}>
          <LinearGradient colors={['#8B93FF', '#5B4BE0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logo}>
            <Feather name="shield" size={40} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.title} accessibilityRole="header">
            {APP_NAME}
          </Text>
          <Text style={styles.tagline}>{APP_TAGLINE}</Text>
        </FadeIn>

        <FadeIn delay={120} style={styles.glass}>
          <View style={styles.glassHeader}>
            <Text style={styles.eyebrow}>Unified LMS Storage</Text>
            <View style={styles.syncPill}>
              <Text style={styles.syncText}>Cloud Synced</Text>
            </View>
          </View>
          <Text style={styles.blurb}>
            Store, organize, and preview all your course decks, lecture notes, diagrams, and recordings in one secure place.
          </Text>
          <View style={styles.chips}>
            {CATEGORIES.map((category) => (
              <View key={category.key} style={styles.chip}>
                <Feather name={category.icon} size={17} color={CHIP_COLORS[category.key].fg} />
                <Text style={styles.chipText} numberOfLines={1}>
                  {category.label}
                </Text>
              </View>
            ))}
          </View>
        </FadeIn>

        <View style={styles.spacer} />

        <FadeIn delay={220} style={styles.actions}>
          <PressableScale
            onPress={google.signIn}
            disabled={google.busy}
            accessibilityRole="button"
            accessibilityLabel="Get Started, sign in with Google"
            style={[styles.primary, google.busy && styles.dim]}
          >
            {google.busy ? (
              <ActivityIndicator color="#1E1B4B" />
            ) : (
              <>
                <Ionicons name="logo-google" size={17} color="#1E1B4B" />
                <Text style={styles.primaryText}>Get Started</Text>
                <Feather name="arrow-right" size={18} color="#1E1B4B" />
              </>
            )}
          </PressableScale>

          <PressableScale onPress={lmsSignIn} accessibilityRole="button" style={styles.secondary}>
            <Ionicons name="school-outline" size={18} color="#C7D2FE" />
            <Text style={styles.secondaryText}>Sign in with University LMS</Text>
          </PressableScale>

          {!!google.error && <Text style={styles.error}>{google.error}</Text>}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Get Started signs you in with Google ·</Text>
            <Pressable onPress={continueAsGuest} hitSlop={8} accessibilityRole="button">
              <Text style={styles.guest}>Continue as guest</Text>
            </Pressable>
          </View>
        </FadeIn>
      </ScrollView>
    </LinearGradient>
  );
}

const makeStyles = () => ({
  fill: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: spacing.lg, gap: spacing.xl },
  brand: { alignItems: 'center' },
  logo: {
    width: 92,
    height: 92,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: '#4F46E5',
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  title: { color: '#FFFFFF', fontSize: 40, fontWeight: '800', letterSpacing: -1, marginTop: spacing.lg },
  tagline: { color: 'rgba(224,231,255,0.85)', fontSize: fontSize.large, marginTop: spacing.xs },

  glass: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.md + 2,
    gap: spacing.sm + 6,
    marginTop: spacing.lg,
  },
  glassHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  eyebrow: { color: 'rgba(224,231,255,0.85)', fontSize: fontSize.small, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  syncPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(16,185,129,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.45)',
  },
  syncText: { color: '#6EE7B7', fontSize: fontSize.caption, fontWeight: '700' },
  blurb: { color: 'rgba(241,245,249,0.85)', fontSize: fontSize.body, lineHeight: 21 },
  chips: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  chipText: { color: '#FFFFFF', fontSize: fontSize.caption, fontWeight: '700' },

  spacer: { flex: 1, minHeight: spacing.md },
  actions: { gap: spacing.sm + 4 },
  primary: {
    height: 54,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm + 2,
  },
  dim: { opacity: 0.8 },
  primaryText: { color: '#1E1B4B', fontSize: fontSize.large, fontWeight: '800' },
  secondary: {
    height: 50,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm + 2,
  },
  secondaryText: { color: '#E0E7FF', fontSize: fontSize.body + 1, fontWeight: '700' },
  error: { color: '#FCA5A5', fontSize: fontSize.small + 1, textAlign: 'center', lineHeight: 18 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  footerText: { color: 'rgba(224,231,255,0.6)', fontSize: fontSize.small },
  guest: { color: '#C7D2FE', fontSize: fontSize.small, fontWeight: '700', textDecorationLine: 'underline' },
});
