import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  AccessibilityInfo,
  Linking,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {
  Button,
  Card,
  EmptyState,
  Field,
  ListRow,
  Notice,
  Screen,
  ScreenScroll,
  SectionTitle,
  Sheet,
  StatusChip,
} from '@/components/ui';
import { spacing } from '@/design/tokens';
import { useTheme } from '@/design/theme-provider';
import { formatDateTime } from '@/utils/format';
import { track } from '@/services/analytics/analytics';
import { getAppDatabase } from '@/services/app-database-store';
import {
  createExpoNotificationScheduler,
  getNotificationPermission,
  requestNotificationPermission,
} from '@/services/notifications/expo-scheduler';
import {
  listNotificationOperations,
  type NotificationOperation,
} from '@/services/notifications/reconciler';
import {
  refreshUsageNotifications,
  saveUsageRule,
} from '@/services/notifications/usage-notifications';
import {
  listNotificationRules,
  deleteNotificationRule,
} from '@/storage/repositories/notifications';
import { listConnections } from '@/storage/repositories/connections';
import { latestByConnection } from '@/storage/repositories/usage';
import { listManualResetEntries } from '@/storage/repositories/manual-reset';
import {
  deleteManualResetReminder,
  saveManualResetReminder,
} from '@/features/connections/manual-reset';
import { ManualResetForm } from '@/features/connections/manual-reset-form';
import {
  RuleEditor,
  type RuleProvider,
} from '@/features/notifications/rule-editor';
import { providerDescriptors } from '@/providers/registry';
import type { ProviderId } from '@/domain/providers';
import type {
  ManualResetEntry,
  NotificationRuleRecord,
  ProviderConnection,
  SnapshotWithWindows,
} from '@/storage/types';
import { withWriteTransaction } from '@/storage/write-transaction';

