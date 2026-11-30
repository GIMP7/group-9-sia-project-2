import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import Badge from '../components/Badge';
import Card from '../components/Card';
import FadeIn from '../components/FadeIn';
import Screen from '../components/Screen';
import Segmented from '../components/Segmented';
import Sheet from '../components/Sheet';
import IconButton from '../components/IconButton';
import { showAlert } from '../components/Dialog';
import { CATEGORIES, CATEGORY_BY_KEY } from '../data/categories';
import { courseLabel } from '../data/courses';
import { setEntryCourse, useVault } from '../storage/fileStore';
import { useSettings } from '../storage/settingsStore';
import { entrySubtitle, matchesQuery } from '../utils/entry';
import { entryActionItems, openEntry } from '../utils/fileActions';
import { fontSize, radius, shadow, spacing, useStyles, useTheme } from '../theme';

// Tap a row to open it; ⋮ (or long-press) for Share / Change course / Delete.
function FileRow({ entry, compact, first, onMenu }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      onPress={() => openEntry(entry)}
      onLongPress={() => onMenu(entry)}
      accessibilityRole="button"
      accessibilityLabel={`${entry.name}, ${entrySubtitle(entry)}`}
      accessibilityHint="Opens the file. Long-press for more actions."
      style={({ pressed }) => [styles.row, compact && styles.rowCompact, !first && styles.rowDivider, pressed && styles.rowPressed]}
    >
      <View style={styles.flex}>
        <Text style={styles.name} numberOfLines={1}>
          {entry.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {entrySubtitle(entry)}
        </Text>
      </View>
      <IconButton name="more-vertical" variant="plain" size={compact ? 28 : 32} label={`More actions for ${entry.name}`} onPress={() => onMenu(entry)} />
    </Pressable>
  );
}

// Container card with a tinted header ("PDF Documents (2)" + PDF badge) and file rows.
function CategoryGroup({ category, entries, compact = false, style, onMenu }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const tint = colors.category[category.key];
  return (
    <View style={[styles.group, style]}>
      <View style={[styles.groupHeader, { backgroundColor: tint.header, borderBottomColor: tint.border }]}>
        {!compact && <Feather name={category.icon} size={16} color={tint.fg} />}
        <Text style={styles.groupTitle} numberOfLines={1}>
          {category.groupTitle} ({entries.length})
        </Text>
        <Badge label={category.headerBadge} category={category} />
      </View>
      {entries.length === 0 ? (
        <Text style={styles.groupEmpty}>No {category.label.toLowerCase()} files yet</Text>
      ) : (
        entries.map((entry, index) => (
          <FileRow key={entry.id} entry={entry} compact={compact} first={index === 0} onMenu={onMenu} />
        ))
      )}
    </View>
  );
}

