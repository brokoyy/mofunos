import type { ColorId } from '../types/mofunos';

export interface ColorMeta {
  id: ColorId;
  label: string;
  swatchHex: string;
  eggHex: string;
}

export const COLOR_LIST: ColorMeta[] = [
  { id: 'blue', label: 'ソーダ', swatchHex: '#9FD8F6', eggHex: '#CBEBFC' },
  { id: 'pink', label: 'もも', swatchHex: '#F7B5C8', eggHex: '#FCDCE5' },
  { id: 'apricot', label: 'あんず', swatchHex: '#F8C59B', eggHex: '#FDE4CE' },
  { id: 'cream', label: 'くりーむ', swatchHex: '#F7E39C', eggHex: '#FCF2CE' },
  { id: 'mint', label: 'みんと', swatchHex: '#A7E3CA', eggHex: '#D5F4E7' },
  { id: 'lavender', label: 'らべんだー', swatchHex: '#C5B8F5', eggHex: '#E3DDFB' },
  { id: 'white', label: 'わたぐも', swatchHex: '#EEF2F7', eggHex: '#F8FAFC' },
  { id: 'cocoa', label: 'ここあ', swatchHex: '#B6A8A2', eggHex: '#DDD5D1' },
];
