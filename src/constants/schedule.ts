import type { FeedSlotKey, GrowthStage, TimeBand } from '../types/mofunos';

/** 内部整数単位: ふつう=2 (1.0), スペシャル=3 (1.5) */
export const UNIT_NORMAL = 2;
export const UNIT_SPECIAL = 3;

/** 成長閾値（表示カウント: たまご→ベビー 14(=28), ベビー→キッズ 累計74(=148)） */
export const UNITS_EGG_TO_BABY = 14 * 2;
export const UNITS_BABY_TO_KIDS = 74 * 2;

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

function toJstParts(date: Date) {
  const jst = new Date(date.getTime() + JST_OFFSET_MS);
  return {
    year: jst.getUTCFullYear(),
    month: jst.getUTCMonth() + 1,
    day: jst.getUTCDate(),
    hour: jst.getUTCHours(),
    minute: jst.getUTCMinutes(),
    second: jst.getUTCSeconds(),
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function getJstDateString(date = new Date()): string {
  const p = toJstParts(date);
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)}`;
}

export function getJstHour(date = new Date()): number {
  return toJstParts(date).hour;
}

/** 6-12時は 'am'、18-24時は 'pm'、それ以外は null（枠外） */
export function getFeedSlotForHour(hour: number): FeedSlotKey | null {
  if (hour >= 6 && hour < 12) return 'am';
  if (hour >= 18 && hour < 24) return 'pm';
  return null;
}

export function getActiveFeedSlot(date = new Date()): FeedSlotKey | null {
  return getFeedSlotForHour(getJstHour(date));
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

export interface NextSlotInfo {
  slot: FeedSlotKey;
  label: string;
  remainingMs: number;
  formatted: string;
}

/** 枠外時の次のごはん枠までの残り時間を計算 */
export function getNextFeedSlotCountdown(date = new Date()): NextSlotInfo | null {
  if (getActiveFeedSlot(date) !== null) return null;

  const p = toJstParts(date);
  const jstNowMs = date.getTime() + JST_OFFSET_MS;
  const jstMidnightMs = Date.UTC(p.year, p.month - 1, p.day, 0, 0, 0, 0);

  let targetSlot: FeedSlotKey;
  let targetJstMs: number;

  if (p.hour < 6) {
    targetSlot = 'am';
    targetJstMs = jstMidnightMs + 6 * 60 * 60 * 1000;
  } else if (p.hour < 18) {
    targetSlot = 'pm';
    targetJstMs = jstMidnightMs + 18 * 60 * 60 * 1000;
  } else {
    targetSlot = 'am';
    targetJstMs = jstMidnightMs + 30 * 60 * 60 * 1000;
  }

  const remainingMs = Math.max(0, targetJstMs - jstNowMs);
  const totalSec = Math.floor(remainingMs / 1000);
  const hh = Math.floor(totalSec / 3600);
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;

  return {
    slot: targetSlot,
    label: targetSlot === 'am' ? 'あさごはん枠（6:00）' : 'よるごはん枠（18:00）',
    remainingMs,
    formatted: `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`,
  };
}

/** 次の食事枠までの「現在キラキラ有効枠キー」を返す */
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
