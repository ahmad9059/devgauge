import { describe, expect, it } from 'vitest';

import {
  extractRawWindows,
  toDomainWindows,
} from '@/services/web-session/usage-extract';
import { SESSION_PROVIDERS } from '@/services/web-session/session-config';
import { parseUsageText } from '@/services/web-session/usage-text';

const codex = SESSION_PROVIDERS.codex.keyMap;
const github = SESSION_PROVIDERS['github-copilot'].keyMap;

describe('updated Codex layout and malformed page values', () => {
  it('recognizes left wording, compact resets and excludes history percentages', () => {
    const result = parseUsageText(
      '5-hour usage limit\n60\n%\nleft\nResets in 2h37m\nWeekly usage limit\n57% left\nResets Oct 7, 2026 12:00 AM\nUsage history\n99% used',
      codex,
    );
    expect(result.map((window) => window.usedPercent)).toEqual([40, 43]);
    expect(
      toDomainWindows(result, codex, new Date('2026-10-05T00:00:00Z'))[0]
        .resetsAt,
    ).toBe('2026-10-05T02:37:00.000Z');
  });
  it.each([
    '-5% left',
    '101% left',
    '+5% left',
    '1e3% used',
    'NaN% left',
    'Infinity% used',
  ])('rejects invalid quota %s', (value) => {
    expect(parseUsageText(`Weekly usage limit\n${value}`, codex)).toEqual([]);
  });
  it('preserves explicit used qualifiers and decimal comma percentages', () => {
    expect(
      parseUsageText('Weekly usage limit\nUsed: 40,5%', codex)[0].usedPercent,
    ).toBe(40.5);
  });
});

describe('remaining vs used', () => {
  it('inverts remaining-percent payloads (Codex)', () => {
    const raw = extractRawWindows(
      [
        {
          url: 'https://chatgpt.com/backend-api/usage',
          body: JSON.stringify({
            primary: {
              remaining_percent: 100,
              resets_at: '2026-09-29T05:00:00.000Z',
            },
            secondary: { remaining_percent: 99 },
          }),
        },
      ],
      codex,
    );
    const windows = toDomainWindows(raw, codex);
    const fiveHour = windows.find((w) => w.label === '5-hour window');
    const weekly = windows.find((w) => w.label === 'Weekly');
    expect(fiveHour?.used).toBe('0');
    expect(weekly?.used).toBe('1');
    expect(fiveHour?.resetsAt).toBe('2026-09-29T05:00:00.000Z');
  });

  it('keeps explicit Codex API used percentages and preserves timestamp resets', () => {
    const raw = extractRawWindows(
      [
        {
          url: 'https://chatgpt.com/backend-api/usage',
          body: JSON.stringify({
            primary_window: { used_percent: 23, reset_at: 1_791_234_567 },
            secondary_window: { used_percent: 13, reset_at: 1_791_567_890 },
          }),
        },
      ],
      codex,
    );
    const windows = toDomainWindows(raw, codex);
    expect(windows.find((w) => w.label === '5-hour window')?.used).toBe('23');
    expect(windows.find((w) => w.label === 'Weekly')?.used).toBe('13');
    expect(windows.find((w) => w.label === '5-hour window')?.resetsAt).toBe(
      '2026-10-05T21:09:27.000Z',
    );
  });

  it('keeps used-percent payloads (Claude utilization)', () => {
    const raw = extractRawWindows(
      [
        {
          url: 'x',
          body: JSON.stringify({ five_hour: { utilization: 42 } }),
        },
      ],
      SESSION_PROVIDERS.claude.keyMap,
    );
    expect(toDomainWindows(raw, SESSION_PROVIDERS.claude.keyMap)[0].used).toBe(
      '42',
    );
  });
});

