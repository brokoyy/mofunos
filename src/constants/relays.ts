export const APP_D_TAG =
  (import.meta.env.VITE_APP_D_TAG as string | undefined)?.trim() ||
  'mofunos-dev';

export const STORAGE_PREFIX = `mofunos_v1_${APP_D_TAG}`;

export const DEFAULT_RELAYS = [
  'wss://relay.damus.io',
  'wss://nos.lol',
  'wss://relay.nostr.band',
];

/** 自分の子にスペシャルごはんをあげるときの運営宛先（NIP-57/LNURL解決用） */
export const OPERATOR_PUBKEY =
  (import.meta.env.VITE_OPERATOR_PUBKEY as string | undefined)?.trim() || '';

export const OPERATOR_LIGHTNING_ADDRESS =
  (import.meta.env.VITE_OPERATOR_LN_ADDRESS as string | undefined)?.trim() ||
  '';

export const SPECIAL_FEED_SATS = 21;
