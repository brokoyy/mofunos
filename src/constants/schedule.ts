import type { FeedSlotKey, GrowthStage, TimeBand } from '../types/mofunos';

/** 内部整数単位: ふつう=2 (1.0), スペシャル=3 (1.5) */
export const UNIT_NORMAL = 2;
export const UNIT_SPECIAL = 3;

/** 成長閾値（表示カウント: たまご→ベビー 14(=28), ベビー→キッズ 累計74(=148)） */
export const UNITS_EGG_TO_BABY = 14 * 2;
export const UNITS_BABY_TO_KIDS = 74 * 2;

export function getJstDateString(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const y = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function getJstHour(date = new Date()): number {
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    hour12: false,
  }).format(date);
  return Number(hourStr);
}

export function getActiveFeedSlot(date = new Date()): FeedSlotKey | null {
  const hour = getJstHour(date);
  if (hour >= 6 && hour < 12) return 'am';
  if (hour >= 18 && hour < 24) return 'pm';
  return null;
}

export function getTimeBand(date = new Date()): TimeBand {
  const hour = getJstHour(date);
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 24) return 'evening';
  return 'night';
}

export function buildSlotKey(slot: FeedSlotKey, date = new Date()): string {
  return `${getJstDateString(date)}_${slot}`;
}

export function getCurrentSlotKey(date = new Date()): string | null {
  const slot = getActiveFeedSlot(date);
  return slot ? buildSlotKey(slot, date) : null;
}

/** 次の食事枠までの「現在キラキラ有効枠キー」を返す（6-12時はam、12-18時もam枠の余韻、18-24時はpm、0-6時は前日pm枠の余韻） */
export function getSparkleWindowSlotKey(date = new Date()): string {
  const hour = getJstHour(date);
  const today = getJstDateString(date);
  if (hour >= 6 && hour < 18) return `${today}_am`;
  if (hour >= 18) return `${today}_pm`;

  const prev = new Date(date.getTime() - 24 * 60 * 60 * 1000);
  return `${getJstDateString(prev)}_pm`;
}

export function calcGrowthStage(totalUnits: number): GrowthStage {
  if (totalUnits < UNITS_EGG_TO_BABY) return 'egg';
  if (totalUnits < UNITS_BABY_TO_KIDS) return 'baby';
  return 'kids';
}

export function formatUnitsAsCount(totalUnits: number): string {
  const value = totalUnits / 2;
  return Number.isInteger(value) ? `${value}.0` : value.toFixed(1);
}
