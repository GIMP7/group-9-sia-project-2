import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import Button from '../components/Button';
import Card from '../components/Card';
import FadeIn from '../components/FadeIn';
import Screen from '../components/Screen';
import SectionLabel from '../components/SectionLabel';
import Segmented from '../components/Segmented';
import { clearAll, getTotalSize, listEntries } from '../storage/fileStore';
import { formatSize } from '../utils/format';
import { APP_NAME, fontSize, spacing, useStyles, useTheme } from '../theme';
import { version } from '../../package.json';

const THEME_OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
];

function InfoRow({ label, value }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.infoRow}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export default function AccountScreen() {
  const styles = useStyles(makeStyles);
  const { mode, setMode } = useTheme();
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
    <Screen title="Account" subtitle="Appearance, storage and app info.">
      <FadeIn delay={60}>
        <View style={styles.section}>
          <SectionLabel>Appearance</SectionLabel>
          <Segmented options={THEME_OPTIONS} value={mode} onChange={setMode} />
        </View>
      </FadeIn>

      <FadeIn delay={110}>
        <View style={styles.section}>
          <SectionLabel>Storage</SectionLabel>
          <Card style={styles.rows}>
            <InfoRow label="Used by files" value={formatSize(totalSize) || '0 B'} />
            <InfoRow label="Files stored" value={String(fileCount)} />
            <InfoRow label="Links saved" value={String(linkCount)} />
          </Card>
          <Text style={styles.note}>
            Everything is stored on this device only. Other phones never see your uploads.
          </Text>
        </View>
      </FadeIn>

      <FadeIn delay={160}>
        <View style={styles.section}>
          <SectionLabel>App</SectionLabel>
          <Card style={styles.rows}>
            <InfoRow label="Name" value={APP_NAME} />
            <InfoRow label="Version" value={version} />
          </Card>
        </View>
      </FadeIn>

      <FadeIn delay={210}>
        <Button label="Clear all files" variant="danger" onPress={confirmClear} disabled={isEmpty} />
      </FadeIn>
    </Screen>
  );
}

const makeStyles = (c) => ({
  section: { gap: spacing.sm, marginTop: spacing.sm },
  rows: { gap: spacing.md },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  value: { color: c.text, fontSize: fontSize.body },
  muted: { color: c.textMuted, fontSize: fontSize.body },
  note: { color: c.textFaint, fontSize: fontSize.small },
});