export default function FilesScreen({ navigation }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { ready, entries } = useVault();
  const { courses } = useSettings();
  const [menuId, setMenuId] = useState(null); // file whose action menu is open
  const [retagId, setRetagId] = useState(null); // file whose course is being changed
  const menuEntry = entries.find((e) => e.id === menuId);
  const retagEntry = entries.find((e) => e.id === retagId);
  const openMenu = (entry) => setMenuId(entry.id);

  // Course sheet opens after the action menu has closed (two modals can't animate at once on iOS).
  const [pendingRetag, setPendingRetag] = useState(null);
  useEffect(() => {
    if (!pendingRetag) return;
    const timer = setTimeout(() => {
      setRetagId(pendingRetag);
      setPendingRetag(null);
    }, 350);
    return () => clearTimeout(timer);
  }, [pendingRetag]);

  const retag = async (entry, tag) => {
    try {
      await setEntryCourse(entry.id, tag);
    } catch (error) {
      showAlert('Could not change the course', String(error?.message ?? error));
    }
  };

  // Courses from My Courses, plus the file's current tag if it was deleted from the list.
  const retagOptions = retagEntry
    ? [
        ...courses.map((c) => ({ tag: c.tag, label: courseLabel(c) })),
        ...(courses.some((c) => c.tag === retagEntry.course) ? [] : [{ tag: retagEntry.course, label: `${retagEntry.course} (not in My Courses)` }]),
      ]
    : [];
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filterOptions = useMemo(
    () => [
      { value: 'all', label: `All (${entries.length})` },
      ...CATEGORIES.map((c) => ({ value: c.key, label: c.label })),
    ],
    [entries.length]
  );

  // entries grouped by category, after the search query is applied
  const groups = useMemo(() => {
    const matching = entries.filter((e) => matchesQuery(e, query));
    return Object.fromEntries(CATEGORIES.map((c) => [c.key, matching.filter((e) => e.category === c.key)]));
  }, [entries, query]);

  const searching = query.trim().length > 0;
  const resultCount = Object.values(groups).reduce((n, list) => n + list.length, 0);

  const renderGroups = () => {
    if (filter !== 'all') {
      return <CategoryGroup category={CATEGORY_BY_KEY[filter]} entries={groups[filter]} onMenu={openMenu} />;
    }
    // While searching, only show groups that have matches.
    const visible = (key) => !searching || groups[key].length > 0;
    const showPair = visible('image') || visible('video');
    return (
      <>
        {['pdf', 'ppt', 'text'].filter(visible).map((key, index) => (
          <FadeIn key={key} delay={index * 50}>
            <CategoryGroup category={CATEGORY_BY_KEY[key]} entries={groups[key]} onMenu={openMenu} />
          </FadeIn>
        ))}
        {showPair && (
          <FadeIn delay={150} style={styles.pair}>
            {['image', 'video'].filter(visible).map((key) => (
              <CategoryGroup key={key} category={CATEGORY_BY_KEY[key]} entries={groups[key]} compact style={styles.flex} onMenu={openMenu} />
            ))}
          </FadeIn>
        )}
      </>
    );
  };

  return (
    <Screen>
      <View style={styles.search}>
        <Feather name="search" size={18} color={colors.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search files by name or course..."
          placeholderTextColor={colors.textFaint}
          selectionColor={colors.primary}
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search files by name or course"
        />
        {searching && (
          <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
            <Feather name="x-circle" size={17} color={colors.textFaint} />
          </Pressable>
        )}
      </View>

      <Segmented options={filterOptions} value={filter} onChange={setFilter} />

      {ready && entries.length === 0 ? (
        <Card style={styles.empty}>
          <Feather name="folder" size={30} color={colors.textFaint} />
          <Text style={styles.emptyTitle}>Your vault is empty</Text>
          <Text style={[styles.meta, styles.center]}>Upload a PDF, slides, notes, pictures or videos to see them here.</Text>
          <Pressable onPress={() => navigation.navigate('Upload')} hitSlop={8}>
            <Text style={styles.link}>Go to Upload</Text>
          </Pressable>
        </Card>
      ) : searching && resultCount === 0 ? (
        <Text style={styles.noResults}>No files match “{query.trim()}”.</Text>
      ) : (
        renderGroups()
      )}

      <Sheet
        visible={!!menuEntry}
        title={menuEntry?.name}
        subtitle={menuEntry ? entrySubtitle(menuEntry) : ''}
        onClose={() => setMenuId(null)}
        items={menuEntry ? entryActionItems(menuEntry, { onChangeCourse: () => setPendingRetag(menuEntry.id) }) : []}
      />
      <Sheet
        visible={!!retagEntry}
        title="Change course"
        subtitle={retagEntry?.name}
        onClose={() => setRetagId(null)}
        footer={
          <Pressable
            onPress={() => {
              setRetagId(null);
              navigation.navigate('Account', { focus: 'courses' });
            }}
            style={styles.sheetLink}
            accessibilityRole="link"
          >
            <Text style={styles.link}>Manage courses</Text>
          </Pressable>
        }
        items={retagOptions.map((option) => ({
          key: option.tag,
          label: option.label,
          selected: retagEntry?.course === option.tag,
          onPress: () => retag(retagEntry, option.tag),
        }))}
      />
    </Screen>
  );
}

const makeStyles = (c) => ({
  flex: { flex: 1, minWidth: 0 },

  search: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    ...shadow.card,
  },
  searchInput: { flex: 1, height: '100%', color: c.text, fontSize: fontSize.body + 1 },

  group: {
    backgroundColor: c.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: c.border,
    overflow: 'hidden',
    ...shadow.card,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  groupTitle: { flex: 1, color: c.text, fontSize: fontSize.body, fontWeight: '800' },
  groupEmpty: { color: c.textFaint, fontSize: fontSize.small, paddingHorizontal: 14, paddingVertical: 14 },
  pair: { flexDirection: 'row', gap: spacing.sm + 4, alignItems: 'flex-start' },

  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingLeft: 14, paddingRight: 6, paddingVertical: 8 },
  rowCompact: { paddingRight: 2 },
  rowDivider: { borderTopWidth: 1, borderTopColor: c.divider },
  rowPressed: { backgroundColor: c.surfaceMuted },
  name: { color: c.text, fontSize: fontSize.body, fontWeight: '700' },
  meta: { color: c.textFaint, fontSize: fontSize.small, marginTop: 2, textAlign: 'left' },

  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  emptyTitle: { color: c.text, fontSize: fontSize.large, fontWeight: '800' },
  link: { color: c.primaryText, fontSize: fontSize.body, fontWeight: '700', marginTop: spacing.xs },
  center: { textAlign: 'center' },
  sheetLink: { alignSelf: 'center', paddingVertical: spacing.sm + 4 },
  noResults: { color: c.textMuted, fontSize: fontSize.body, textAlign: 'center', marginTop: spacing.lg },
});
