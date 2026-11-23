import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { radius, useTheme } from '../theme';

// Pastel rounded square with the format's icon. `solid` fills it with the format color
// (used by the Upload dropzone).
export default function CategoryIcon({ category, size = 40, solid = false, style }) {
  const { colors } = useTheme();
  const { fg, bg, border } = colors.category[category.key];
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size >= 40 ? radius.md : radius.sm,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: solid ? fg : bg,
          borderWidth: solid ? 0 : 1,
          borderColor: border,
        },
        style,
      ]}
    >
      <Feather name={category.icon} size={Math.round(size * 0.46)} color={solid ? '#FFFFFF' : fg} />
    </View>
  );
}
