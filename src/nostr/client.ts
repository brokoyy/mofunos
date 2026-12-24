import { SimplePool, type Event, type Filter } from 'nostr-tools';
import { DEFAULT_RELAYS } from '../constants/relays';
import { KIND_PET_STATE } from './petEvent';

const pool = new SimplePool();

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

export async function publishPetEvent(
  signedEvent: Event,
  relays = DEFAULT_RELAYS,
): Promise<void> {
  const pubs = pool.publish(relays, signedEvent);
  await Promise.allSettled(pubs);
}