describe('page text parsing', () => {
  it('reads GitHub Included usage without mixing Additional usage or feature settings into its quota', () => {
    const text =
      'GitHub Copilot\nUsage\nIncluded usage\nNo usage yet\n0 / 200 AI credits\nAdditional usage\n$0.00 / $0 budget\nNo usage yet\n50%\nFeatures\nCopilot cloud agent\nEnabled';
    const windows = toDomainWindows(parseUsageText(text, github), github);
    expect(windows).toHaveLength(1);
    expect(windows[0]).toMatchObject({
      used: '0',
      limit: '200',
      unit: 'credits',
      utilization: 0,
      resetsAt: null,
      resetsSourceText: null,
    });
  });
  it('keeps reset durations and credit values inside their existing section', () => {
    const claude = SESSION_PROVIDERS.claude.keyMap;
    const raw = parseUsageText(
      'Weekly limits\n24% used\nResets in 5 hours',
      claude,
    );
    expect(raw).toEqual([
      { key: 'seven_day', usedPercent: 24, resetsAt: 'in 5 hours' },
    ]);
    const credits = parseUsageText(
      'Included credits\n0% used\nResets on Nov 1\n0 of 200 AI credits used',
      github,
    );
    expect(credits).toHaveLength(1);
    expect(credits[0]).toMatchObject({
      key: 'credits',
      resetsAt: 'on Nov 1',
      used: 0,
      limit: 200,
    });
  });
  it('captures Codex workspace monthly credits and reset text alongside its main windows', () => {
    const text = [
      '5 hour usage limit',
      '0% remaining',
      'Weekly usage limit',
      '67% remaining',
      'Workspace monthly credit limit',
      '62% remaining',
      'Resets Nov 1, 2026 5:00 AM378 of 1,000 credits used',
    ].join('\n');
    const windows = toDomainWindows(parseUsageText(text, codex), codex);
    expect(windows.map((w) => w.kind)).toEqual([
      'rolling',
      'weekly',
      'monthly',
    ]);
    const monthly = windows.find((w) => w.kind === 'monthly');
    expect(monthly).toMatchObject({
      used: '378',
      limit: '1000',
      unit: 'credits',
      utilization: 0.378,
      resetsSourceText: 'Nov 1, 2026 5:00 AM',
      resetsAt: null,
    });
  });
  it('shows Codex monthly percentages when exact credit counts are absent without inventing a workspace bar', () => {
    const monthly = toDomainWindows(
      parseUsageText('Workspace monthly credit limit\n62% remaining', codex),
      codex,
    )[0];
    expect(monthly).toMatchObject({
      used: '38',
      limit: '100',
      unit: 'percent',
    });
    expect(
      parseUsageText(
        '5 hour usage limit\n62% remaining\nWeekly usage limit\n67% remaining',
        codex,
      ),
    ).toHaveLength(2);
  });
  it('reads Claude reset labels before percentages without mixing session and weekly limits', () => {
    const keyMap = SESSION_PROVIDERS.claude.keyMap;
    const text = [
      'Current session',
      'Resets in 2 hr 30 min',
      '24% used',
      'Weekly limits',
      'All models',
      'Resets Fri at 10:00 AM',
      '24% used',
      'Sonnet only',
      'Resets Sat at 9:00 AM',
      '12% used',
    ].join('\n');
    const windows = toDomainWindows(
      parseUsageText(text, keyMap),
      keyMap,
      new Date('2026-10-01T05:00:00Z'),
    );
    expect(windows.find((w) => w.kind === 'rolling')?.resetsAt).toBe(
      '2026-10-01T07:30:00.000Z',
    );
    expect(windows.find((w) => w.label === 'Weekly')?.resetsSourceText).toBe(
      'Fri at 10:00 AM',
    );
    expect(
      windows.find((w) => w.label === 'Weekly (Sonnet)')?.resetsSourceText,
    ).toBe('Sat at 9:00 AM');
    expect(
      windows.find((w) => w.label === 'Weekly (Sonnet)')?.resetsAt,
    ).toBeNull();
  });
  it('does not attach a new section reset to the preceding quota without a reset', () => {
    const keyMap = SESSION_PROVIDERS.claude.keyMap;
    const raw = parseUsageText(
      'Current session\n24% used\nWeekly limits\nResets in 2 days\n24% used',
      keyMap,
    );
    expect(raw.map((w) => w.resetsAt)).toEqual([null, 'in 2 days']);
  });
  it('treats bare Codex page values as remaining without double-inverting explicit qualifiers', () => {
    for (const suffix of ['', ' remaining', '\nremaining']) {
      const text = `5 hour usage limit\n100%${suffix}\nWeekly usage limit\n86%${suffix}`;
      const windows = toDomainWindows(parseUsageText(text, codex), codex);
      expect(windows.find((w) => w.kind === 'rolling')?.used).toBe('0');
      expect(windows.find((w) => w.kind === 'weekly')?.used).toBe('14');
    }
    expect(
      parseUsageText('Weekly usage limit\n14% used', codex)[0].usedPercent,
    ).toBe(14);
  });
  it('reads remaining percentages under section headings (Codex)', () => {
    const text = [
      '5 hour usage limit',
      '100% remaining',
      'Resets Oct 5, 2026 9:02 PM',
      'Weekly usage limit',
      '99% remaining',
      'Resets in 2 days',
    ].join('\n');
    const raw = parseUsageText(text, codex);
    const windows = toDomainWindows(raw, codex);
    expect(windows.find((w) => w.label === '5-hour window')?.used).toBe('0');
    expect(windows.find((w) => w.label === 'Weekly')?.used).toBe('1');
  });

  it('inverts Codex remaining values split across text nodes', () => {
    const text = ['Weekly usage limit', '89%', 'remaining'].join('\n');
    const windows = toDomainWindows(parseUsageText(text, codex), codex);
    expect(windows.find((w) => w.label === 'Weekly')?.used).toBe('11');
  });

  it('keeps Codex absolute reset dates for both quota windows', () => {
    const text = [
      '5 hour usage limit',
      '42% remaining',
      'Resets Oct 1, 2026 12:29 AM',
      'Weekly usage limit',
      '89% remaining',
      'Resets Oct 5, 2026 9:02 PM',
    ].join('\n');
    const windows = toDomainWindows(parseUsageText(text, codex), codex);
    expect(
      windows.find((w) => w.label === '5-hour window')?.resetsSourceText,
    ).toBe('Oct 1, 2026 12:29 AM');
    expect(windows.find((w) => w.label === 'Weekly')?.resetsSourceText).toBe(
      'Oct 5, 2026 9:02 PM',
    );
  });

  it('reads Codex reset labels split from their date values', () => {
    const text = [
      '5 hour usage limit',
      '42% remaining',
      'Resets',
      'Oct 1, 2026 12:29 AM',
      'Weekly usage limit',
      '88%',
      'remaining',
      'Resets',
      'Oct 5, 2026 9:02 PM',
    ].join('\n');
    const windows = toDomainWindows(parseUsageText(text, codex), codex);
    expect(windows.find((w) => w.label === '5-hour window')?.used).toBe('58');
    expect(
      windows.find((w) => w.label === '5-hour window')?.resetsSourceText,
    ).toBe('Oct 1, 2026 12:29 AM');
    expect(windows.find((w) => w.label === 'Weekly')?.used).toBe('12');
    expect(windows.find((w) => w.label === 'Weekly')?.resetsSourceText).toBe(
      'Oct 5, 2026 9:02 PM',
    );
  });

  it('reads included credits fractions (GitHub)', () => {
    const text = [
      'Included credits',
      '23 / 200 AI credits',
      'Resets in 2 days',
    ].join('\n');
    const raw = parseUsageText(text, github);
    const windows = toDomainWindows(raw, github);
    expect(windows[0]?.used).toBe('23');
    expect(windows[0]?.unit).toBe('credits');
    expect(windows[0]?.limit).toBe('200');
    expect(windows[0]?.utilization).toBe(0.115);
    expect(windows[0]?.resetsAt).toBeNull();
    expect(windows[0]?.resetsSourceText).toBe('in 2 days');
  });

  it('reads bare percentages under headings (Command Code)', () => {
    const keyMap = SESSION_PROVIDERS['command-code'].keyMap;
    const text = [
      '5-HOUR LIMIT',
      '1%',
      'Resets in 4h 41m',
      'WEEKLY LIMIT',
      '89%',
      'Resets in 1d',
      'MONTHLY LIMIT',
      '78%',
      'Resets on Oct 15',
    ].join('\n');
    const windows = toDomainWindows(parseUsageText(text, keyMap), keyMap);
    const byLabel = Object.fromEntries(windows.map((w) => [w.label, w.used]));
    expect(byLabel['5-hour window']).toBe('1');
    expect(byLabel['Weekly']).toBe('89');
    expect(byLabel['Monthly']).toBe('78');
  });

  it('keeps the real monthly limit when an analytics table follows it', () => {
    // Live Command Code page: the model table's "<0.1%" share used to
    // overwrite the 24% monthly limit because both sat under the same heading.
    const keyMap = SESSION_PROVIDERS['command-code'].keyMap;
    const text = [
      'USAGE LIMITS',
      '5-HOUR LIMIT',
      '1%',
      'Resets in 2h 30m',
      'WEEKLY LIMIT',
      '2%',
      'Resets in 2d',
      'MONTHLY LIMIT',
      '24%',
      'Resets on Dec 13',
      '//',
      'Usage breakdown',
      'CURRENT BILLING MONTH',
      'MODEL / TOOL\tREQUESTS\tTOKENS\tSHARE OF USAGE',
      'MODELS',
      'GLM-5.3\t120\t28.7M\t<0.1%',
    ].join('\n');
    const windows = toDomainWindows(parseUsageText(text, keyMap), keyMap);
    const byLabel = Object.fromEntries(windows.map((w) => [w.label, w.used]));
    expect(byLabel['Monthly']).toBe('24');
    expect(windows.find((w) => w.label === 'Monthly')?.resetsSourceText).toBe(
      'on Dec 13',
    );
  });

  it('reads Codex spend_control as the monthly credit allowance', () => {
    const body = JSON.stringify({
      rate_limit: {
        primary_window: { used_percent: 23, reset_at: 1796328914 },
        secondary_window: { used_percent: 17, reset_at: 1796897565 },
      },
      spend_control: {
        individual_limit: {
          unit: 'credit',
          limit: '200',
          used: '0.0',
          reset_after_seconds: 2440148,
          reset_at: 1798761600,
        },
      },
    });
    const windows = toDomainWindows(
      extractRawWindows(
        [{ url: 'https://chatgpt.com/backend-api/wham/usage', body }],
        codex,
      ),
      codex,
      new Date('2026-12-03T18:00:00Z'),
    );
    const monthly = windows.find(
      (window) => window.label === 'Monthly credits',
    );
    expect(monthly?.used).toBe('0');
    expect(monthly?.limit).toBe('200');
    expect(monthly?.unit).toBe('credits');
    expect(monthly?.resetsAt).toBe('2027-01-01T00:00:00.000Z');
  });
});
