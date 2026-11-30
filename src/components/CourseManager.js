import { useState } from 'react';
import { Text, View } from 'react-native';

import Button from './Button';
import IconButton from './IconButton';
import Input from './Input';
import { showAlert } from './Dialog';
import { addCourse, deleteCourse, saveCourse } from '../storage/courseActions';
import { countByCourse } from '../storage/fileStore';
import { plural } from '../utils/format';
import { validateCourse } from '../utils/validation';
import { fontSize, radius, spacing, useStyles } from '../theme';

// Inline form to add a course or edit one. `course` is null when adding.
function CourseEditor({ course, courses, fileCount, onDone }) {
  const styles = useStyles(makeStyles);
  const [tag, setTag] = useState(course?.tag ?? '');
  const [name, setName] = useState(course?.name ?? '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const renaming = course && fileCount > 0 && tag.trim() && tag.trim() !== course.tag;

  const save = async () => {
    const check = validateCourse({ tag, name }, courses, course?.id);
    setErrors(check.ok ? {} : check.errors);
    if (!check.ok) return;
    setSaving(true);
    try {
      if (course) await saveCourse(course.id, check.value);
      else await addCourse(check.value);
      onDone();
    } catch (error) {
      showAlert('Could not save the course', String(error?.message ?? error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.editor}>
      <View style={styles.editorRow}>
        <View style={styles.tagCol}>
          <Input
            compact
            label="Course tag"
            value={tag}
            onChangeText={setTag}
            placeholder="IT 301"
            autoCapitalize="characters"
            maxLength={20}
            error={errors.tag}
          />
        </View>
        <View style={styles.flex}>
          <Input
            compact
            label="Course name (optional)"
            value={name}
            onChangeText={setName}
            placeholder="Systems Integration"
            maxLength={60}
            error={errors.name}
          />
        </View>
      </View>
      {renaming && (
        <Text style={styles.hint}>
          {plural(fileCount, 'file')} tagged {course.tag} will move to {tag.trim()}.
        </Text>
      )}
      <View style={styles.editorRow}>
        <Button label="Cancel" variant="secondary" size="sm" onPress={onDone} style={styles.flex} />
        <Button label={course ? 'Save course' : 'Add course'} size="sm" onPress={save} loading={saving} style={styles.flex} />
      </View>
    </View>
  );
}

// Account > My Courses: the student's own course tags used by Upload and Files.
export default function CourseManager({ courses, entries }) {
  const styles = useStyles(makeStyles);
  const [editingId, setEditingId] = useState(null); // course id, 'new', or null

  const confirmDelete = (course) => {
    const count = countByCourse(entries, course.tag);
    showAlert(
      `Delete ${course.tag}?`,
      count
        ? `${plural(count, 'file')} will keep the ${course.tag} tag. You can move them with "Change course" in Files.`
        : 'It will be removed from the Upload course list.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteCourse(course.id) },
      ]
    );
  };

  return (
    <View style={styles.wrap}>
      {courses.length === 0 && editingId !== 'new' && (
        <Text style={styles.empty}>No courses yet. Add the courses you're taking this term.</Text>
      )}

      {courses.map((course) =>
        editingId === course.id ? (
          <CourseEditor
            key={course.id}
            course={course}
            courses={courses}
            fileCount={countByCourse(entries, course.tag)}
            onDone={() => setEditingId(null)}
          />
        ) : (
          <View key={course.id} style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.tag} numberOfLines={1}>
                {course.tag}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {[course.name, plural(countByCourse(entries, course.tag), 'file')].filter(Boolean).join(' • ')}
              </Text>
            </View>
            <IconButton name="edit-2" variant="plain" size={34} label={`Edit ${course.tag}`} onPress={() => setEditingId(course.id)} />
            <IconButton name="trash-2" variant="plain" size={34} label={`Delete ${course.tag}`} onPress={() => confirmDelete(course)} />
          </View>
        )
      )}

      {editingId === 'new' ? (
        <CourseEditor course={null} courses={courses} fileCount={0} onDone={() => setEditingId(null)} />
      ) : (
        <Button label="Add course" icon="plus" variant="secondary" size="sm" onPress={() => setEditingId('new')} />
      )}
    </View>
  );
}

const makeStyles = (c) => ({
  wrap: { gap: spacing.sm },
  flex: { flex: 1, minWidth: 0 },
  empty: { color: c.textMuted, fontSize: fontSize.body - 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: 12,
    paddingRight: 4,
    paddingVertical: 6,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surfaceMuted,
  },
  tag: { color: c.text, fontSize: fontSize.body, fontWeight: '800' },
  meta: { color: c.textFaint, fontSize: fontSize.small, marginTop: 1 },
  editor: {
    gap: spacing.sm + 2,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.primary,
    backgroundColor: c.surface,
  },
  editorRow: { flexDirection: 'row', gap: spacing.sm + 2 },
  tagCol: { width: '38%' },
  hint: { color: c.primaryText, fontSize: fontSize.small },
});
