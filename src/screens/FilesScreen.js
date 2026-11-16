import { useCallback, useState } from 'react';
import { Alert, Linking, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';

import Badge from '../components/Badge';
import Card from '../components/Card';
import FadeIn from '../components/FadeIn';
import IconButton from '../components/IconButton';
import Screen from '../components/Screen';
import SectionLabel from '../components/SectionLabel';
import { GROUPS, deleteEntry, getFileUri, listEntries } from '../storage/fileStore';
import { entryBadge, entryTitle } from '../utils/entry';
import { formatDate, formatSize } from '../utils/format';
import { fontSize, spacing, useStyles, useTheme } from '../theme';

const MIME_TYPES = {
  pdf: 'application/pdf',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

function mimeFor(name = '') {
  const ext = name.split('.').pop()?.toLowerCase();
  return MIME_TYPES[ext];
}

function showError(error) {
  Alert.alert('Something went wrong', String(error?.message ?? error));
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

// Tap the row to open it. Share (files only) and delete are icon buttons on the right.
function EntryRow({ entry, onDelete }) {
  const styles = useStyles(makeStyles);
  const isFile = entry.kind === 'file';
  const title = entryTitle(entry);
  const meta = isFile
    ? `${formatSize(entry.size)} · ${formatDate(entry.addedAt)}`
    : `Forms link · ${formatDate(entry.addedAt)}`;

  return (
    <Card style={styles.row} onPress={() => (isFile ? openFile(entry) : openLink(entry))}>
      <Badge label={entryBadge(entry)} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
      </View>
      {isFile && (
        <IconButton
          name="share-outline"
          label={`Share ${title}`}
          onPress={() => shareFile(entry).catch(showError)}
        />
      )}
      <IconButton
        name="trash-outline"
        label={`Delete ${title}`}
        danger
        onPress={() => onDelete(entry, title)}
      />
    </Card>
  );
}

function Group({ title, entries, onDelete }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.group}>
      <SectionLabel>
        {title} · {entries.length}
      </SectionLabel>
      {entries.length === 0 ? (
        <Text style={styles.meta}>Nothing here yet.</Text>
      ) : (
        entries.map((entry, index) => (
          <FadeIn key={entry.id} delay={Math.min(index, 5) * 50}>
            <EntryRow entry={entry} onDelete={onDelete} />
          </FadeIn>
        ))
      )}
    </View>
  );
}

export default function FilesScreen() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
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

  if (!loaded) return <Screen title="Files" />;

  if (entries.length === 0) {
    return (
      <Screen title="Files" subtitle="Everything you have stored.">
        <FadeIn delay={60}>
          <Card style={styles.empty}>
            <Ionicons name="folder-open-outline" size={32} color={colors.textFaint} />
            <Text style={styles.emptyTitle}>No files yet</Text>
            <Text style={styles.meta}>Use Upload to add a presentation or an exercise.</Text>
          </Card>
        </FadeIn>
      </Screen>
    );
  }

  const presentations = entries.filter((e) => e.group === GROUPS.PRESENTATION);
  const exercises = entries.filter((e) => e.group === GROUPS.EXERCISE);

  return (
    <Screen title="Files" subtitle="Tap an item to open it.">
      <Group title="Presentations" entries={presentations} onDelete={confirmDelete} />
      <Group title="Exercises" entries={exercises} onDelete={confirmDelete} />
    </Screen>
  );
}

const makeStyles = (c) => ({
  group: { gap: spacing.sm, marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  info: { flex: 1, gap: 2, marginLeft: spacing.xs },
  name: { color: c.text, fontSize: fontSize.body, fontWeight: '500' },
  meta: { color: c.textMuted, fontSize: fontSize.small },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  emptyTitle: { color: c.text, fontSize: fontSize.large, fontWeight: '600' },
});
