import { StyleSheet, Text, View } from 'react-native';

import { borderWidths, radii, spacing } from '@/design/tokens';
import { useTheme } from '@/design/theme-provider';
import type { StatusTone } from '@/design/themes';
import type { IconName } from './icon';

/**
 * Inline explanatory note. The tone is carried by a full, soft outline rather
 * than a one-sided accent rule, so notices stay consistent with cards.
 */
export function Notice({
  tone = 'info',
  children,
  testID,
}: {
  tone?: StatusTone;
  /** Accepted for call-site compatibility; no decorative icon is rendered. */
  icon?: IconName;
  children: string;
  testID?: string;
}) {
  const { theme, typography } = useTheme();
  const colors = theme.tones[tone];
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={children}
      style={[
        styles.container,
        { backgroundColor: colors.background, borderColor: colors.border },
      ]}
    >
      <Text style={[typography.caption, { color: theme.colors.textSecondary }]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: borderWidths.thin,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
