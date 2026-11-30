import { Image, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import CategoryIcon from '../components/CategoryIcon';
import FadeIn from '../components/FadeIn';
import IconButton from '../components/IconButton';
import Screen from '../components/Screen';
import SectionLabel from '../components/SectionLabel';
import { formatCount, recentUploads, recentlyOpened, useVault } from '../storage/fileStore';
import { firstName, initials, useSettings } from '../storage/settingsStore';
import { entryCategory } from '../utils/entry';
import { openEntry } from '../utils/fileActions';
import { formatRelative, plural } from '../utils/format';
import { fontSize, radius, shadow, spacing, type, useStyles, useTheme } from '../theme';

// ---- hero ------------------------------------------------------------------------

function DashboardHero({ profile, fileCount, formats, onUpload }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const program = profile.program
    ? [profile.program, profile.year && `Year ${profile.year}`].filter(Boolean).join(' • ')
    : 'Add your program in Account';

  return (
    <LinearGradient colors={colors.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <View style={styles.heroTop}>
        <View style={styles.flex}>
          <Text style={styles.eyebrow}>Student Dashboard</Text>
          <Text style={styles.greeting} numberOfLines={1}>
            Hello, {firstName(profile.name)}
          </Text>
          <Text style={styles.program} numberOfLines={1}>
            {program}
          </Text>
        </View>
        <View style={styles.avatar} accessibilityLabel={`${profile.name} avatar`}>
          {profile.photo ? (
            <Image source={{ uri: profile.photo }} style={styles.avatarPhoto} />
          ) : (
            <Text style={styles.avatarText}>{initials(profile.name)}</Text>
          )}
        </View>
      </View>

      <View style={styles.heroDivider} />

      <View style={styles.heroBottom}>
        <Text style={styles.summary}>
          <Text style={styles.summaryStrong}>{plural(fileCount, 'File')}</Text> stored across{' '}
          {plural(formats, 'format')}
        </Text>
        <Button label="Upload" icon="plus" variant="light" size="sm" onPress={onUpload} />
      </View>
    </LinearGradient>
  );
}

// ---- recent uploaded (2-column cards) ------------------------------------------------

function UploadCard({ entry, onPress }) {
  const styles = useStyles(makeStyles);
  const category = entryCategory(entry);
  return (
    <Card style={styles.uploadCard} onPress={onPress} accessibilityLabel={`Open ${entry.name}`}>
      <View style={styles.uploadTop}>
        <CategoryIcon category={category} size={40} />
        <Badge label={category.label} category={category} />
      </View>
      <Text style={styles.uploadName} numberOfLines={2}>
        {entry.name}
      </Text>
      <View style={styles.uploadFooter}>
        <Text style={styles.course} numberOfLines={1}>
          {entry.course}
        </Text>
        <Text style={styles.meta}>{formatRelative(entry.addedAt)}</Text>
      </View>
    </Card>
  );
}

// ---- recent open files (vertical list) ------------------------------------------------

function OpenFileRow({ entry }) {
  const styles = useStyles(makeStyles);
  const category = entryCategory(entry);
  const open = () => openEntry(entry);
  return (
    <Card style={styles.openRow} onPress={open} accessibilityLabel={`Open ${entry.name}`}>
      <CategoryIcon category={category} size={40} />
      <View style={styles.flex}>
        <Text style={styles.openName} numberOfLines={1}>
          {entry.name}
        </Text>
        <View style={styles.openMeta}>
          <Badge label={category.label} category={category} size="sm" />
          <Text style={styles.meta}>Opened {formatRelative(entry.lastOpenedAt).toLowerCase()}</Text>
        </View>
      </View>
      <IconButton name="eye" variant="plain" size={36} label={`Preview ${entry.name}`} onPress={open} />
    </Card>
  );
}

// ---- screen ----------------------------------------------------------------------------

export default function HomeScreen({ navigation }) {
  const styles = useStyles(makeStyles);
  const { entries } = useVault();
  const { profile } = useSettings();

  const uploads = recentUploads(entries, 2);
  const opened = recentlyOpened(entries, 5);

  return (
    <Screen>
      <FadeIn>
        <DashboardHero
          profile={profile}
          fileCount={entries.length}
          formats={formatCount(entries)}
          onUpload={() => navigation.navigate('Upload')}
        />
      </FadeIn>

      <FadeIn delay={60} style={styles.section}>
        <SectionLabel action="See All" onAction={() => navigation.navigate('Files')}>
          Recent Uploaded
        </SectionLabel>
        {uploads.length === 0 ? (
          <Card>
            <Text style={styles.empty}>Nothing uploaded yet. Tap Upload to add your first file.</Text>
          </Card>
        ) : (
          <View style={styles.grid}>
            {uploads.map((entry) => (
              <View key={entry.id} style={styles.gridCell}>
                <UploadCard entry={entry} onPress={() => openEntry(entry)} />
              </View>
            ))}
            {uploads.length === 1 && <View style={styles.gridCell} />}
          </View>
        )}
      </FadeIn>

      <FadeIn delay={120} style={styles.section}>
        <SectionLabel hint="Tap to view">Recent Open Files</SectionLabel>
        {opened.length === 0 ? (
          <Card>
            <Text style={styles.empty}>Files you open will show up here.</Text>
          </Card>
        ) : (
          opened.map((entry) => <OpenFileRow key={entry.id} entry={entry} />)
        )}
      </FadeIn>
    </Screen>
  );
}

const makeStyles = (c) => ({
  flex: { flex: 1, minWidth: 0 },
  section: { gap: spacing.sm + 4, marginTop: spacing.xs },

  hero: { borderRadius: radius.xl, padding: spacing.lg - 2, ...shadow.hero },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  eyebrow: { ...type.eyebrow, color: c.onHeroMuted },
  greeting: { ...type.heroTitle, color: c.onHero, marginTop: spacing.sm },
  program: { color: c.onHeroMuted, fontSize: fontSize.body - 1, marginTop: 4 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: c.onHeroFaint,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarPhoto: { width: '100%', height: '100%' },
  avatarText: { color: c.onHero, fontSize: fontSize.large, fontWeight: '800' },
  heroDivider: { height: 1, backgroundColor: c.onHeroFaint, marginVertical: spacing.md },
  heroBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  summary: { flex: 1, color: c.onHeroMuted, fontSize: fontSize.body - 1 },
  summaryStrong: { color: c.onHero, fontWeight: '800' },

  grid: { flexDirection: 'row', gap: spacing.sm + 4 },
  gridCell: { flex: 1 },
  uploadCard: { flex: 1, gap: spacing.sm + 4, paddingBottom: spacing.sm + 4 },
  uploadTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  uploadName: { color: c.text, fontSize: fontSize.body, fontWeight: '800', minHeight: 36, lineHeight: 18 },
  uploadFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: c.divider,
    paddingTop: spacing.sm + 2,
  },
  course: { flexShrink: 1, color: c.text, fontSize: fontSize.small, fontWeight: '600' },
  meta: { color: c.textFaint, fontSize: fontSize.small - 0.5 },

  openRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4, paddingVertical: spacing.sm + 4 },
  openName: { color: c.text, fontSize: fontSize.body, fontWeight: '800' },
  openMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 5 },
  empty: { color: c.textMuted, fontSize: fontSize.body },
});
