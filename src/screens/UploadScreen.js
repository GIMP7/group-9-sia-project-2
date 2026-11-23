import { useMemo, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Feather } from '@expo/vector-icons';

import Button from '../components/Button';
import Card from '../components/Card';
import CategoryIcon from '../components/CategoryIcon';
import FadeIn from '../components/FadeIn';
import Input from '../components/Input';
import PressableScale from '../components/PressableScale';
import Screen from '../components/Screen';
import Select from '../components/Select';
import { CATEGORIES, CATEGORY_BY_KEY, fileExtension, supportsLabel } from '../data/categories';
import { courseLabel } from '../data/courses';
import { addFile, isDuplicateFile } from '../storage/fileStore';
import { logActivity, useSettings } from '../storage/settingsStore';
import { formatSize } from '../utils/format';
import { buildFileTitle, validatePickedFile } from '../utils/validation';
import { fontSize, radius, spacing, useStyles, useTheme } from '../theme';
import { showAlert } from '../components/Dialog';

// ---- format selector ----------------------------------------------------------------

function FormatCard({ category, selected, onPress, wide = false }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.97}
      containerStyle={styles.formatCell}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${category.label}: ${category.description}`}
      style={[styles.formatCard, wide && styles.formatCardWide, selected && styles.formatCardSelected]}
    >
      <CategoryIcon category={category} size={wide ? 40 : 34} />
      <View style={wide ? styles.flex : null}>
        <Text style={styles.formatTitle}>{category.label}</Text>
        <Text style={styles.formatDesc} numberOfLines={2}>
          {category.description}
        </Text>
      </View>
      {selected && (
        <View style={styles.check}>
          <Feather name="check" size={12} color={colors.onPrimary} />
        </View>
      )}
    </PressableScale>
  );
}

// ---- dropzone ------------------------------------------------------------------------

function Dropzone({ category, picked, onPress, error }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const tint = colors.category[category.key];

  return (
    <View style={styles.dropWrap}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={picked ? `Selected ${picked.name}. Tap to choose another file` : `Browse ${category.label} file`}
        style={({ pressed }) => [
          styles.dropzone,
          { backgroundColor: tint.bg, borderColor: error ? colors.danger : `${tint.fg}88` },
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.dropIcon, { backgroundColor: tint.fg }]}>
          <Feather name={picked ? 'check' : 'upload'} size={22} color="#FFFFFF" />
        </View>
        {picked ? (
          <>
            <Text style={styles.dropTitle} numberOfLines={2}>
              {picked.name}
            </Text>
            <Text style={styles.dropHint}>
              {picked.size != null ? `${formatSize(picked.size)} • ` : ''}Tap to choose another file
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.dropTitle}>Drag & drop or Browse {category.label} file</Text>
            <Text style={styles.dropHint}>{supportsLabel(category)}</Text>
          </>
        )}
      </Pressable>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

// ---- screen ----------------------------------------------------------------------------

export default function UploadScreen({ navigation }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { toggles, courses } = useSettings();

  const [categoryKey, setCategoryKey] = useState('ppt');
  const [picked, setPicked] = useState(null);
  const [chosenCourse, setCourse] = useState(null);
  const courseOptions = useMemo(() => courses.map((c) => ({ value: c.tag, label: courseLabel(c) })), [courses]);
  // Keeps the choice valid if the course is renamed or deleted in My Courses.
  const course = courses.some((c) => c.tag === chosenCourse) ? chosenCourse : (courses[0]?.tag ?? null);
  const [courseError, setCourseError] = useState('');
  const [title, setTitle] = useState('');
  const [fileError, setFileError] = useState('');
  const [titleError, setTitleError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedName, setSavedName] = useState('');

  const category = CATEGORY_BY_KEY[categoryKey];

  const selectCategory = (key) => {
    setCategoryKey(key);
    setFileError('');
    // A file picked for another format no longer fits: clear it.
    if (picked && !CATEGORY_BY_KEY[key].extensions.includes(fileExtension(picked.name))) {
      setPicked(null);
      setTitle('');
    }
  };

  const pick = async () => {
    try {
      // Android file providers often report Office files as octet-stream, so allow it
      // there; the extension check below still rejects anything that doesn't fit.
      const types = Platform.OS === 'android' ? [...category.mimeTypes, 'application/octet-stream'] : category.mimeTypes;
      const result = await DocumentPicker.getDocumentAsync({ type: types, copyToCacheDirectory: false });
      if (result.canceled) return; // user backed out: do nothing

      const asset = result.assets[0];
      const check = validatePickedFile(asset, category);
      if (!check.ok) {
        showAlert(check.title, check.message);
        return;
      }
      setPicked(asset);
      setTitle(asset.name);
      setFileError('');
      setTitleError('');
      setSavedName('');
    } catch (error) {
      showAlert('Could not pick the file', String(error?.message ?? error));
    }
  };

  const upload = async () => {
    if (saving) return;
    if (!picked) {
      setFileError(`Choose a ${category.label} file to upload.`);
      return;
    }
    if (!course) {
      setCourseError('Add a course in Account > My Courses first.');
      return;
    }
    const titled = buildFileTitle(title, picked.name);
    setTitleError(titled.ok ? '' : titled.error);
    if (!titled.ok) return;

    setSaving(true);
    try {
      const duplicate = await isDuplicateFile({ originalName: picked.name, size: picked.size, category: categoryKey });
      if (duplicate) {
        showAlert('Already in your vault', `${picked.name} is already stored under ${category.label}.`);
        return;
      }
      const entry = await addFile({
        uri: picked.uri,
        file: picked.file, // web only
        originalName: picked.name,
        title: titled.name,
        size: picked.size,
        category: categoryKey,
        course,
        mimeType: picked.mimeType,
      });
      logActivity({ type: 'file', text: `${entry.name} uploaded to ${course}` });

      setPicked(null);
      setTitle('');
      setSavedName(entry.name);

      if (toggles.uploadNotices) {
        showAlert('Upload complete', `${entry.name} was added to your vault.`, [
          { text: 'View in Files', onPress: () => navigation.navigate('Files') },
          { text: 'OK', style: 'cancel' },
        ]);
      }
    } catch (error) {
      showAlert('Could not upload the file', String(error?.message ?? error));
    } finally {
      setSaving(false);
    }
  };

  const [pdf, ppt, text, image, video] = CATEGORIES;

  return (
    <Screen
      title="Upload Learning Material"
      subtitle="Select a format and add to your vault"
      scrollProps={{ automaticallyAdjustKeyboardInsets: true }}
    >
      <FadeIn delay={40} style={styles.grid}>
        <View style={styles.gridRow}>
          {[pdf, ppt, text].map((c) => (
            <FormatCard key={c.key} category={c} selected={c.key === categoryKey} onPress={() => selectCategory(c.key)} />
          ))}
        </View>
        <View style={styles.gridRow}>
          <FormatCard category={image} selected={image.key === categoryKey} onPress={() => selectCategory(image.key)} />
          <View style={styles.wideCell}>
            <FormatCard
              category={video}
              wide
              selected={video.key === categoryKey}
              onPress={() => selectCategory(video.key)}
            />
          </View>
        </View>
      </FadeIn>

      <FadeIn delay={90}>
        <Card style={styles.form}>
          <Dropzone category={category} picked={picked} onPress={pick} error={fileError} />

          <View style={styles.courseField}>
            <Select
              label="Course Tag"
              value={course}
              options={courseOptions}
              placeholder="No courses yet"
              error={courseError}
              onChange={(tag) => {
                setCourse(tag);
                setCourseError('');
              }}
            />
            <Pressable
              onPress={() => navigation.navigate('Account', { focus: 'courses' })}
              hitSlop={8}
              accessibilityRole="link"
              style={styles.manageLink}
            >
              <Text style={styles.manage}>Manage courses</Text>
            </Pressable>
          </View>

          <Input
            label="File Title"
            value={title}
            onChangeText={(value) => {
              setTitle(value);
              if (titleError) setTitleError('');
            }}
            placeholder={picked ? 'Name this topic or exercise' : `e.g. Week 7 ${category.label} — topic name`}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            error={titleError}
          />

          <Button label="Upload to AcadVault" icon="upload" onPress={upload} loading={saving} />

          {!!savedName && !saving && (
            <View style={styles.saved}>
              <Feather name="check-circle" size={15} color={colors.success} />
              <Text style={styles.savedText} numberOfLines={1}>
                {savedName} saved to your vault
              </Text>
            </View>
          )}
        </Card>
      </FadeIn>
    </Screen>
  );
}

const makeStyles = (c) => ({
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },

  grid: { gap: spacing.sm + 2 },
  gridRow: { flexDirection: 'row', gap: spacing.sm + 2 },
  formatCell: { flex: 1 },
  wideCell: { flex: 2 },
  formatCard: {
    flexGrow: 1,
    minHeight: 92,
    padding: spacing.sm + 4,
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
  formatCardWide: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  formatCardSelected: { borderColor: c.primary, borderWidth: 2, padding: spacing.sm + 3 },
  formatTitle: { color: c.text, fontSize: fontSize.body + 1, fontWeight: '800' },
  formatDesc: { color: c.textMuted, fontSize: fontSize.caption, lineHeight: 14, marginTop: 2 },
  check: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  form: { gap: spacing.md, padding: spacing.md, borderRadius: radius.xl },
  dropWrap: { gap: spacing.xs },
  dropzone: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.lg - 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  dropIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  dropTitle: { color: c.text, fontSize: fontSize.body + 1, fontWeight: '800', textAlign: 'center' },
  dropHint: { color: c.textMuted, fontSize: fontSize.small, textAlign: 'center' },
  error: { color: c.danger, fontSize: fontSize.small },

  courseField: { gap: spacing.xs },
  manageLink: { alignSelf: 'flex-end' },
  manage: { color: c.primaryText, fontSize: fontSize.small, fontWeight: '700' },

  saved: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: -spacing.xs },
  savedText: { flexShrink: 1, color: c.success, fontSize: fontSize.small, fontWeight: '600' },
});