export default function NotificationsScreen() {
  const { theme, typography } = useTheme();
  const [rules, setRules] = useState<NotificationRuleRecord[]>([]);
  const [connections, setConnections] = useState<ProviderConnection[]>([]);
  const [latest, setLatest] = useState<Map<string, SnapshotWithWindows>>(
    new Map(),
  );
  const [operations, setOperations] = useState<NotificationOperation[]>([]);
  const [manual, setManual] = useState<ManualResetEntry[]>([]);
  const [permission, setPermission] = useState('Checking');
  const [canAskPermission, setCanAskPermission] = useState(false);
  const [editorRule, setEditorRule] = useState<NotificationRuleRecord | null>(
    null,
  );
  const [editorMode, setEditorMode] = useState<'new' | 'edit'>('new');
  const [manualEdit, setManualEdit] = useState<ManualResetEntry | null>(null);
  const [timezoneConfirmed, setTimezoneConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const load = useCallback(async () => {
    const db = await getAppDatabase();
    const [storedRules, accounts, snapshots, journal, entries, status] =
      await Promise.all([
        listNotificationRules(db),
        listConnections(db),
        latestByConnection(db),
        listNotificationOperations(db),
        listManualResetEntries(db),
        getNotificationPermission(),
      ]);
    setRules(storedRules.filter((rule) => !rule.id.startsWith('reset-rule-')));
    setConnections(
      accounts.filter(
        (account) => !['disconnected', 'disabled'].includes(account.status),
      ),
    );
    setLatest(snapshots);
    setOperations(journal);
    setManual(entries);
    setPermission(status.status);
    setCanAskPermission(status.canAskAgain && status.status !== 'granted');
  }, []);
  useFocusEffect(
    useCallback(() => {
      void load().catch(() =>
        setMessage('Could not load notification settings. Retry.'),
      );
    }, [load]),
  );
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      await load();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Could not update reminders. Retry.',
      );
      AccessibilityInfo.announceForAccessibility('Could not update reminders.');
    } finally {
      setBusy(false);
    }
  };
  const edit = (rule: NotificationRuleRecord) => {
    setEditorMode('edit');
    setEditorRule(rule);
    setManualEdit(null);
    setMessage(null);
  };
  const add = (type: NotificationRuleRecord['ruleType']) => {
    const timestamp = new Date().toISOString();
    setEditorMode('new');
    setEditorRule({
      id: `usage-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      providerId: connections[0]?.providerId ?? null,
      ruleType: type,
      enabled: true,
      connectionId: null,
      windowExternalKey: null,
      includeDetails: true,
      threshold: type === 'threshold' ? 0.8 : null,
      leadMinutes: type === 'reset-reminder' ? 15 : null,
      quietHoursStart: null,
      quietHoursEnd: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    setMessage(null);
  };
  const providerChoices = useMemo<RuleProvider[]>(() => {
    const byProvider = new Map<ProviderId, RuleProvider>();
    for (const connection of connections) {
      const id = connection.providerId;
      const entry = byProvider.get(id) ?? {
        id,
        label: providerDescriptors[id].displayName,
        accounts: [],
        windows: [],
      };
      entry.accounts.push({
        id: connection.id,
        label:
          connection.displayName ?? connection.accountHint ?? connection.id,
      });
      for (const window of latest.get(connection.id)?.windows ?? []) {
        if (!entry.windows.some((item) => item.key === window.externalKey))
          entry.windows.push({
            key: window.externalKey,
            label: window.label,
          });
      }
      byProvider.set(id, entry);
    }
    return [...byProvider.values()];
  }, [connections, latest]);
  const providerLabel = (providerId: string | null) =>
    providerId && providerId in providerDescriptors
      ? providerDescriptors[providerId as ProviderId].displayName
      : 'Provider';
  const windowLabelFor = (rule: NotificationRuleRecord) =>
    (rule.providerId &&
      providerChoices
        .find((provider) => provider.id === rule.providerId)
        ?.windows.find((window) => window.key === rule.windowExternalKey)
        ?.label) ||
    'Any window';
  const accountLabelFor = (rule: NotificationRuleRecord) =>
    (rule.connectionId &&
      connections.find((connection) => connection.id === rule.connectionId)
        ?.displayName) ||
    'All accounts';
  const ruleTitle = (rule: NotificationRuleRecord) =>
    `${providerLabel(rule.providerId)} · ${
      rule.ruleType === 'threshold'
        ? `${Math.round((rule.threshold ?? 0) * 100)}% used`
        : `${rule.leadMinutes ?? 0} min before reset`
    }`;
  const saveEditedRule = (next: NotificationRuleRecord) => {
    void run(async () => {
      const db = await getAppDatabase();
      await saveUsageRule(db, next);
      track('notification_rule_saved', {
        provider: next.providerId ?? 'all',
        type: next.ruleType,
        enabled: next.enabled,
      });
      if (next.enabled) await requestNotificationPermission();
      await refreshUsageNotifications(db, createExpoNotificationScheduler());
      setEditorRule(null);
      setMessage('Alert saved.');
    });
  };
  const describeState = (ruleId: string) => {
    const states = new Set(
      operations
        .filter((operation) => operation.rule_id === ruleId)
        .map((operation) => operation.state),
    );
    if (states.has('denied')) return 'Blocked by Android notifications';
    if (states.has('failed')) return 'Scheduling failed';
    if (states.has('scheduled') || states.has('pending')) return 'Scheduled';
    if (states.has('elapsed')) return 'Sent for this reset cycle';
    return 'Watching for usage or a known reset';
  };
  return (
    <Screen edges={['left', 'right']}>
      <ScreenScroll>
        <Card>
          <View style={styles.statusRow}>
            <View style={styles.grow}>
              <Text
                style={[
                  typography.bodyStrong,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Usage alerts
              </Text>
              <Text
                style={[
                  typography.caption,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {permission === 'granted'
                  ? 'Android notifications are allowed'
                  : `Android permission: ${permission}`}
              </Text>
            </View>
            <StatusChip
              label={permission === 'granted' ? 'On' : 'Off'}
              tone={permission === 'granted' ? 'success' : 'warning'}
            />
          </View>
          <View style={styles.actions}>
            <Button
              size="compact"
              variant="secondary"
              label={
                permission === 'granted'
                  ? 'Android settings'
                  : 'Allow notifications'
              }
              disabled={busy || permission === 'Checking'}
              onPress={() =>
                void run(async () => {
                  if (canAskPermission) await requestNotificationPermission();
                  else await Linking.openSettings();
                  const db = await getAppDatabase();
                  await refreshUsageNotifications(
                    db,
                    createExpoNotificationScheduler(),
                  );
                })
              }
            />
            <Button
              size="compact"
              variant="ghost"
              label="Retry pending"
              loading={busy}
              onPress={() =>
                void run(async () => {
                  const db = await getAppDatabase();
                  await refreshUsageNotifications(
                    db,
                    createExpoNotificationScheduler(),
                  );
                })
              }
            />
          </View>
        </Card>

        {message ? (
          <Notice tone="warning" icon="alert-outline">
            {message}
          </Notice>
        ) : null}

        <SectionTitle caption="Checked whenever usage syncs.">
          Your alerts
        </SectionTitle>

        {connections.length ? (
          <Button
            label="Create alert"
            icon="plus"
            disabled={busy}
            onPress={() => add('threshold')}
          />
        ) : (
          <Notice tone="info" icon="information-outline">
            Connect a provider to configure usage alerts and reset reminders.
          </Notice>
        )}

        {rules.length ? (
          rules.map((rule) => (
            <Card key={rule.id}>
              <View style={styles.ruleHeader}>
                <View style={styles.grow}>
                  <Text
                    style={[
                      typography.bodyStrong,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    {ruleTitle(rule)}
                  </Text>
                  <Text
                    style={[
                      typography.caption,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {accountLabelFor(rule)} · {windowLabelFor(rule)}
                  </Text>
                </View>
                <StatusChip
                  label={rule.enabled ? 'On' : 'Off'}
                  tone={rule.enabled ? 'success' : 'neutral'}
                />
              </View>
              <Text
                style={[typography.caption, { color: theme.colors.textMuted }]}
              >
                {rule.enabled ? describeState(rule.id) : 'Disabled'}
              </Text>
              <View style={styles.actions}>
                <Button
                  size="compact"
                  variant="secondary"
                  label="Edit"
                  disabled={busy}
                  onPress={() => edit(rule)}
                />
                <Button
                  size="compact"
                  variant="ghost"
                  label="Delete"
                  disabled={busy}
                  onPress={() =>
                    void run(async () => {
                      const db = await getAppDatabase();
                      await withWriteTransaction(db, (tx) =>
                        deleteNotificationRule(tx, rule.id),
                      );
                      await refreshUsageNotifications(
                        db,
                        createExpoNotificationScheduler(),
                      );
                      if (editorRule?.id === rule.id) setEditorRule(null);
                    })
                  }
                />
              </View>
            </Card>
          ))
        ) : (
          <EmptyState
            icon="bell-outline"
            title="No alerts yet"
            description="Get a notification when usage crosses a limit or a reset is close."
          />
        )}

        <SectionTitle caption="Local reminders you set by hand.">
          Manual resets
        </SectionTitle>
        <View style={styles.actions}>
          {(['claude', 'codex'] as const).map((providerId) => (
            <Button
              key={providerId}
              size="compact"
              variant="secondary"
              label={`Add ${providerLabel(providerId)}`}
              disabled={busy}
              onPress={() => {
                const timestamp = new Date().toISOString();
                setManualEdit({
                  id: `manual-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                  providerId,
                  label: 'Manual reset',
                  resetsAt: '',
                  sourceNote: null,
                  createdAt: timestamp,
                  updatedAt: timestamp,
                });
                setTimezoneConfirmed(false);
                setEditorRule(null);
              }}
            />
          ))}
        </View>
        {manual.map((entry) => (
          <Card key={entry.id}>
            <View style={styles.ruleHeader}>
              <View style={styles.grow}>
                <Text
                  style={[
                    typography.bodyStrong,
                    { color: theme.colors.textPrimary },
                  ]}
                >
                  {providerLabel(entry.providerId)} · {entry.label}
                </Text>
                <Text
                  style={[
                    typography.caption,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {formatDateTime(entry.resetsAt)}
                </Text>
              </View>
            </View>
            <Text
              style={[typography.caption, { color: theme.colors.textMuted }]}
            >
              {describeState(`reset-rule-${entry.id}`)}
            </Text>
            <View style={styles.actions}>
              <Button
                size="compact"
                variant="secondary"
                label="Edit"
                disabled={busy}
                onPress={() => {
                  setManualEdit(entry);
                  setTimezoneConfirmed(false);
                  setEditorRule(null);
                }}
              />
              <Button
                size="compact"
                variant="ghost"
                label="Delete"
                disabled={busy}
                onPress={() =>
                  void run(async () => {
                    const db = await getAppDatabase();
                    await deleteManualResetReminder(
                      db,
                      createExpoNotificationScheduler(),
                      entry.id,
                    );
                    if (manualEdit?.id === entry.id) setManualEdit(null);
                  })
                }
              />
            </View>
          </Card>
        ))}
      </ScreenScroll>

      {manualEdit ? (
        <Sheet
          visible
          title="Manual reset reminder"
          onClose={() => setManualEdit(null)}
        >
          <ScrollView
            style={{ maxHeight: 560 }}
            contentContainerStyle={{ gap: 12 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Field
              label="Reminder label"
              value={manualEdit.label}
              onChange={(label) => setManualEdit({ ...manualEdit, label })}
            />
            <ListRow
              title={`Confirm device timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`}
              trailing={
                <Switch
                  accessibilityLabel="Confirm device timezone"
                  value={timezoneConfirmed}
                  onValueChange={setTimezoneConfirmed}
                />
              }
            />
            <ManualResetForm
              key={manualEdit.id}
              initialValue={manualEdit.resetsAt}
              timezoneOffsetMinutes={
                timezoneConfirmed ? new Date().getTimezoneOffset() : null
              }
              now={new Date()}
              onSubmit={async (resetsAt) => {
                await requestNotificationPermission();
                const db = await getAppDatabase();
                await saveManualResetReminder(
                  db,
                  createExpoNotificationScheduler(),
                  {
                    entry: {
                      ...manualEdit,
                      resetsAt,
                      updatedAt: new Date().toISOString(),
                    },
                    now: new Date(),
                    timezoneOffsetMinutes: new Date().getTimezoneOffset(),
                  },
                );
                setManualEdit(null);
                await load();
              }}
            />
            <Button
              label="Cancel"
              variant="ghost"
              onPress={() => setManualEdit(null)}
            />
          </ScrollView>
        </Sheet>
      ) : null}

      {editorRule ? (
        <RuleEditor
          key={editorRule.id}
          mode={editorMode}
          initial={editorRule}
          providers={providerChoices}
          busy={busy}
          error={message}
          onClose={() => setEditorRule(null)}
          onSave={saveEditedRule}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  grow: { flex: 1, gap: spacing.xxs },
  ruleHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
