export type ThresholdPreset = {
  percent: number;
  label: string;
};

export type ResetPreset = {
  minutes: number;
  label: string;
};

/** Written out so both the sheet and tests share the same curated list. */
export const THRESHOLD_PRESETS: readonly ThresholdPreset[] = [
  { percent: 50, label: 'Half used' },
  { percent: 70, label: 'Notice' },
  { percent: 80, label: 'High usage' },
  { percent: 90, label: 'Almost out' },
  { percent: 95, label: 'Critical' },
  { percent: 100, label: 'At limit' },
];

export const RESET_PRESETS: readonly ResetPreset[] = [
  { minutes: 5, label: '5 minutes' },
  { minutes: 15, label: '15 minutes' },
  { minutes: 30, label: '30 minutes' },
  { minutes: 60, label: '1 hour' },
  { minutes: 120, label: '2 hours' },
  { minutes: 360, label: '6 hours' },
];

export function thresholdPresetLabel(preset: ThresholdPreset): string {
  return `${preset.percent}% · ${preset.label}`;
}

export function resetPresetLabel(preset: ResetPreset): string {
  return preset.label;
}
