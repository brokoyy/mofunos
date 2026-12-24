import type { ZapReceiptRecord } from '../types/mofunos';
import { buildSlotKey, getFeedSlotForHour, getJstHour } from '../constants/schedule';
import { buildPetAddress } from './petEvent';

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

function parseZapRequest(tags: string[][]): {
  senderPubkey?: string;
  aTag?: string;
} {
  const descTag = tags.find((t) => t[0] === 'description')?.[1];
  if (!descTag) return {};
  try {
    const req = JSON.parse(descTag) as {
      pubkey?: string;
      tags?: string[][];
    };
    const aTag = req.tags?.find((t) => t[0] === 'a')?.[1];
    return { senderPubkey: req.pubkey, aTag };
  } catch {
    return {};
  }
}

export function filterZapReceiptsForPet(
  events: RawZapReceiptEvent[],
  ownerPubkey: string,
  dTag: string,
  operatorPubkey?: string,
): RawZapReceiptEvent[] {
  const expectedAddress = buildPetAddress(ownerPubkey, dTag);

  return events.filter((ev) => {
    const directATag = ev.tags.find((t) => t[0] === 'a')?.[1];
    const { aTag: reqATag } = parseZapRequest(ev.tags);
    const targetAddress = directATag ?? reqATag;

    if (targetAddress) {
      return targetAddress === expectedAddress;
    }

    // 運営宛Zapのフォールバック（aタグが無いクライアント向け）
    const pTag = ev.tags.find((t) => t[0] === 'p')?.[1];
    return pTag === ownerPubkey || (operatorPubkey ? pTag === operatorPubkey : false);
  });
}

export function classifyZapReceiptsBySlot(
  events: RawZapReceiptEvent[],
): {
  acceptedZaps: ZapReceiptRecord[];
  overflowZaps: ZapReceiptRecord[];
  ignoredOutOfSlotCount: number;
} {
  const sorted = [...events].sort((a, b) => a.created_at - b.created_at);
  const seenSlots = new Set<string>();
  const acceptedZaps: ZapReceiptRecord[] = [];
  const overflowZaps: ZapReceiptRecord[] = [];
  let ignoredOutOfSlotCount = 0;

  for (const ev of sorted) {
    const date = new Date(ev.created_at * 1000);
    const slot = getFeedSlotForHour(getJstHour(date));

    if (!slot) {
      ignoredOutOfSlotCount += 1;
      continue;
    }

    const slotKey = buildSlotKey(slot, date);
    const bolt11 = ev.tags.find((t) => t[0] === 'bolt11')?.[1] ?? '';
    const { senderPubkey } = parseZapRequest(ev.tags);

    const record: ZapReceiptRecord = {
      id: ev.id,
      senderPubkey,
      amountSats: extractAmountSatsFromBolt11(bolt11),
      createdAt: ev.created_at,
      slotKey,
    };

    if (!seenSlots.has(slotKey)) {
      seenSlots.add(slotKey);
      acceptedZaps.push(record);
    } else {
      overflowZaps.push(record);
    }
  }

  return { acceptedZaps, overflowZaps, ignoredOutOfSlotCount };
}
