import type { ColorId, SpeciesId } from '../types/mofunos';

export interface SpeciesMeta {
  id: SpeciesId;
  label: string;
  defaultColor: ColorId;
  spriteKey: string;
}

export const SPECIES_LIST: SpeciesMeta[] = [
  { id: 'bunny', label: 'うさみみ', defaultColor: 'blue', spriteKey: 'bunny' },
  { id: 'cat', label: 'ねこみみ', defaultColor: 'pink', spriteKey: 'cat' },
  { id: 'bear', label: 'くまみみ', defaultColor: 'apricot', spriteKey: 'bear' },
  { id: 'dog', label: 'いぬみみ', defaultColor: 'cream', spriteKey: 'dog' },
  { id: 'bird', label: 'とり・はね', defaultColor: 'mint', spriteKey: 'bird' },
  { id: 'penguin', label: 'ぺんぎん・まる', defaultColor: 'lavender', spriteKey: 'penguin' },
  { id: 'ghost', label: 'つの・おばけ', defaultColor: 'white', spriteKey: 'ghost' },
  { id: 'sheep', label: 'ひつじ・もふもふ', defaultColor: 'cocoa', spriteKey: 'sheep' },
];
