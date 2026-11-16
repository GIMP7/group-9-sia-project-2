import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';

import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Screen from '../components/Screen';
import Segmented from '../components/Segmented';
import { GROUPS, addFile, addLink, isDuplicateFile } from '../storage/fileStore';
import { entryBadge } from '../utils/entry';
import { formatSize } from '../utils/format';
import { isPresentationFile, validateFormsLink } from '../utils/validation';
import { fontSize, radius, spacing, useStyles, useTheme } from '../theme';

// ---- pick a file, review it, then save it ------------------------------------

function FileSection({ group, pickLabel, hint, validateName, wrongTypeMessage }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const pick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      if (result.canceled) return; // user backed out: do nothing

      const asset = result.assets[0];
      if (validateName && !validateName(asset.name)) {
        Alert.alert('Wrong file type', wrongTypeMessage);
        return;
      }
      setSelected(asset);
    } catch (error) {
      Alert.alert('Could not pick the file', String(error?.message ?? error));
    }
  };

  const save = async () => {
    if (!selected || saving) return;
    setSaving(true);
    try {
      const duplicate = await isDuplicateFile({
        name: selected.name,
        size: selected.size,
        group,
      });
      if (duplicate) {
        Alert.alert('Already uploaded', `${selected.name} is already saved in this section.`);
        return;
      }
      await addFile({
        uri: selected.uri,
        name: selected.name,
        size: selected.size,
        group,
      });
      const savedName = selected.name;
      setSelected(null);
      Alert.alert('Saved', `${savedName} was saved.`);
    } catch (error) {
      Alert.alert('Could not save the file', String(error?.message ?? error));
    } finally {
      setSaving(false);
    }
  };

  if (selected) {
    return (
      <Card style={styles.selectedCard}>
        <View style={styles.selectedRow}>
          <Badge label={entryBadge({ kind: 'file', name: selected.name })} />
          <View style={styles.flex}>
            <Text style={styles.fileName} numberOfLines={2}>
              {selected.name}
            </Text>
            {selected.size != null && <Text style={styles.muted}>{formatSize(selected.size)}</Text>}
          </View>
        </View>
        <View style={styles.buttonRow}>
          <View style={styles.flex}>
            <Button label="Save" onPress={save} disabled={saving} />
          </View>
          <View style={styles.flex}>
            <Button
              label="Cancel"
              variant="secondary"
              onPress={() => setSelected(null)}
              disabled={saving}
            />
          </View>
        </View>
      </Card>
    );
  }

  return (
    <Card style={styles.dropzone} onPress={pick}>
      <View style={styles.dropIcon}>
        <Ionicons name="add" size={24} color={colors.text} />
      </View>
      <Text style={styles.dropLabel}>{pickLabel}</Text>
      {!!hint && <Text style={styles.muted}>{hint}</Text>}
    </Card>
  );
}

// ---- exercise link (Google Forms / Microsoft Forms) --------------------------

function LinkSection() {
  const styles = useStyles(makeStyles);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [titleError, setTitleError] = useState('');
  const [urlError, setUrlError] = useState('');

  const save = async () => {
    const cleanTitle = title.trim();
    const link = validateFormsLink(url);

    setTitleError(cleanTitle ? '' : 'Enter a title.');
    setUrlError(link.ok ? '' : link.error);
    if (!cleanTitle || !link.ok) return;

    try {
      await addLink({ title: cleanTitle, url: link.url });
      setTitle('');
      setUrl('');
      Alert.alert('Saved', `${cleanTitle} was saved.`);
    } catch (error) {
      Alert.alert('Could not save the link', String(error?.message ?? error));
    }
  };

  return (
    <View style={styles.form}>
      <Input
        label="Title"
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Week 3 quiz"
        error={titleError}
      />
      <Input
        label="Forms link"
        value={url}
        onChangeText={setUrl}
        placeholder="https://forms.gle/..."
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        error={urlError}
      />
      <Button label="Save link" onPress={save} />
    </View>
  );
}

// ---- screen ------------------------------------------------------------------

const GROUP_OPTIONS = [
  { value: 'presentation', label: 'Presentation' },
  { value: 'exercise', label: 'Exercise' },
];

const EXERCISE_OPTIONS = [
  { value: 'link', label: 'Forms link' },
  { value: 'file', label: 'File' },
];

export default function UploadScreen() {
  const styles = useStyles(makeStyles);
  const [group, setGroup] = useState('presentation');
  const [exerciseMode, setExerciseMode] = useState('link');

  // Sections stay mounted (just hidden) so a half-filled form survives switching tabs.
  return (
    <Screen
      title="Upload"
      subtitle="Add a presentation or an exercise."
      scrollProps={{ keyboardShouldPersistTaps: 'handled', automaticallyAdjustKeyboardInsets: true }}
    >
      <Segmented options={GROUP_OPTIONS} value={group} onChange={setGroup} />

      <View style={group !== 'presentation' && styles.hidden}>
        <FileSection
          group={GROUPS.PRESENTATION}
          pickLabel="Choose presentation"
          hint=".ppt, .pptx or .pdf"
          validateName={isPresentationFile}
          wrongTypeMessage="Only .ppt, .pptx and .pdf files can be uploaded as a presentation."
        />
      </View>

      <View style={[styles.stack, group !== 'exercise' && styles.hidden]}>
        <Segmented options={EXERCISE_OPTIONS} value={exerciseMode} onChange={setExerciseMode} />
        <View style={exerciseMode !== 'link' && styles.hidden}>
          <LinkSection />
        </View>
        <View style={exerciseMode !== 'file' && styles.hidden}>
          <FileSection
            group={GROUPS.EXERCISE}
            pickLabel="Choose exercise file"
            hint="Any file type"
          />
        </View>
      </View>
    </Screen>
  );
}

const makeStyles = (c) => ({
  hidden: { display: 'none' },
  stack: { gap: spacing.md },
  flex: { flex: 1, gap: 2 },
  form: { gap: spacing.md },
  dropzone: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    borderStyle: 'dashed',
  },
  dropIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  dropLabel: { color: c.text, fontSize: fontSize.body, fontWeight: '600' },
  selectedCard: { gap: spacing.md },
  selectedRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  fileName: { color: c.text, fontSize: fontSize.body, fontWeight: '500' },
  buttonRow: { flexDirection: 'row', gap: spacing.sm },
  muted: { color: c.textMuted, fontSize: fontSize.small },
});
