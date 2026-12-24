import { SimplePool, type Event, type Filter } from 'nostr-tools';
import { DEFAULT_RELAYS } from '../constants/relays';
import { KIND_PET_STATE } from './petEvent';

const pool = new SimplePool();
export const KIND_ZAP_RECEIPT = 9735;

export async function fetchPetEvents(
  dTag: string,
  relays = DEFAULT_RELAYS,
  timeoutMs = 4500,
): Promise<Event[]> {
  const filter: Filter = {
    kinds: [KIND_PET_STATE],
    '#d': [dTag],
    limit: 200,
  };

  return new Promise<Event[]>((resolve) => {
    const byPubkey = new Map<string, Event>();
    const timer = window.setTimeout(() => {
      resolve(Array.from(byPubkey.values()));
    }, timeoutMs);

    Promise.resolve(pool.querySync(relays, filter))
      .then((events) => {
        for (const ev of events) {
          const prev = byPubkey.get(ev.pubkey);
          if (!prev || ev.created_at > prev.created_at) {
            byPubkey.set(ev.pubkey, ev);
          }
        }
      })
      .catch(() => {
        // タイムアウト時に取得済み分を返す
      })
      .finally(() => {
        window.clearTimeout(timer);
        resolve(Array.from(byPubkey.values()));
      });
  });
}

/**
 * 複数ペット（飼い主pubkey群）宛ての Kind 9735 をまとめて取得
 */
export async function fetchZapReceiptsForPubkeys(
  pubkeys: string[],
  relays = DEFAULT_RELAYS,
  timeoutMs = 5000,
): Promise<Event[]> {
  if (pubkeys.length === 0) return [];

  const filter: Filter = {
    kinds: [KIND_ZAP_RECEIPT],
    '#p': pubkeys,
    limit: 500,
  };

  return new Promise<Event[]>((resolve) => {
    const byId = new Map<string, Event>();
    const timer = window.setTimeout(() => {
      resolve(Array.from(byId.values()));
    }, timeoutMs);

    Promise.resolve(pool.querySync(relays, filter))
      .then((events) => {
        for (const ev of events) {
          byId.set(ev.id, ev);
        }
      })
      .catch(() => {
        // タイムアウト時に取得済み分を返す
      })
      .finally(() => {
        window.clearTimeout(timer);
        resolve(Array.from(byId.values()));
      });
  });
}

export async function publishPetEvent(
  signedEvent: Event,
  relays = DEFAULT_RELAYS,
): Promise<void> {
  const pubs = pool.publish(relays, signedEvent);
  await Promise.allSettled(pubs);
}
