export interface UnsignedNostrEvent {
  kind: number;
  created_at: number;
  tags: string[][];
  content: string;
  pubkey?: string;
}

export interface SignedNostrEvent extends UnsignedNostrEvent {
  id: string;
  pubkey: string;
  sig: string;
}

declare global {
  interface Window {
    nostr?: {
      getPublicKey: () => Promise<string>;
      signEvent: (event: UnsignedNostrEvent) => Promise<SignedNostrEvent>;
    };
  }
}

export async function getNip07Pubkey(): Promise<string> {
  if (!window.nostr?.getPublicKey) {
    throw new Error('NIP-07 拡張機能が見つかりません。');
  }
  return window.nostr.getPublicKey();
}

export async function signWithNip07(
  event: UnsignedNostrEvent,
): Promise<SignedNostrEvent> {
  if (!window.nostr?.signEvent) {
    throw new Error('NIP-07 拡張機能で署名できません。');
  }
  return window.nostr.signEvent(event);
}
