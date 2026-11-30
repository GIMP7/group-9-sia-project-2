import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import CourseManager from '../components/CourseManager';
import FadeIn from '../components/FadeIn';
import Input from '../components/Input';
import Screen from '../components/Screen';
import ToggleRow from '../components/ToggleRow';
import { clearAll, removeSamples, totalSize, useVault } from '../storage/fileStore';
import {
  initials,
  markActivitySeen,
  setAppearance,
  setToggle,
  signOut,
  shortProgram,
  updateProfile,
  useSettings,
} from '../storage/settingsStore';
import { formatRelative, formatSize, plural } from '../utils/format';
import { validateEmail, validateRequired, validateYear } from '../utils/validation';
import { fontSize, radius, spacing, type, useStyles, useTheme } from '../theme';
import { version } from '../../package.json';
import { showAlert } from '../components/Dialog';

const ACTIVITY_SHOWN = 3;

function SectionCard({ title, right, children }) {
  const styles = useStyles(makeStyles);
  return (
    <Card style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {title}
        </Text>
        {right}
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </Card>
  );
}

function InfoTile({ label, value, style }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.tile, style]}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={styles.tileValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

// Inline editor for the profile tiles.
function ProfileEditor({ profile, onDone }) {
  const styles = useStyles(makeStyles);
  const [form, setForm] = useState({
    name: profile.name,
    program: profile.program,
    year: profile.year ? String(profile.year) : '',
    email: profile.email,
  });
  const [errors, setErrors] = useState({});
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    const checks = {
      name: validateRequired(form.name, 'full name'),
      program: validateRequired(form.program, 'academic program'),
      year: validateYear(form.year),
      email: validateEmail(form.email),
    };
    const nextErrors = Object.fromEntries(Object.entries(checks).map(([k, r]) => [k, r.ok ? '' : r.error]));
    setErrors(nextErrors);
    if (Object.values(checks).some((r) => !r.ok)) return;

    await updateProfile(Object.fromEntries(Object.entries(checks).map(([k, r]) => [k, r.value])));
    onDone();
  };

  return (
    <View style={styles.editor}>
      <Input compact label="Full Name" value={form.name} onChangeText={set('name')} error={errors.name} autoCapitalize="words" />
      <View style={styles.tileRow}>
        <View style={styles.flex2}>
          <Input compact label="Academic Program" value={form.program} onChangeText={set('program')} error={errors.program} />
        </View>
        <View style={styles.flex1}>
          <Input compact label="Year" value={form.year} onChangeText={set('year')} error={errors.year} keyboardType="number-pad" maxLength={1} />
        </View>
      </View>
      <Input
        compact
        label="Student Email"
        value={form.email}
        onChangeText={set('email')}
        error={errors.email}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
      />
      <View style={styles.tileRow}>
        <Button label="Cancel" variant="secondary" size="sm" onPress={onDone} style={styles.flex1} />
        <Button label="Save details" size="sm" onPress={save} style={styles.flex1} />
      </View>
    </View>
  );
}

