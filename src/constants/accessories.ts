import type { AroundAccessoryId, HeadAccessoryId } from '../types/mofunos';

export type HeadAnchorPresetId =
  | 'top_hat'
  | 'brow_right'
  | 'float_top'
  | 'sprout_top'
  | 'side_badge'
  | 'headphones_legacy';

export interface HeadAnchorStyle {
  /** キャラ幅に対する水平オフセット（中央=0, 右=+, 左=-） */
  offsetXRatio: number;
  /** キャラ高に対する垂直オフセット（上端基準で上=-, 下=+） */
  offsetYRatio: number;
  /** キャラ幅に対する表示スケール */
  scaleRatio: number;
  /** 回転角（deg） */
  rotateDeg?: number;
  /** 浮遊アニメ（halo / star 等）を付けるか */
  floatAnim?: boolean;
}

export const HEAD_ANCHOR_PRESETS: Record<HeadAnchorPresetId, HeadAnchorStyle> = {
  // ベレー・王冠・パーティー帽：頭頂部中央
  top_hat: {
    offsetXRatio: 0,
    offsetYRatio: -0.22,
    scaleRatio: 0.54,
    rotateDeg: 0,
    floatAnim: false,
  },
  // 花・リボン：おでこの右側
  brow_right: {
    offsetXRatio: 0.24,
    offsetYRatio: -0.16,
    scaleRatio: 0.34,
    rotateDeg: 10,
    floatAnim: false,
  },
  // 天使の輪・星：頭上で少し浮かせる
  float_top: {
    offsetXRatio: 0,
    offsetYRatio: -0.34,
    scaleRatio: 0.46,
    rotateDeg: 0,
    floatAnim: true,
  },
  // ふたば：頭頂部中央から生える位置
  sprout_top: {
    offsetXRatio: 0,
    offsetYRatio: -0.24,
    scaleRatio: 0.4,
    rotateDeg: 0,
    floatAnim: false,
  },
  // いちご：おでこ〜耳横のワンポイント
  side_badge: {
    offsetXRatio: 0.26,
    offsetYRatio: -0.18,
    scaleRatio: 0.32,
    rotateDeg: 8,
    floatAnim: false,
  },
  // 後で差し替え予定の暫定枠
  headphones_legacy: {
    offsetXRatio: 0,
    offsetYRatio: -0.04,
    scaleRatio: 0.88,
    rotateDeg: 0,
    floatAnim: false,
  },
};

export interface AccessoryMeta<T extends string> {
  id: T;
  slot: 'head' | 'around';
  label: string;
  unlockSpecialCount: number;
  filePath: string;
}

export interface HeadAccessoryMeta extends AccessoryMeta<HeadAccessoryId> {
  anchor: HeadAnchorPresetId;
  /** アイテム個別の微調整（必要なものだけ指定） */
  tuning?: Partial<HeadAnchorStyle>;
}

