import { StyleSheet, Text, TextInput } from 'react-native';

import { radii, spacing } from '@/design/tokens';
import { useTheme } from '@/design/theme-provider';
import { Stack } from './screen';

export function Field({
  label,
  value,
  onChange,
  placeholder,
  numeric = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  numeric?: boolean;
}) {
  const { theme, typography } = useTheme();
  return (
    <Stack gap="xs">
      <Text style={[typography.label, { color: theme.colors.textPrimary }]}>
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        style={[
          styles.input,
          typography.body,
          {
            color: theme.colors.textPrimary,
            borderColor: theme.colors.controlBorder,
            backgroundColor: theme.colors.surface,
          },
        ]}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
