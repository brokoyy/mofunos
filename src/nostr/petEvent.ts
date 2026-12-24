import { APP_D_TAG } from '../constants/relays';
import { calcGrowthStage } from '../constants/schedule';
import type { PetStatePayload } from '../types/mofunos';
import { signWithNip07, type SignedNostrEvent } from './auth';

export const KIND_PET_STATE = 30078;

export function buildPetAddress(pubkey: string, dTag = APP_D_TAG): string {
  return `${KIND_PET_STATE}:${pubkey}:${dTag}`;
}

export async function createSignedPetEvent(
  pubkey: string,
  payload: PetStatePayload,
  dTag = APP_D_TAG,
): Promise<SignedNostrEvent> {
  const createdAt = Math.floor(Date.now() / 1000);
  const stage = calcGrowthStage(payload.normalFeedUnits);

  return signWithNip07({
    pubkey,
    kind: KIND_PET_STATE,
    created_at: createdAt,
    tags: [
      ['d', dTag],
      ['L', 'mofunos'],
      ['l', stage, 'mofunos'],
      ['alt', `mofunos pet: ${payload.name}`],
    ],
    content: JSON.stringify(payload),
  });
}

export function parsePetPayload(content: string): PetStatePayload | null {
  try {
    const parsed = JSON.parse(content) as Partial<PetStatePayload>;
    if (!parsed || typeof parsed.name !== 'string' || !parsed.species || !parsed.color) {
      return null;
    }
    return {
      version: 1,
      name: parsed.name.slice(0, 16),
      species: parsed.species,
      color: parsed.color,
      normalFeedUnits:
        typeof parsed.normalFeedUnits === 'number' ? parsed.normalFeedUnits : 0,
      fedSlots: Array.isArray(parsed.fedSlots) ? parsed.fedSlots : [],
      accessories: {
        head: parsed.accessories?.head ?? null,
        around: parsed.accessories?.around ?? null,
      },
      createdAt:
        typeof parsed.createdAt === 'number'
          ? parsed.createdAt
          : Math.floor(Date.now() / 1000),
    };
  } catch {
    return null;
  }
}
