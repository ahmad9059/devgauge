import { describe, expect, it } from 'vitest';

import {
  SESSION_PROVIDERS,
  allowedSessionHost,
} from '@/services/web-session/session-config';
import { saveSessionSnapshot } from '@/services/web-session/session';
import { extractUsageWindows } from '@/services/web-session/usage-extract';
import { toDomainWindows } from '@/services/web-session/usage-extract';
import { parseUsageText } from '@/services/web-session/usage-text';
import { buildProviderViews } from '@/features/dashboard/provider-views';
import { listProviderDescriptors } from '@/providers/registry';
import { latestByConnection } from '@/storage/repositories/usage';
import { getConnection } from '@/storage/repositories/connections';
import { createMigratedTestDatabase } from '@/testing/storage/database';

const NOW = new Date('2026-09-28T00:00:00.000Z');
const claudeKeyMap = SESSION_PROVIDERS.claude.keyMap;

function response(url: string, body: unknown) {
  return { url, body: JSON.stringify(body) };
}

describe('session usage extraction', () => {
  it('extracts five-hour and weekly windows from a captured payload', () => {
    const captured = [
      response('https://claude.ai/api/usage', {
        five_hour: { utilization: 42, resets_at: '2026-09-28T05:00:00.000Z' },
        seven_day: { utilization: 71, resets_at: '2026-09-30T00:00:00.000Z' },
        seven_day_opus: { utilization: 12 },
      }),
    ];
    const result = extractUsageWindows(captured, claudeKeyMap);
    const labels = result.windows.map((window) => window.label).sort();
    expect(labels).toEqual(['5-hour window', 'Weekly', 'Weekly (Opus)']);

    const fiveHour = result.windows.find(
      (window) => window.label === '5-hour window',
    );
    expect(fiveHour?.used).toBe('42');
    expect(fiveHour?.limit).toBe('100');
    expect(fiveHour?.utilization).toBeCloseTo(0.42);
    expect(fiveHour?.resetsAt).toBe('2026-09-28T05:00:00.000Z');
    expect(result.matchedUrls).toContain('https://claude.ai/api/usage');
  });

  it('ignores unrelated bodies and unknown keys', () => {
    const result = extractUsageWindows(
      [
        response('https://claude.ai/api/settings', {
          theme: 'dark',
          name: 'x',
        }),
        response('https://claude.ai/api/usage', {
          mystery: { utilization: 0.5 },
        }),
      ],
      claudeKeyMap,
    );
    expect(result.windows).toHaveLength(0);
  });
});

describe('session host allowlist', () => {
  it('allows first-party and identity hosts only', () => {
    expect(
      allowedSessionHost('claude', 'https://claude.ai/settings/usage'),
    ).toBe('claude.ai');
    expect(allowedSessionHost('claude', 'https://evil.test/login')).toBeNull();
    expect(allowedSessionHost('claude', 'https://api.claude.ai/usage')).toBe(
      'api.claude.ai',
    );
    expect(
      allowedSessionHost('claude', 'https://claude.ai.evil.test'),
    ).toBeNull();
    expect(allowedSessionHost('claude', 'http://claude.ai/x')).toBeNull();
  });

  it('allows the social OAuth hosts each console actually redirects to', () => {
    // Command Code offers GitHub, Google, Discord, Apple and email sign-in.
    expect(
      allowedSessionHost(
        'command-code',
        'https://github.com/login/oauth/authorize?client_id=x',
      ),
    ).toBe('github.com');
    expect(
      allowedSessionHost(
        'command-code',
        'https://accounts.google.com/o/oauth2/auth',
      ),
    ).toBe('accounts.google.com');
    expect(
      allowedSessionHost(
        'command-code',
        'https://discord.com/oauth2/authorize',
      ),
    ).toBe('discord.com');
    expect(
      allowedSessionHost(
        'command-code',
        'https://appleid.apple.com/auth/authorize',
      ),
    ).toBe('appleid.apple.com');

    // OpenCode Console signs in with GitHub or Google.
    expect(
      allowedSessionHost(
        'opencode-go',
        'https://github.com/login/oauth/authorize',
      ),
    ).toBe('github.com');
    expect(
      allowedSessionHost(
        'opencode-go',
        'https://accounts.google.com/o/oauth2/auth',
      ),
    ).toBe('accounts.google.com');

    // ChatGPT also supports Microsoft accounts.
    expect(
      allowedSessionHost(
        'codex',
        'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
      ),
    ).toBe('login.microsoftonline.com');

    // The extra hosts stay scoped to the provider that needs them.
    expect(allowedSessionHost('claude', 'https://github.com/login')).toBeNull();
    expect(
      allowedSessionHost('opencode-go', 'https://discord.com/oauth2/authorize'),
    ).toBeNull();
    expect(
      allowedSessionHost('command-code', 'https://evil.test/github'),
    ).toBeNull();
  });
});

