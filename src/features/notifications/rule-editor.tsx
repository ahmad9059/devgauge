import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button, Field, ListRow, Notice, Sheet } from '@/components/ui';
import { spacing } from '@/design/tokens';
import { useTheme } from '@/design/theme-provider';
import type { ProviderId } from '@/domain/providers';
import type { NotificationRuleRecord } from '@/storage/types';

import { RESET_PRESETS, THRESHOLD_PRESETS, resetPresetLabel } from './presets';

export type RuleProvider = {
  id: ProviderId;
  label: string;
  accounts: { id: string; label: string }[];
  windows: { key: string; label: string }[];
};

type RuleEditorProps = {
  mode: 'new' | 'edit';
  initial: NotificationRuleRecord;
  providers: RuleProvider[];
  busy: boolean;
  error?: string | null;
  onClose: () => void;
  onSave: (rule: NotificationRuleRecord) => void;
};

/**
 * Bottom-sheet editor for a single alert. Presets cover the common cases; the
 * custom field stays available for anything else.
 */
export function RuleEditor({
  mode,
  initial,
  providers,
  busy,
  error,
  onClose,
  onSave,
}: RuleEditorProps) {
  const { theme, typography } = useTheme();
  const { height } = useWindowDimensions();
  const [rule, setRule] = useState(initial);
  const [value, setValue] = useState(
    String(
      initial.ruleType === 'threshold'
        ? Math.round((initial.threshold ?? 0.8) * 100)
        : (initial.leadMinutes ?? 15),
    ),
  );
  const [quietEnabled, setQuietEnabled] = useState(
    Boolean(initial.quietHoursStart && initial.quietHoursEnd),
  );
  const [quietStart, setQuietStart] = useState(initial.quietHoursStart ?? '');
  const [quietEnd, setQuietEnd] = useState(initial.quietHoursEnd ?? '');

  const provider = providers.find((item) => item.id === rule.providerId);
  const threshold = rule.ruleType === 'threshold';
  const activePresets = threshold
    ? THRESHOLD_PRESETS.map((preset) => ({
        key: String(preset.percent),
        label: `${preset.percent}%`,
        description: preset.label,
      }))
    : RESET_PRESETS.map((preset) => ({
        key: String(preset.minutes),
        label:
          preset.minutes >= 60
            ? `${preset.minutes / 60}h`
            : `${preset.minutes}m`,
        description: resetPresetLabel(preset),
      }));
  const presetDescription = threshold
    ? (THRESHOLD_PRESETS.find((preset) => String(preset.percent) === value)
        ?.label ?? 'Custom threshold')
    : (RESET_PRESETS.find((preset) => String(preset.minutes) === value)
        ?.label ?? 'Custom lead time');

  const switchType = (ruleType: NotificationRuleRecord['ruleType']) => {
    const nextIsThreshold = ruleType === 'threshold';
    setRule({
      ...rule,
      ruleType,
      threshold: nextIsThreshold ? 0.8 : null,
      leadMinutes: nextIsThreshold ? null : 15,
    });
    setValue(nextIsThreshold ? '80' : '15');
  };

  const save = () => {
    const next: NotificationRuleRecord = {
      ...rule,
      providerId: rule.providerId ?? providers[0]?.id ?? null,
      threshold: threshold ? Number(value) / 100 : null,
      leadMinutes: threshold ? null : Number(value),
      quietHoursStart: quietEnabled ? quietStart.trim() || null : null,
      quietHoursEnd: quietEnabled ? quietEnd.trim() || null : null,
      updatedAt: new Date().toISOString(),
    };
    onSave(next);
  };

  return (
    <Sheet
      visible
      title={`${mode === 'new' ? 'New' : 'Edit'} ${
        threshold ? 'usage' : 'reset'
      } alert`}
      onClose={onClose}
      testID="rule-editor"
    >
      <ScrollView
        style={{ maxHeight: Math.round(height * 0.62) }}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <Notice tone="warning" icon="alert-outline">
            {error}
          </Notice>
        ) : null}

        <View style={styles.chips}>
          <Button
            size="compact"
            label="Usage %"
            variant={threshold ? 'primary' : 'secondary'}
            onPress={() => switchType('threshold')}
          />
          <Button
            size="compact"
            label="Before reset"
            variant={!threshold ? 'primary' : 'secondary'}
            onPress={() => switchType('reset-reminder')}
          />
        </View>

        <Text style={[typography.label, { color: theme.colors.textPrimary }]}>
          Preset
        </Text>
        <View style={styles.chips}>
          {activePresets.map((preset) => (
            <Button
              key={preset.key}
              size="compact"
              label={preset.label}
              variant={value === preset.key ? 'primary' : 'secondary'}
              onPress={() => setValue(preset.key)}
            />
          ))}
        </View>
        <Text style={[typography.caption, { color: theme.colors.textMuted }]}>
          {presetDescription}
        </Text>

        <Field
          label={threshold ? 'Custom threshold (%)' : 'Minutes before reset'}
          value={value}
          onChange={setValue}
          numeric
        />

        <Text style={[typography.label, { color: theme.colors.textPrimary }]}>
          Provider
        </Text>
        <View style={styles.chips}>
          {providers.map((item) => (
            <Button
              key={item.id}
              size="compact"
              label={item.label}
              variant={rule.providerId === item.id ? 'primary' : 'secondary'}
              onPress={() =>
                setRule({
                  ...rule,
                  providerId: item.id,
                  connectionId: null,
                  windowExternalKey: null,
                })
              }
            />
          ))}
        </View>

        {provider && provider.accounts.length > 1 ? (
          <>
            <Text
              style={[typography.label, { color: theme.colors.textPrimary }]}
            >
              Account
            </Text>
            <View style={styles.chips}>
              <Button
                size="compact"
                label="All accounts"
                variant={!rule.connectionId ? 'primary' : 'secondary'}
                onPress={() =>
                  setRule({
                    ...rule,
                    connectionId: null,
                    windowExternalKey: null,
                  })
                }
              />
              {provider.accounts.map((account) => (
                <Button
                  key={account.id}
                  size="compact"
                  label={account.label}
                  variant={
                    rule.connectionId === account.id ? 'primary' : 'secondary'
                  }
                  onPress={() =>
                    setRule({
                      ...rule,
                      connectionId: account.id,
                      windowExternalKey: null,
                    })
                  }
                />
              ))}
            </View>
          </>
        ) : null}

        {provider && provider.windows.length > 1 ? (
          <>
            <Text
              style={[typography.label, { color: theme.colors.textPrimary }]}
            >
              Window
            </Text>
            <View style={styles.chips}>
              <Button
                size="compact"
                label="Any window"
                variant={!rule.windowExternalKey ? 'primary' : 'secondary'}
                onPress={() => setRule({ ...rule, windowExternalKey: null })}
              />
              {provider.windows.map((window) => (
                <Button
                  key={window.key}
                  size="compact"
                  label={window.label}
                  variant={
                    rule.windowExternalKey === window.key
                      ? 'primary'
                      : 'secondary'
                  }
                  onPress={() =>
                    setRule({ ...rule, windowExternalKey: window.key })
                  }
                />
              ))}
            </View>
          </>
        ) : null}

        <ListRow
          title="Quiet hours"
          subtitle="Defer alerts until the window ends"
          trailing={
            <Switch
              accessibilityLabel="Quiet hours"
              value={quietEnabled}
              onValueChange={setQuietEnabled}
            />
          }
        />
        {quietEnabled ? (
          <>
            <Field
              label="Quiet from"
              value={quietStart}
              onChange={setQuietStart}
              placeholder="22:00"
            />
            <Field
              label="Quiet until"
              value={quietEnd}
              onChange={setQuietEnd}
              placeholder="08:00"
            />
          </>
        ) : null}

        <ListRow
          title="Show provider and window"
          subtitle="Visible on your lock screen"
          trailing={
            <Switch
              accessibilityLabel="Show provider and window"
              value={rule.includeDetails ?? false}
              onValueChange={(includeDetails) =>
                setRule({ ...rule, includeDetails })
              }
            />
          }
        />
        <ListRow
          title="Enabled"
          trailing={
            <Switch
              accessibilityLabel="Alert enabled"
              value={rule.enabled}
              onValueChange={(enabled) => setRule({ ...rule, enabled })}
            />
          }
        />

        <View style={styles.actions}>
          <Button
            label="Cancel"
            variant="ghost"
            disabled={busy}
            onPress={onClose}
          />
          <Button label="Save alert" loading={busy} onPress={save} />
        </View>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
});