export default function AccountScreen({ route, navigation }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const settings = useSettings();
  const { entries } = useVault();
  const { profile, toggles, lms, activity, ready, account, appearance, courses } = settings;
  const isGuest = account?.provider === 'guest';
  const programLine = profile.program
    ? [profile.program, profile.year && `Year ${profile.year}`].filter(Boolean).join(' • ')
    : 'Program not set';
  const programTile = profile.program
    ? [shortProgram(profile.program), profile.year && `Yr ${profile.year}`].filter(Boolean).join(' • ')
    : 'Not set';

  const [editing, setEditing] = useState(false);
  const scrollRef = useRef(null);
  const sectionY = useRef({}); // y position of sections the app can jump to

  // Viewing this tab clears the red dot on the bell.
  useFocusEffect(
    useCallback(() => {
      if (ready) markActivitySeen();
    }, [ready])
  );

  // The header bell opens this tab with { focus: 'notifications' } and Upload's
  // "Manage courses" with { focus: 'courses' }: scroll to that section.
  const focus = route.params?.focus;
  useEffect(() => {
    if (!focus) return;
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ y: Math.max(0, (sectionY.current[focus] ?? 0) - spacing.md), animated: true });
      navigation.setParams({ focus: undefined });
    }, 150);
    return () => clearTimeout(timer);
  }, [focus, navigation]);

  const sampleCount = entries.filter((e) => e.kind === 'sample').length;
  const fileCount = entries.length - sampleCount;

  const confirmClear = () => {
    showAlert('Clear vault', 'This deletes every stored file from this device. It cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear all',
        style: 'destructive',
        onPress: () => clearAll().catch((e) => showAlert('Could not clear files', String(e?.message ?? e))),
      },
    ]);
  };

  return (
    <Screen ref={scrollRef} scrollProps={{ automaticallyAdjustKeyboardInsets: true }}>
      {/* profile summary */}
      <FadeIn>
        <Card style={styles.profile}>
          <LinearGradient colors={['#4F46E5', '#6D5BF0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatar}>
            {profile.photo ? (
              <Image source={{ uri: profile.photo }} style={styles.avatarPhoto} accessibilityLabel={`${profile.name} photo`} />
            ) : (
              <Text style={styles.avatarText}>{initials(profile.name)}</Text>
            )}
          </LinearGradient>
          <View style={styles.flex1}>
            <Text style={styles.profileName} numberOfLines={1}>
              {profile.name}
            </Text>
            <Text style={styles.profileEmail} numberOfLines={1}>
              {profile.email || (isGuest ? 'Guest account' : '')}
            </Text>
            <Text style={styles.profileProgram} numberOfLines={1}>
              {programLine}
            </Text>
          </View>
        </Card>
      </FadeIn>

      {/* 1. account set up */}
      <FadeIn delay={50}>
        <SectionCard
          title="1. Account Set Up"
          right={
            <Badge
              size="lg"
              tone={lms.connected ? 'success' : 'neutral'}
              label={lms.connected ? `Connected to ${lms.provider}` : `${lms.provider} not connected`}
            />
          }
        >
          {editing ? (
            <ProfileEditor profile={profile} onDone={() => setEditing(false)} />
          ) : (
            <>
              <View style={styles.tileRow}>
                <InfoTile label="Full Name" value={profile.name} style={styles.flex1} />
                <InfoTile label="Academic Program" value={programTile} style={styles.flex1} />
              </View>
              <InfoTile label="Student Email" value={profile.email || 'Not set'} />
              <Pressable onPress={() => setEditing(true)} hitSlop={8} style={styles.editLink} accessibilityRole="button">
                <Text style={styles.link}>Edit details</Text>
              </Pressable>
            </>
          )}
        </SectionCard>
      </FadeIn>

      {/* 2. app settings */}
      <FadeIn delay={100}>
        <SectionCard title="2. App Settings">
          <ToggleRow label="Dark mode" value={appearance === 'dark'} onValueChange={(v) => setAppearance(v ? 'dark' : 'light')} />
          <ToggleRow label="Auto-sync LMS materials" value={toggles.autoSync} onValueChange={(v) => setToggle('autoSync', v)} />
          <ToggleRow label="Wi-Fi only for Video uploads" value={toggles.wifiOnlyVideo} onValueChange={(v) => setToggle('wifiOnlyVideo', v)} />
          <ToggleRow label="Offline Vault Cache" value={toggles.offlineCache} onValueChange={(v) => setToggle('offlineCache', v)} />
        </SectionCard>
      </FadeIn>

      {/* 3. notifications */}
      <FadeIn delay={150} onLayout={(e) => (sectionY.current.notifications = e.nativeEvent.layout.y)}>
        <SectionCard title="3. Notifications">
          <ToggleRow label="New LMS file alerts" value={toggles.lmsAlerts} onValueChange={(v) => setToggle('lmsAlerts', v)} />
          <ToggleRow label="Upload completion notices" value={toggles.uploadNotices} onValueChange={(v) => setToggle('uploadNotices', v)} />
          <View style={styles.activity}>
            {activity.length === 0 ? (
              <Text style={styles.muted}>No recent LMS activity.</Text>
            ) : (
              activity.slice(0, ACTIVITY_SHOWN).map((item) => (
                <View key={item.id} style={styles.activityRow}>
                  <View style={[styles.dot, { backgroundColor: item.type === 'lms' ? colors.success : colors.primary }]} />
                  <Text style={styles.activityText} numberOfLines={1}>
                    {item.text}
                  </Text>
                  <Text style={styles.activityTime}>{formatRelative(item.at, { short: true })}</Text>
                </View>
              ))
            )}
          </View>
        </SectionCard>
      </FadeIn>

      {/* storage (not in the mockup; keeps the clear/remove actions from v1) */}
      {/* 4. my courses */}
      <FadeIn delay={200} onLayout={(e) => (sectionY.current.courses = e.nativeEvent.layout.y)}>
        <SectionCard title="4. My Courses" right={<Badge label={plural(courses.length, 'course')} />}>
          <CourseManager courses={courses} entries={entries} />
        </SectionCard>
      </FadeIn>

      <FadeIn delay={250}>
        <SectionCard title="Storage & Account">
          <Text style={styles.muted}>
            {plural(fileCount, 'file')} • {formatSize(totalSize(entries)) || '0 B'} on this device
            {sampleCount > 0 ? ` • ${plural(sampleCount, 'sample')}` : ''}
          </Text>
          <View style={styles.tileRow}>
            {sampleCount > 0 && (
              <Button label="Remove samples" variant="secondary" size="sm" onPress={() => removeSamples()} style={styles.flex1} />
            )}
            <Button label="Clear vault" variant="danger" size="sm" onPress={confirmClear} disabled={entries.length === 0} style={styles.flex1} />
          </View>
          <Button
            label={isGuest ? 'Leave guest mode' : 'Sign out'}
            icon="log-out"
            variant="secondary"
            size="sm"
            onPress={() =>
              showAlert('Sign out', 'Your uploaded files stay on this device.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign out', style: 'destructive', onPress: signOut },
              ])
            }
          />
          <Text style={styles.version}>
            {account?.provider === 'google' ? 'Signed in with Google' : 'Guest mode'} • AcadVault v{version}
          </Text>
        </SectionCard>
      </FadeIn>
    </Screen>
  );
}

