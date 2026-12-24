import type { AroundAccessoryId, HeadAccessoryId } from '../types/mofunos';

export interface AccessoryMeta<T extends string> {
  id: T;
  slot: 'head' | 'around';
  label: string;
  unlockSpecialCount: number;
  filePath: string;
}

export const HEAD_ACCESSORIES: AccessoryMeta<HeadAccessoryId>[] = [
  { id: 'crown', slot: 'head', label: 'おうかん', unlockSpecialCount: 1, filePath: '/sprites/accessories/head/crown.png' },
  { id: 'ribbon', slot: 'head', label: 'りぼん', unlockSpecialCount: 1, filePath: '/sprites/accessories/head/ribbon.png' },
  { id: 'sprout', slot: 'head', label: 'ふたば', unlockSpecialCount: 2, filePath: '/sprites/accessories/head/sprout.png' },
  { id: 'flower', slot: 'head', label: 'おはな', unlockSpecialCount: 3, filePath: '/sprites/accessories/head/flower.png' },
  { id: 'star', slot: 'head', label: 'ほし', unlockSpecialCount: 5, filePath: '/sprites/accessories/head/star.png' },
  { id: 'beret', slot: 'head', label: 'べれーぼう', unlockSpecialCount: 8, filePath: '/sprites/accessories/head/beret.png' },
  { id: 'halo', slot: 'head', label: 'てんしのわ', unlockSpecialCount: 12, filePath: '/sprites/accessories/head/halo.png' },
  { id: 'strawberry', slot: 'head', label: 'いちご', unlockSpecialCount: 16, filePath: '/sprites/accessories/head/strawberry.png' },
  { id: 'headphones', slot: 'head', label: 'へっどほん', unlockSpecialCount: 20, filePath: '/sprites/accessories/head/headphones.png' },
  { id: 'party-hat', slot: 'head', label: 'ぱーてぃーぼう', unlockSpecialCount: 25, filePath: '/sprites/accessories/head/party-hat.png' },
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
