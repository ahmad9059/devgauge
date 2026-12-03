import type { UsageWindow } from '@/domain/usage';
import type { SessionProviderId } from './session-config';

/** Valid quota data can commit even when the provider omits reset timing. */
export function isQuotaReady(
  providerId: SessionProviderId,
  windows: readonly UsageWindow[],
): boolean {
  if (!windows.length) return false;
  const required =
    providerId === 'claude' || providerId === 'codex'
      ? ['rolling', 'weekly']
      : providerId === 'command-code'
        ? ['rolling', 'weekly', 'monthly']
        : [];
  return required.every((kind) =>
    windows.some(
      (window) => window.kind === kind && window.utilization !== null,
    ),
  );
}

/** Collect reset labels before committing quota-only website responses. */
export function needsResetTiming(
  providerId: SessionProviderId,
  windows: readonly UsageWindow[],
  pageQuotaReady = false,
): boolean {
  // GitHub's Included usage panel supplies credit counts without a reset label.
  // Once fresh page quota is captured, missing timing must not stall sign-in.
  if (providerId === 'github-copilot' && pageQuotaReady) return false;
  return windows.some(
    (window) =>
      // An unused window has no active reset (Claude's API returns null at 0%),
      // so waiting for one can never succeed and only delays the refresh.
      window.utilization !== 0 &&
      !(
        providerId === 'command-code' &&
        pageQuotaReady &&
        ['rolling', 'weekly'].includes(window.kind) &&
        window.utilization === 0
      ) &&
      (providerId !== 'claude' ||
        ['session.five_hour', 'session.seven_day'].includes(
          window.externalKey,
        )) &&
      !window.resetsAt &&
      !window.resetsSourceText,
  );
}

export function needsWorkspaceCapture({
  mode,
  windows,
  pageWindows,
  expectsMonthly,
}: {
  mode: 'api' | 'page';
  windows: readonly UsageWindow[];
  pageWindows: readonly UsageWindow[];
  expectsMonthly: boolean;
}): boolean {
  if (windows.some((window) => window.kind === 'monthly')) return false;
  return (
    mode === 'api' || !isQuotaReady('codex', pageWindows) || expectsMonthly
  );
}
