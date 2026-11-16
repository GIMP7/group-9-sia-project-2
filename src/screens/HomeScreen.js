import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import FadeIn from '../components/FadeIn';
import Screen from '../components/Screen';
import SectionLabel from '../components/SectionLabel';
import { GROUPS, listEntries } from '../storage/fileStore';
import { entryBadge, entryTitle } from '../utils/entry';
import { formatDate } from '../utils/format';
import { APP_NAME, fontSize, spacing, useStyles, useTheme } from '../theme';

const RECENT_COUNT = 5;

const GROUP_LABELS = {
  [GROUPS.PRESENTATION]: 'Presentation',
  [GROUPS.EXERCISE]: 'Exercise',
};

function Stat({ label, value }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [entries, setEntries] = useState([]);

  // Tabs stay mounted, so reload every time this tab comes into view.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      listEntries()
        .then((list) => {
          if (active) setEntries(list);
        })
        .catch((error) => Alert.alert('Could not load files', String(error?.message ?? error)));
      return () => {
        active = false;
      };
    }, [])
  );

  const presentationCount = entries.filter((e) => e.group === GROUPS.PRESENTATION).length;
  const exerciseCount = entries.filter((e) => e.group === GROUPS.EXERCISE).length;
  const recent = entries.slice(0, RECENT_COUNT); // list is already newest first

  return (
    <Screen title={APP_NAME} subtitle="Your topic's files, kept on this device.">
      <FadeIn delay={60}>
        <Card style={styles.hero}>
          <Text style={styles.heroLabel}>Stored</Text>
          <Text style={styles.heroCount}>{entries.length}</Text>
          <View style={styles.stats}>
            <Stat label="Presentations" value={presentationCount} />
            <View style={styles.divider} />
            <Stat label="Exercises" value={exerciseCount} />
          </View>
          <Button label="Upload" onPress={() => navigation.navigate('Upload')} />
        </Card>
      </FadeIn>

      <View style={styles.sectionHeader}>
        <SectionLabel>Recent</SectionLabel>
      </View>

      {recent.length === 0 ? (
        <FadeIn delay={120}>
          <Text style={styles.empty}>Nothing uploaded yet. Use Upload to add something.</Text>
        </FadeIn>
      ) : (
        recent.map((entry, index) => (
          <FadeIn key={entry.id} delay={120 + index * 50}>
            <Card style={styles.row} onPress={() => navigation.navigate('Files')}>
              <Badge label={entryBadge(entry)} />
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>
                  {entryTitle(entry)}
                </Text>
                <Text style={styles.meta}>
                  {GROUP_LABELS[entry.group]}
                  {entry.kind === 'link' ? ' link' : ''} · {formatDate(entry.addedAt)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </Card>
          </FadeIn>
        ))
      )}
    </Screen>
  );
}

const makeStyles = (c) => ({
  hero: { gap: spacing.md, padding: spacing.lg },
  heroLabel: {
    color: c.textFaint,
    fontSize: fontSize.caption,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroCount: {
    color: c.text,
    fontSize: fontSize.display,
    fontWeight: '700',
    letterSpacing: -1.5,
    marginTop: -spacing.sm,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  stat: { flex: 1, gap: 2 },
  statValue: { color: c.text, fontSize: fontSize.large, fontWeight: '600' },
  statLabel: { color: c.textMuted, fontSize: fontSize.small },
  divider: { width: 1, alignSelf: 'stretch', backgroundColor: c.border, marginHorizontal: spacing.md },
  sectionHeader: { marginTop: spacing.sm },
  empty: { color: c.textMuted, fontSize: fontSize.body },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  info: { flex: 1, gap: 2 },
  name: { color: c.text, fontSize: fontSize.body, fontWeight: '500' },
  meta: { color: c.textMuted, fontSize: fontSize.small },
});
