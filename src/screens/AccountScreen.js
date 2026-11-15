import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import Button from '../components/Button';
import { clearAll, getTotalSize, listEntries } from '../storage/fileStore';
import { formatSize } from '../utils/format';
import { APP_NAME, colors, spacing, fontSize, card } from '../theme';
import { version } from '../../package.json';

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export default function AccountScreen() {
  const [totalSize, setTotalSize] = useState(0);
  const [fileCount, setFileCount] = useState(0);
  const [linkCount, setLinkCount] = useState(0);

  const reload = useCallback(async () => {
    const [size, entries] = await Promise.all([getTotalSize(), listEntries()]);
    setTotalSize(size);
    setFileCount(entries.filter((e) => e.kind === 'file').length);
    setLinkCount(entries.filter((e) => e.kind === 'link').length);
  }, []);

  // Tabs stay mounted, so reload every time this tab comes into view.
  useFocusEffect(
    useCallback(() => {
      reload().catch((error) => Alert.alert('Could not load storage info', String(error?.message ?? error)));
    }, [reload])
  );

  const confirmClear = () => {
    Alert.alert(
      'Clear all files',
      'This deletes every stored file and link from this device. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAll();
              await reload();
            } catch (error) {
              Alert.alert('Could not clear files', String(error?.message ?? error));
            }
          },
        },
      ]
    );
  };

  const isEmpty = fileCount === 0 && linkCount === 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>App info</Text>
      <View style={styles.card}>
        <InfoRow label="Name" value={APP_NAME} />
        <InfoRow label="Version" value={version} />
      </View>

      <Text style={styles.heading}>Storage</Text>
      <View style={styles.card}>
        <InfoRow label="Used by files" value={formatSize(totalSize) || '0 B'} />
        <InfoRow label="Files stored" value={String(fileCount)} />
        <InfoRow label="Links saved" value={String(linkCount)} />
      </View>
      <Text style={styles.muted}>
        Everything is stored on this device only. Other phones never see your uploads.
      </Text>

      <Button label="Clear all files" variant="danger" onPress={confirmClear} disabled={isEmpty} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  heading: { color: colors.text, fontSize: fontSize.title, fontWeight: '600' },
  card: { ...card, gap: spacing.sm },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  value: { color: colors.text, fontSize: fontSize.body },
  muted: { color: colors.textMuted, fontSize: fontSize.small },
});