export const HEAD_ACCESSORIES: HeadAccessoryMeta[] = [
  {
    id: 'crown',
    slot: 'head',
    label: 'おうかん',
    unlockSpecialCount: 1,
    filePath: '/sprites/accessories/head/crown.png',
    anchor: 'top_hat',
  },
  {
    id: 'ribbon',
    slot: 'head',
    label: 'りぼん',
    unlockSpecialCount: 1,
    filePath: '/sprites/accessories/head/ribbon.png',
    anchor: 'brow_right',
    tuning: { scaleRatio: 0.38, rotateDeg: 12 },
  },
  {
    id: 'sprout',
    slot: 'head',
    label: 'ふたば',
    unlockSpecialCount: 2,
    filePath: '/sprites/accessories/head/sprout.png',
    anchor: 'sprout_top',
  },
  {
    id: 'flower',
    slot: 'head',
    label: 'おはな',
    unlockSpecialCount: 3,
    filePath: '/sprites/accessories/head/flower.png',
    anchor: 'brow_right',
    tuning: { scaleRatio: 0.32, rotateDeg: 6 },
  },
  {
    id: 'star',
    slot: 'head',
    label: 'ほし',
    unlockSpecialCount: 5,
    filePath: '/sprites/accessories/head/star.png',
    anchor: 'float_top',
    tuning: { scaleRatio: 0.42 },
  },
  {
    id: 'beret',
    slot: 'head',
    label: 'べれーぼう',
    unlockSpecialCount: 8,
    filePath: '/sprites/accessories/head/beret.png',
    anchor: 'top_hat',
    tuning: { scaleRatio: 0.58, offsetYRatio: -0.24 },
  },
  {
    id: 'halo',
    slot: 'head',
    label: 'てんしのわ',
    unlockSpecialCount: 12,
    filePath: '/sprites/accessories/head/halo.png',
    anchor: 'float_top',
    tuning: { scaleRatio: 0.5, offsetYRatio: -0.36 },
  },
  {
    id: 'strawberry',
    slot: 'head',
    label: 'いちご',
    unlockSpecialCount: 16,
    filePath: '/sprites/accessories/head/strawberry.png',
    anchor: 'side_badge',
  },
  {
    id: 'headphones',
    slot: 'head',
    label: 'へっどほん',
    unlockSpecialCount: 20,
    filePath: '/sprites/accessories/head/headphones.png',
    anchor: 'headphones_legacy',
  },
  {
    id: 'party-hat',
    slot: 'head',
    label: 'ぱーてぃーぼう',
    unlockSpecialCount: 25,
    filePath: '/sprites/accessories/head/party-hat.png',
    anchor: 'top_hat',
    tuning: { scaleRatio: 0.5, offsetYRatio: -0.3 },
  },
];

export const AROUND_ACCESSORIES: AccessoryMeta<AroundAccessoryId>[] = [
  { id: 'hearts', slot: 'around', label: 'はーと', unlockSpecialCount: 1, filePath: '/sprites/accessories/around/hearts.png' },
  { id: 'notes', slot: 'around', label: 'おんぷ', unlockSpecialCount: 2, filePath: '/sprites/accessories/around/notes.png' },
  { id: 'bolt', slot: 'around', label: 'いなずま', unlockSpecialCount: 3, filePath: '/sprites/accessories/around/bolt.png' },
  { id: 'butterfly', slot: 'around', label: 'ちょうちょ', unlockSpecialCount: 5, filePath: '/sprites/accessories/around/butterfly.png' },
  { id: 'bubbles', slot: 'around', label: 'しゃぼんだま', unlockSpecialCount: 8, filePath: '/sprites/accessories/around/bubbles.png' },
  { id: 'sparkles', slot: 'around', label: 'きらきら', unlockSpecialCount: 12, filePath: '/sprites/accessories/around/sparkles.png' },
  { id: 'clover', slot: 'around', label: 'くろーばー', unlockSpecialCount: 16, filePath: '/sprites/accessories/around/clover.png' },
  { id: 'clouds', slot: 'around', label: 'くも', unlockSpecialCount: 20, filePath: '/sprites/accessories/around/clouds.png' },
  { id: 'sakura', slot: 'around', label: 'さくら', unlockSpecialCount: 25, filePath: '/sprites/accessories/around/sakura.png' },
  { id: 'fireflies', slot: 'around', label: 'ほたるび', unlockSpecialCount: 30, filePath: '/sprites/accessories/around/fireflies.png' },
];

export function getHeadAccessoryStyle(id: HeadAccessoryId): HeadAnchorStyle {
  const meta = HEAD_ACCESSORIES.find((item) => item.id === id);
  if (!meta) return HEAD_ANCHOR_PRESETS.top_hat;
  return {
    ...HEAD_ANCHOR_PRESETS[meta.anchor],
    ...meta.tuning,
  };
}
