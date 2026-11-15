import { useCallback, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { GROUPS, deleteEntry, getFileUri, listEntries } from '../storage/fileStore';
import { formatDate, formatSize } from '../utils/format';
import { colors, spacing, fontSize, card } from '../theme';

const MIME_TYPES = {
  pdf: 'application/pdf',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

function mimeFor(name = '') {
  const ext = name.split('.').pop()?.toLowerCase();
  return MIME_TYPES[ext];
}

// Open the system share sheet for a stored file.
async function shareFile(entry) {
  if (!(await Sharing.isAvailableAsync())) {
    Alert.alert('Sharing not available', 'This device cannot share files from the app.');
    return;
  }
  await Sharing.shareAsync(getFileUri(entry), {
    mimeType: mimeFor(entry.name),
    dialogTitle: entry.name,
  });
}

// Try an in-app preview first; fall back to the share sheet.
async function openFile(entry) {
  try {
    const file = new File(getFileUri(entry));
    if (!file.exists) {
      Alert.alert('File missing', 'This file is no longer stored on the device.');
      return;
    }
    try {
      if (await file.canPreview()) {
        await file.preview({ title: entry.name });
        return;
      }
    } catch {
      // preview not available for this file: use the share sheet instead
    }
    await shareFile(entry);
  } catch (error) {
    Alert.alert('Could not open the file', String(error?.message ?? error));
  }
}

async function openLink(entry) {
  try {
    await Linking.openURL(entry.url);
  } catch (error) {
    Alert.alert('Could not open the link', String(error?.message ?? error));
  }
}

function TextAction({ label, onPress, danger }) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Text style={[styles.action, danger && { color: colors.danger }]}>{label}</Text>
    </Pressable>
  );
}

function EntryRow({ entry, onDelete }) {
  const isFile = entry.kind === 'file';
  const label = isFile ? entry.name : entry.title;
  const detail = isFile
    ? `${formatSize(entry.size)} · ${formatDate(entry.addedAt)}`
    : `Link · ${formatDate(entry.addedAt)}`;

  return (
    <View style={styles.card}>
      <Pressable onPress={() => (isFile ? openFile(entry) : openLink(entry))}>
        <Text style={styles.name}>{label}</Text>
        <Text style={styles.muted}>{detail}</Text>
      </Pressable>
      <View style={styles.actions}>
        <TextAction
          label={isFile ? 'Open' : 'Open form'}
          onPress={() => (isFile ? openFile(entry) : openLink(entry))}
        />
        {isFile && <TextAction label="Share" onPress={() => shareFile(entry).catch(showError)} />}
        <TextAction label="Delete" danger onPress={() => onDelete(entry, label)} />
      </View>
    </View>
  );
}

function showError(error) {
  Alert.alert('Something went wrong', String(error?.message ?? error));
}

function Group({ title, entries, onDelete }) {
  return (
    <View style={styles.group}>
      <Text style={styles.heading}>
        {title} ({entries.length})
      </Text>
      {entries.length === 0 ? (
        <Text style={styles.muted}>Nothing here yet.</Text>
      ) : (
        entries.map((entry) => <EntryRow key={entry.id} entry={entry} onDelete={onDelete} />)
      )}
    </View>
  );
}

export default function FilesScreen() {
  const [entries, setEntries] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    setEntries(await listEntries());
    setLoaded(true);
  }, []);

  // Tabs stay mounted, so reload every time this tab comes into view.
  useFocusEffect(
    useCallback(() => {
      reload().catch(showError);
    }, [reload])
  );

  const confirmDelete = (entry, label) => {
    Alert.alert('Delete', `Delete "${label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEntry(entry.id);
            await reload();
          } catch (error) {
            showError(error);
          }
        },
      },
    ]);
  };

  if (!loaded) return <View style={styles.container} />;

  if (entries.length === 0) {
    return (
      <View style={[styles.container, styles.empty]}>
        <Text style={styles.emptyTitle}>No files yet</Text>
        <Text style={styles.muted}>Use the Upload tab to add a presentation or exercise.</Text>
      </View>
    );
  }

  const presentations = entries.filter((e) => e.group === GROUPS.PRESENTATION);
  const exercises = entries.filter((e) => e.group === GROUPS.EXERCISE);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Group title="Presentations" entries={presentations} onDelete={confirmDelete} />
      <Group title="Exercises" entries={exercises} onDelete={confirmDelete} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.xl },
  empty: { alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.sm },
  emptyTitle: { color: colors.text, fontSize: fontSize.title, fontWeight: '600' },
  group: { gap: spacing.sm },
  heading: { color: colors.text, fontSize: fontSize.title, fontWeight: '600' },
  card: { ...card, gap: spacing.sm },
  name: { color: colors.text, fontSize: fontSize.body },
  muted: { color: colors.textMuted, fontSize: fontSize.small },
  actions: { flexDirection: 'row', gap: spacing.lg },
  action: { color: colors.accent, fontSize: fontSize.body },
});
