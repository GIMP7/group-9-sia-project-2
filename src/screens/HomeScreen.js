import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import Button from '../components/Button';
import { GROUPS, listEntries } from '../storage/fileStore';
import { formatDate } from '../utils/format';
import { APP_NAME, colors, spacing, fontSize, card } from '../theme';

const RECENT_COUNT = 5;

const GROUP_LABELS = {
  [GROUPS.PRESENTATION]: 'Presentation',
  [GROUPS.EXERCISE]: 'Exercise',
};

function CountCard({ label, count }) {
  return (
    <View style={[styles.card, styles.countCard]}>
      <Text style={styles.count}>{count}</Text>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.appName}>{APP_NAME}</Text>

      <View style={styles.row}>
        <CountCard label="Presentations" count={presentationCount} />
        <CountCard label="Exercises" count={exerciseCount} />
      </View>

      <Text style={styles.heading}>Recent uploads</Text>
      {recent.length === 0 ? (
        <Text style={styles.muted}>Nothing uploaded yet. Use the Upload tab to add something.</Text>
      ) : (
        recent.map((entry) => (
          <View key={entry.id} style={styles.card}>
            <Text style={styles.name}>{entry.kind === 'file' ? entry.name : entry.title}</Text>
            <Text style={styles.muted}>
              {GROUP_LABELS[entry.group]}
              {entry.kind === 'link' ? ' link' : ''} · {formatDate(entry.addedAt)}
            </Text>
          </View>
        ))
      )}

      {entries.length > 0 && (
        <Button
          label="View all files"
          variant="secondary"
          onPress={() => navigation.navigate('Files')}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  appName: { color: colors.accent, fontSize: fontSize.title + 6, fontWeight: '700' },
  row: { flexDirection: 'row', gap: spacing.md },
  card: { ...card, gap: spacing.xs },
  countCard: { flex: 1, alignItems: 'center' },
  count: { color: colors.text, fontSize: 32, fontWeight: '700' },
  heading: { color: colors.text, fontSize: fontSize.title, fontWeight: '600', marginTop: spacing.sm },
  name: { color: colors.text, fontSize: fontSize.body },
  muted: { color: colors.textMuted, fontSize: fontSize.small },
});
