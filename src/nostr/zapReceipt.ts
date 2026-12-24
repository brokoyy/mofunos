import type { ZapReceiptRecord } from '../types/mofunos';
import { buildSlotKey, getJstDateString, getJstHour } from '../constants/schedule';

export interface RawZapReceiptEvent {
  id: string;
  created_at: number;
  tags: string[][];
}

function extractAmountSatsFromBolt11(bolt11: string): number {
  const match = bolt11.toLowerCase().match(/^lnbc(\d+)([munp])?/);
  if (!match) return 0;
  const num = Number(match[1]);
  const unit = match[2];
  if (unit === 'm') return Math.round(num * 100_000);
  if (unit === 'u') return Math.round(num * 100);
  if (unit === 'n') return Math.round(num * 0.1);
  if (unit === 'p') return Math.round(num * 0.0001);
  return num * 100_000_000;
}

function extractSenderPubkey(tags: string[][]): string | undefined {
  const descTag = tags.find((t) => t[0] === 'description')?.[1];
  if (!descTag) return undefined;
  try {
    const zapRequest = JSON.parse(descTag) as { pubkey?: string };
    return zapRequest.pubkey;
  } catch {
    return undefined;
  }
}

export function classifyZapReceiptsBySlot(
  events: RawZapReceiptEvent[],
): { acceptedZaps: ZapReceiptRecord[]; overflowZaps: ZapReceiptRecord[] } {
  const sorted = [...events].sort((a, b) => a.created_at - b.created_at);
  const seenSlots = new Set<string>();
  const acceptedZaps: ZapReceiptRecord[] = [];
  const overflowZaps: ZapReceiptRecord[] = [];

  for (const ev of sorted) {
    const date = new Date(ev.created_at * 1000);
    const hour = getJstHour(date);
    // 6-12時はam枠、18-24時はpm枠。時間外着弾は直近枠に丸めるか必要に応じて除外
    const slot = hour < 12 ? 'am' : 'pm';
    const slotKey = `${getJstDateString(date)}_${slot === 'am' ? 'am' : 'pm'}`;
    const bolt11 = ev.tags.find((t) => t[0] === 'bolt11')?.[1] ?? '';
    const record: ZapReceiptRecord = {
      id: ev.id,
      senderPubkey: extractSenderPubkey(ev.tags),
      amountSats: extractAmountSatsFromBolt11(bolt11),
      createdAt: ev.created_at,
      slotKey: slotKey || buildSlotKey(slot, date),
    };

    if (!seenSlots.has(slotKey)) {
      seenSlots.add(slotKey);
      acceptedZaps.push(record);
    } else {
      overflowZaps.push(record);
    }
  }

  return { acceptedZaps, overflowZaps };
}
