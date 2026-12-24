import { STORAGE_PREFIX } from '../constants/relays';
import { getSparkleWindowSlotKey } from '../constants/schedule';
import type { PetRecord } from '../types/mofunos';

interface CachedPetsEnvelope {
  version: 1;
  savedAt: number;
  pets: PetRecord[];
}

const PETS_CACHE_KEY = `${STORAGE_PREFIX}_pets_cache`;
const PUBKEY_CACHE_KEY = `${STORAGE_PREFIX}_last_pubkey`;
const MAX_CACHE_AGE_MS = 24 * 60 * 60 * 1000;

export function loadCachedPets(): { pets: PetRecord[]; savedAt: number } | null {
  try {
    const raw = window.localStorage.getItem(PETS_CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<CachedPetsEnvelope>;
    if (parsed.version !== 1 || !Array.isArray(parsed.pets)) return null;

    const savedAt = typeof parsed.savedAt === 'number' ? parsed.savedAt : 0;
    if (savedAt > 0 && Date.now() - savedAt > MAX_CACHE_AGE_MS) {
      return null;
    }

    const sparkleSlot = getSparkleWindowSlotKey();
    const pets = parsed.pets.map((pet) => ({
      ...pet,
      isSparklingNow: Array.isArray(pet.acceptedZaps)
        ? pet.acceptedZaps.some((z) => z.slotKey === sparkleSlot)
        : false,
    }));

    return { pets, savedAt };
  } catch {
    return null;
  }
}

export function saveCachedPets(pets: PetRecord[]): void {
  try {
    const envelope: CachedPetsEnvelope = {
      version: 1,
      savedAt: Date.now(),
      pets,
    };
    window.localStorage.setItem(PETS_CACHE_KEY, JSON.stringify(envelope));
  } catch {
    // 容量超過やプライベートモード時は無視
  }
}

export function loadCachedPubkey(): string | null {
  try {
    const pk = window.localStorage.getItem(PUBKEY_CACHE_KEY);
    return pk && pk.trim() ? pk.trim() : null;
  } catch {
    return null;
  }
}

export function saveCachedPubkey(pubkey: string | null): void {
  try {
    if (pubkey) {
      window.localStorage.setItem(PUBKEY_CACHE_KEY, pubkey);
    } else {
      window.localStorage.removeItem(PUBKEY_CACHE_KEY);
    }
  } catch {
    // 無視
  }
}
