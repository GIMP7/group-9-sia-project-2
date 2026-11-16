import { useRef } from 'react';
import { Animated, Pressable } from 'react-native';

// Pressable that shrinks slightly while pressed. Used by buttons, tappable cards and icon buttons.
// `style` styles the visible (animated) box; `containerStyle` styles the touch wrapper (layout only).
export default function PressableScale({
  children,
  style,
  containerStyle,
  scaleTo = 0.97,
  disabled = false,
  ...rest
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (toValue) =>
    Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 0 }).start();

  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => animateTo(scaleTo)}
      onPressOut={() => animateTo(1)}
      style={containerStyle}
      {...rest}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
