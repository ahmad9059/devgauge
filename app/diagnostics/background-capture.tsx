import * as BackgroundTask from 'expo-background-task';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import {
  Button,
  Header,
  Notice,
  Screen,
  ScreenScroll,
  SectionTitle,
} from '@/components/ui';
import { diagnosticsEnabled } from '@/config/diagnostics-runtime';
import { useProviderViews } from '@/features/dashboard/app-providers';
import { spacing } from '@/design/tokens';
import { useTheme } from '@/design/theme-provider';
import { fetchHeadlessSession } from '@/services/web-session/headless-session';
import type { SessionProviderId } from '@/services/web-session/session-config';

const SESSION_PROVIDER_IDS: SessionProviderId[] = [
  'claude',
  'codex',
  'github-copilot',
  'command-code',
  'opencode-go',
];

/**
 * Internal check for the native DevGaugeSession module. It runs the exact
 * headless capture the six-hour background task uses, so it can be verified
 * without waiting for a work window.
 */
export default function BackgroundCaptureScreen() {
  const { theme, typography } = useTheme();
  const providers = useProviderViews();
  const [running, setRunning] = useState<SessionProviderId | null>(null);
  const [worker, setWorker] = useState<string | null>(null);
  const [output, setOutput] = useState<Partial<Record<string, string>>>({});

  if (!diagnosticsEnabled) return <Redirect href="/(tabs)/settings" />;

  const run = async (providerId: SessionProviderId) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35_000);
    setRunning(providerId);
    setOutput((current) => ({ ...current, [providerId]: 'Capturing…' }));
    try {
      const result = await fetchHeadlessSession(providerId, controller.signal);
      setOutput((current) => ({
        ...current,
        [providerId]: JSON.stringify(result.windows, null, 2),
      }));
    } catch (error) {
      setOutput((current) => ({
        ...current,
        [providerId]: `FAILED: ${
          error instanceof Error ? error.message : String(error)
        }`,
      }));
    } finally {
      clearTimeout(timer);
      setRunning(null);
    }
  };

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <ScreenScroll>
        <Header title="Background capture" subtitle="Native headless WebView" />
        <Notice tone="warning" icon="flask-outline">
          Internal build only. Uses the same stored website sessions as the
          provider screens and prints only normalised usage.
        </Notice>
        <SectionTitle>Real background worker</SectionTitle>
        <Text style={[typography.body, { color: theme.colors.textSecondary }]}>
          Queues the six-hour task. Press Home right after tapping so the app is
          backgrounded; the worker skips when the app is in front.
        </Text>
        <Button
          label="Trigger six-hour task"
          variant="secondary"
          onPress={() => {
            void BackgroundTask.triggerTaskWorkerForTestingAsync()
              .then(() => setWorker('Task queued. Press Home now.'))
              .catch((error: unknown) =>
                setWorker(
                  `Could not queue: ${
                    error instanceof Error ? error.message : String(error)
                  }`,
                ),
              );
          }}
        />
        {worker ? (
          <Text
            style={[typography.monoCaption, { color: theme.colors.textMuted }]}
          >
            {worker}
          </Text>
        ) : null}

        <SectionTitle>Providers</SectionTitle>
        {SESSION_PROVIDER_IDS.map((id) => {
          const provider = providers.find((item) => item.id === id);
          return (
            <View key={id} style={styles.block}>
              <Button
                label={`${provider?.displayName ?? id}${
                  provider?.connectionId ? ' · connected' : ''
                }`}
                variant="secondary"
                disabled={running !== null}
                onPress={() => void run(id)}
              />
              {running === id ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.textSecondary}
                />
              ) : null}
              {output[id] ? (
                <Text
                  style={[
                    typography.monoCaption,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {output[id]}
                </Text>
              ) : null}
            </View>
          );
        })}
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm },
});