const makeStyles = (c) => ({
  flex1: { flex: 1, minWidth: 0 },
  flex2: { flex: 2, minWidth: 0 },

  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 60, height: 60, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarPhoto: { width: '100%', height: '100%' },
  avatarText: { color: '#FFFFFF', fontSize: fontSize.title, fontWeight: '800' },
  profileName: { color: c.text, fontSize: fontSize.large + 1, fontWeight: '800' },
  profileEmail: { color: c.textMuted, fontSize: fontSize.body - 1, marginTop: 2 },
  profileProgram: { color: c.primaryText, fontSize: fontSize.body - 1, fontWeight: '600', marginTop: 4 },

  sectionCard: { padding: 0 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm + 4,
    borderBottomWidth: 1,
    borderBottomColor: c.divider,
  },
  sectionTitle: { ...type.section, fontSize: fontSize.body - 1, color: c.text, flexShrink: 1 },
  sectionBody: { padding: spacing.md, paddingTop: spacing.sm + 4, gap: spacing.sm + 2 },

  tileRow: { flexDirection: 'row', gap: spacing.sm + 2 },
  tile: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surfaceMuted,
    gap: 3,
  },
  tileLabel: { color: c.textFaint, fontSize: fontSize.small },
  tileValue: { color: c.text, fontSize: fontSize.body, fontWeight: '800' },
  editLink: { alignSelf: 'flex-end' },
  link: { color: c.primaryText, fontSize: fontSize.small + 1, fontWeight: '700' },
  editor: { gap: spacing.sm + 2 },

  activity: { gap: spacing.sm, marginTop: spacing.xs },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surfaceMuted,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  activityText: { flex: 1, color: c.text, fontSize: fontSize.small + 1, fontWeight: '600' },
  activityTime: { color: c.textFaint, fontSize: fontSize.small },

  muted: { color: c.textMuted, fontSize: fontSize.body - 1 },
  version: { color: c.textFaint, fontSize: fontSize.small, textAlign: 'center', marginTop: spacing.xs },
});
