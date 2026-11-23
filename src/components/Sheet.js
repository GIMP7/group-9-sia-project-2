import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { fontSize, radius, spacing, type, useStyles, useTheme } from '../theme';

// Bottom sheet with a list of choices. Used for the course dropdown, the
// "Change course" picker and the file actions menu (Open / Share / Delete).
//
// items: [{ key, label, description?, icon?, selected?, destructive?, onPress }]
// The sheet closes itself before running an item's onPress.
export default function Sheet({ visible, title, subtitle, items, onClose, footer }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
          <View style={styles.handle} />
          {!!title && (
            <Text style={styles.title} numberOfLines={2}>
              {title}
            </Text>
          )}
          {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          <ScrollView style={styles.list}>
            {items.map((item) => {
              const tint = item.destructive ? colors.danger : item.selected ? colors.primary : colors.text;
              return (
                <Pressable
                  key={item.key ?? item.label}
                  onPress={() => {
                    onClose();
                    item.onPress?.();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: !!item.selected }}
                  style={({ pressed }) => [styles.item, item.selected && styles.itemSelected, pressed && styles.pressed]}
                >
                  {!!item.icon && <Feather name={item.icon} size={18} color={item.destructive ? colors.danger : colors.textMuted} />}
                  <View style={styles.itemText}>
                    <Text style={[styles.label, { color: tint }, item.selected && styles.labelSelected]} numberOfLines={1}>
                      {item.label}
                    </Text>
                    {!!item.description && (
                      <Text style={styles.description} numberOfLines={1}>
                        {item.description}
                      </Text>
                    )}
                  </View>
                  {item.selected && <Feather name="check" size={18} color={colors.primary} />}
                </Pressable>
              );
            })}
          </ScrollView>
          {footer}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const makeStyles = (c) => ({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    maxHeight: '75%',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: c.borderStrong, marginBottom: spacing.md },
  title: { ...type.section, color: c.text, paddingHorizontal: spacing.xs },
  subtitle: { color: c.textMuted, fontSize: fontSize.small + 1, paddingHorizontal: spacing.xs, marginTop: 4 },
  list: { flexGrow: 0, marginTop: spacing.sm },
  item: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  itemSelected: { backgroundColor: c.primarySoft },
  pressed: { opacity: 0.7 },
  itemText: { flex: 1, minWidth: 0 },
  label: { fontSize: fontSize.body + 1, fontWeight: '600' },
  labelSelected: { fontWeight: '800' },
  description: { color: c.textMuted, fontSize: fontSize.small, marginTop: 1 },
});
