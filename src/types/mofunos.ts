export type SpeciesId =
  | 'bunny'
  | 'cat'
  | 'bear'
  | 'dog'
  | 'bird'
  | 'penguin'
  | 'ghost'
  | 'sheep';

export type ColorId =
  | 'blue'
  | 'pink'
  | 'apricot'
  | 'cream'
  | 'mint'
  | 'lavender'
  | 'white'
  | 'cocoa';

export type GrowthStage = 'egg' | 'baby' | 'kids';

export type FeedSlotKey = 'am' | 'pm';
export type TimeBand = 'morning' | 'afternoon' | 'evening' | 'night';

export type HeadAccessoryId =
  | 'crown'
  | 'ribbon'
  | 'sprout'
  | 'flower'
  | 'star'
  | 'beret'
  | 'halo'
  | 'strawberry'
  | 'headphones'
  | 'party-hat';

export type AroundAccessoryId =
  | 'hearts'
  | 'notes'
  | 'bolt'
  | 'butterfly'
  | 'bubbles'
  | 'sparkles'
  | 'clover'
  | 'clouds'
  | 'sakura'
  | 'fireflies';

export interface EquippedAccessories {
  head: HeadAccessoryId | null;
  around: AroundAccessoryId | null;
}

export interface PetStatePayload {
  version: 1;
  name: string;
  species: SpeciesId;
  color: ColorId;
  /** 内部整数管理: ふつう=2, スペシャル=3 (表示時は /2 で 1.0 / 1.5) */
  normalFeedUnits: number;
  /** 枠ごとの「ふつうのごはん」記録（例: "2026-12-24_am"） */
  fedSlots: string[];
  accessories: EquippedAccessories;
  createdAt: number;
}

export interface ZapReceiptRecord {
  id: string;
  senderPubkey?: string;
  amountSats: number;
  createdAt: number;
  slotKey: string; // "YYYY-MM-DD_am" or "YYYY-MM-DD_pm"
}

export interface PetRecord {
  pubkey: string;
  dTag: string;
  eventId: string;
  updatedAt: number;
  payload: PetStatePayload;
  /** Zapレシートから枠ごとに先着1件だけ採用した記録 */
  acceptedZaps: ZapReceiptRecord[];
  /** 枠が埋まった後の追加Zap（お祝いログ・キラキラ演出用） */
  overflowZaps: ZapReceiptRecord[];
  /** 内部整数合計（normalFeedUnits + acceptedZaps.length * 3） */
  totalUnits: number;
  stage: GrowthStage;
  /** 現在の食事枠（6-12時 / 18-24時）でスペシャルごはん済みか */
  isSparklingNow: boolean;
  /** 累計スペシャルごはん回数（アクセ解放判定用） */
  specialCount: number;
}