describe('session persistence', () => {
  it('connects GitHub from the owner Included usage layout and reloads its credit counts without a reset date', async () => {
    const db = await createMigratedTestDatabase();
    const keyMap = SESSION_PROVIDERS['github-copilot'].keyMap;
    const windows = toDomainWindows(
      parseUsageText(
        'Usage\nIncluded usage\nNo usage yet\n0 / 200 AI credits\nAdditional usage\n$0.00 / $0 budget',
        keyMap,
      ),
      keyMap,
      NOW,
    );
    let id = 0;
    const saved = await saveSessionSnapshot({
      db,
      providerId: 'github-copilot',
      displayName: 'GitHub Copilot',
      windows,
      fetchedAt: NOW.toISOString(),
      now: NOW,
      nextId: () => `github-${++id}`,
    });
    const latest = await latestByConnection(db);
    const connection = await getConnection(db, saved.connectionId);
    const view = buildProviderViews({
      descriptors: listProviderDescriptors(),
      connections: [connection!],
      latest,
      now: NOW,
    }).find((item) => item.id === 'github-copilot')!;
    expect(connection?.status).toBe('connected');
    expect(view.windows).toHaveLength(1);
    expect(view.windows[0]).toMatchObject({
      used: 0,
      limit: 200,
      unit: 'credits',
      percent: 0,
    });
    expect(view.windows[0].resetsText).toBeUndefined();
  });
  it.each([
    [
      'claude',
      'Current session\n24% used\nResets Fri at 10:00 AM\nWeekly limits\nAll models\n24% used\nResets Sat at 10:00 AM',
    ],
    [
      'codex',
      '5 hour usage limit\n0% remaining\nResets Oct 1, 2026 10:00 AM\nWeekly usage limit\n67% remaining\nResets Oct 5, 2026 5:00 AM\nWorkspace monthly credit limit\n62% remaining\nResets Nov 1, 2026 5:00 AM378 of 1,000 credits used',
    ],
    [
      'command-code',
      '5-HOUR LIMIT\n0%\nResets on Oct 1\nWEEKLY LIMIT\n0%\nResets on Oct 5\nMONTHLY LIMIT\n79%\nResets on Nov 1',
    ],
    ['github-copilot', 'Included credits\n0 / 200 AI credits\nResets on Nov 1'],
  ] as const)(
    'retains %s provider reset labels through live save, database reload and dashboard mapping',
    async (providerId, text) => {
      const db = await createMigratedTestDatabase();
      const keyMap = SESSION_PROVIDERS[providerId].keyMap;
      const windows = toDomainWindows(
        parseUsageText(text, keyMap),
        keyMap,
        NOW,
      );
      expect(windows.length).toBeGreaterThan(0);
      expect(windows.every((window) => !!window.resetsSourceText)).toBe(true);
      let id = 0;
      const saved = await saveSessionSnapshot({
        db,
        providerId,
        displayName: providerId,
        windows,
        fetchedAt: NOW.toISOString(),
        now: NOW,
        nextId: () => `reset-${++id}`,
      });
      const latest = await latestByConnection(db);
      const reloaded = latest.get(saved.connectionId);
      const expected = Object.fromEntries(
        windows.map((window) => [window.externalKey, window.resetsSourceText]),
      );
      expect(
        Object.fromEntries(
          reloaded!.windows.map((window) => [
            window.externalKey,
            window.resetsSourceText,
          ]),
        ),
      ).toEqual(expected);
      const connection = await getConnection(db, saved.connectionId);
      const views = buildProviderViews({
        descriptors: listProviderDescriptors(),
        connections: [connection!],
        latest,
        now: NOW,
      });
      expect(
        Object.fromEntries(
          views
            .find((view) => view.id === providerId)!
            .windows.map((window) => [window.externalKey, window.resetsText]),
        ),
      ).toEqual(expected);
    },
  );
  it('records the measured trigger and elapsed capture time, leaving unmeasured durations unknown', async () => {
    const db = await createMigratedTestDatabase();
    let id = 0;
    const input = {
      db,
      providerId: 'claude' as const,
      displayName: 'Claude',
      windows: [],
      fetchedAt: NOW.toISOString(),
      now: NOW,
      nextId: () => `timing-${++id}`,
    };
    await saveSessionSnapshot({
      ...input,
      trigger: 'foreground',
      startedAt: new Date(NOW.getTime() - 1234),
    });
    await saveSessionSnapshot(input);
    const attempts = await db.all<{
      trigger: string;
      duration_ms: number | null;
    }>('SELECT trigger,duration_ms FROM refresh_attempts ORDER BY id');
    expect(attempts).toEqual([
      { trigger: 'foreground', duration_ms: 1234 },
      { trigger: 'manual', duration_ms: null },
    ]);
  });
  it('rolls back connection freshness and attempts when snapshot persistence fails', async () => {
    const db = await createMigratedTestDatabase();
    let counter = 0;
    const input = {
      db,
      providerId: 'claude' as const,
      displayName: 'Claude',
      windows: [],
      fetchedAt: NOW.toISOString(),
      now: NOW,
      nextId: () => `rollback-${++counter}`,
    };
    await saveSessionSnapshot(input);
    const before = await getConnection(db, 'session-claude');
    // Reject the snapshot after connection and attempt writes have executed.
    await db.exec(`CREATE TRIGGER reject_snapshot BEFORE INSERT ON usage_snapshots
      BEGIN SELECT RAISE(ABORT, 'injected persistence failure'); END`);
    await expect(
      saveSessionSnapshot({
        ...input,
        fetchedAt: '2026-09-29T00:00:00Z',
        now: new Date('2026-09-29T00:00:00Z'),
      }),
    ).rejects.toThrow('injected persistence failure');
    expect(await getConnection(db, 'session-claude')).toEqual(before);
    expect(
      await db.first<{ count: number }>(
        'SELECT count(*) AS count FROM refresh_attempts',
      ),
    ).toEqual({ count: 1 });
    expect(
      (await latestByConnection(db)).get('session-claude')?.fetchedAt,
    ).toBe(NOW.toISOString());
    await db.exec('DROP TRIGGER reject_snapshot');
    await saveSessionSnapshot({ ...input, providerId: 'codex' });
    expect((await latestByConnection(db)).size).toBe(2);
  });
  it('persists parallel provider completions without overlapping shared SQLite transactions', async () => {
    const db = await createMigratedTestDatabase();
    let counter = 0;
    const windows = extractUsageWindows(
      [
        response('https://claude.ai/api/usage', {
          five_hour: { utilization: 42 },
        }),
      ],
      claudeKeyMap,
    ).windows;
    await Promise.all(
      ['claude', 'codex', 'command-code', 'gemini-cli'].map((providerId) =>
        saveSessionSnapshot({
          db,
          providerId: providerId as
            'claude' | 'codex' | 'command-code' | 'gemini-cli',
          displayName: providerId,
          windows,
          fetchedAt: NOW.toISOString(),
          now: NOW,
          nextId: () => `parallel-${++counter}`,
        }),
      ),
    );
    expect((await latestByConnection(db)).size).toBe(4);
  });
  it('writes a web-session connection and its windows', async () => {
    const db = await createMigratedTestDatabase();
    const extracted = extractUsageWindows(
      [
        response('https://claude.ai/api/usage', {
          five_hour: { utilization: 42 },
        }),
      ],
      claudeKeyMap,
    );
    let counter = 0;
    const result = await saveSessionSnapshot({
      db,
      providerId: 'claude',
      displayName: 'Claude web session',
      windows: extracted.windows,
      fetchedAt: NOW.toISOString(),
      now: NOW,
      nextId: () => `id-${(counter += 1)}`,
    });

    expect(result.windowCount).toBe(1);
    const connection = await getConnection(db, 'session-claude');
    expect(connection?.authMode).toBe('web-session');
    expect(connection?.credentialRef).toBeNull();
    const snapshot = (await latestByConnection(db)).get('session-claude');
    expect(snapshot?.source).toBe('live');
    expect(snapshot?.windows[0].usedDecimal).toBe('42');
  });
});
