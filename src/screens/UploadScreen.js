import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

import Button from '../components/Button';
import { GROUPS, addFile, addLink, isDuplicateFile } from '../storage/fileStore';
import { formatSize } from '../utils/format';
import { isPresentationFile, validateFormsLink } from '../utils/validation';
import { colors, spacing, fontSize, card } from '../theme';

// ---- pick a file, review it, then save it ------------------------------------

function FileSection({ group, pickLabel, validateName, wrongTypeMessage }) {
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

  return (
    <View style={styles.block}>
      {selected ? (
        <View style={styles.card}>
          <Text style={styles.fileName}>{selected.name}</Text>
          {selected.size != null && <Text style={styles.muted}>{formatSize(selected.size)}</Text>}
          <View style={styles.row}>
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
        </View>
      ) : (
        <Button label={pickLabel} onPress={pick} />
      )}
    </View>
  );
}

// ---- exercise link (Google Forms / Microsoft Forms) --------------------------

function LinkSection() {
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
    <View style={styles.block}>
      <Text style={styles.label}>Title</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Week 3 quiz"
        placeholderTextColor={colors.textMuted}
      />
      {!!titleError && <Text style={styles.error}>{titleError}</Text>}

      <Text style={styles.label}>Forms link</Text>
      <TextInput
        style={styles.input}
        value={url}
        onChangeText={setUrl}
        placeholder="https://forms.gle/..."
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />
      {!!urlError && <Text style={styles.error}>{urlError}</Text>}

      <View style={styles.gap} />
      <Button label="Save link" onPress={save} />
    </View>
  );
}

// ---- screen ------------------------------------------------------------------

export default function UploadScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Text style={styles.heading}>Presentation</Text>
      <Text style={styles.help}>PowerPoint or PDF files only (.ppt, .pptx or .pdf).</Text>
      <FileSection
        group={GROUPS.PRESENTATION}
        pickLabel="Choose presentation"
        validateName={isPresentationFile}
        wrongTypeMessage="Only .ppt, .pptx and .pdf files can be uploaded as a presentation."
      />

      <Text style={[styles.heading, styles.sectionGap]}>Exercise</Text>
      <Text style={styles.help}>Add a Google Forms or Microsoft Forms link, or upload any file.</Text>

      <Text style={styles.subheading}>Link</Text>
      <LinkSection />

      <Text style={styles.subheading}>File</Text>
      <FileSection group={GROUPS.EXERCISE} pickLabel="Choose exercise file" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  heading: { color: colors.text, fontSize: fontSize.title, fontWeight: '600' },
  subheading: {
    color: colors.text,
    fontSize: fontSize.body,
    fontWeight: '600',
    marginTop: spacing.md,
  },
  help: { color: colors.textMuted, fontSize: fontSize.small, marginTop: spacing.xs },
  sectionGap: { marginTop: spacing.xl },
  block: { marginTop: spacing.sm },
  card: { ...card, gap: spacing.xs },
  fileName: { color: colors.text, fontSize: fontSize.body },
  muted: { color: colors.textMuted, fontSize: fontSize.small },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  flex: { flex: 1 },
  label: { color: colors.textMuted, fontSize: fontSize.small, marginTop: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
    color: colors.text,
    fontSize: fontSize.body,
  },
  error: { color: colors.danger, fontSize: fontSize.small, marginTop: spacing.xs },
  gap: { height: spacing.md },
});
