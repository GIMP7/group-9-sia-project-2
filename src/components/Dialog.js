// showAlert(title, message, buttons) — same arguments as React Native's Alert.alert.
// On phones it IS Alert.alert. In the browser Alert.alert does nothing
// (react-native-web leaves it empty), so there it shows this themed dialog instead.
// <DialogHost /> is mounted once in App.js.

import { Alert, Modal, Platform, Pressable, Text, View } from 'react-native';
import { createStore, useStore } from '../storage/createStore';
import { fontSize, radius, spacing, useStyles } from '../theme';

const dialogs = createStore([]); // queue: one dialog shown at a time

export function showAlert(title, message, buttons) {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }
  const list = buttons?.length ? buttons : [{ text: 'OK' }];
  dialogs.set((queue) => [...queue, { id: `${Date.now()}-${Math.random()}`, title, message, buttons: list }]);
}

export function DialogHost() {
  const styles = useStyles(makeStyles);
  const queue = useStore(dialogs);
  const current = queue[0];
  if (!current) return null;

  const close = (button) => {
    dialogs.set((q) => q.slice(1));
    button?.onPress?.();
  };
  const cancel = current.buttons.find((b) => b.style === 'cancel');

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => close(cancel)}>
      <Pressable style={styles.backdrop} onPress={() => cancel && close(cancel)}>
        <Pressable style={styles.box} accessibilityRole="alert">
          <Text style={styles.title}>{current.title}</Text>
          {!!current.message && <Text style={styles.message}>{current.message}</Text>}
          <View style={[styles.buttons, current.buttons.length > 2 && styles.stacked]}>
            {current.buttons.map((button) => (
              <Pressable
                key={button.text}
                onPress={() => close(button)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  current.buttons.length > 2 && styles.stackedButton,
                  button.style !== 'cancel' && button.style !== 'destructive' && styles.primary,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    button.style === 'destructive' && styles.destructive,
                    button.style !== 'cancel' && button.style !== 'destructive' && styles.primaryText,
                  ]}
                >
                  {button.text}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const makeStyles = (c) => ({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  box: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: c.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: c.border,
    padding: spacing.lg - 4,
    gap: spacing.sm,
  },
  title: { color: c.text, fontSize: fontSize.large + 1, fontWeight: '800' },
  message: { color: c.textMuted, fontSize: fontSize.body, lineHeight: 20 },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.sm },
  stacked: { flexDirection: 'column-reverse', alignItems: 'stretch' },
  button: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: c.border,
  },
  stackedButton: { width: '100%' },
  primary: { backgroundColor: c.primary, borderColor: c.primary },
  pressed: { opacity: 0.75 },
  buttonText: { color: c.text, fontSize: fontSize.body, fontWeight: '700' },
  primaryText: { color: c.onPrimary },
  destructive: { color: c.danger },
});
