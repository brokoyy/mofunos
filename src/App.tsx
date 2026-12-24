import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FeedControls } from './components/FeedControls';
import { LawnPlazaView } from './components/LawnPlazaView';
import { MyPetView } from './components/MyPetView';
import { OnboardingModal } from './components/OnboardingModal';
import { PetSprite } from './components/PetSprite';
import { WardrobeModal } from './components/WardrobeModal';
import { APP_D_TAG, DEFAULT_RELAYS, SPECIAL_FEED_SATS } from './constants/relays';
import {
  calcGrowthStage,
  getCurrentSlotKey,
  getSparkleWindowSlotKey,
  UNIT_NORMAL,
} from './constants/schedule';
import { getNip07Pubkey, signWithNip07 } from './nostr/auth';
import { fetchPetEvents, publishPetEvent } from './nostr/client';
import { createSignedPetEvent, parsePetPayload } from './nostr/petEvent';
import { classifyZapReceiptsBySlot } from './nostr/zapReceipt';
import type { EquippedAccessories, PetRecord, PetStatePayload } from './types/mofunos';
import './styles/pixel.css';

function hydratePetRecord(
  pubkey: string,
  dTag: string,
  eventId: string,
  updatedAt: number,
  payload: PetStatePayload,
  rawZaps = [] as ReturnType<typeof classifyZapReceiptsBySlot>['acceptedZaps'],
): PetRecord {
  const acceptedZaps = rawZaps;
  const overflowZaps: PetRecord['overflowZaps'] = [];
  const totalUnits = payload.normalFeedUnits + acceptedZaps.length * 3;
  const sparkleSlot = getSparkleWindowSlotKey();
  const isSparklingNow = acceptedZaps.some((z) => z.slotKey === sparkleSlot);

  return {
    pubkey,
    dTag,
    eventId,
    updatedAt,
    payload,
    acceptedZaps,
    overflowZaps,
    totalUnits,
    stage: calcGrowthStage(totalUnits),
    isSparklingNow,
    specialCount: acceptedZaps.length,
  };
}

export const App: React.FC = () => {
  const [tab, setTab] = useState<'my' | 'plaza'>('my');
  const [myPubkey, setMyPubkey] = useState<string | null>(null);
  const [pets, setPets] = useState<PetRecord[]>([]);
  const [selectedPet, setSelectedPet] = useState<PetRecord | null>(null);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string>(`d-tag: ${APP_D_TAG}`);

  const loadPets = useCallback(async () => {
    try {
      const events = await fetchPetEvents(APP_D_TAG, DEFAULT_RELAYS);
      const records: PetRecord[] = [];
      for (const ev of events) {
        const payload = parsePetPayload(ev.content);
        if (!payload) continue;
        records.push(
          hydratePetRecord(ev.pubkey, APP_D_TAG, ev.id, ev.created_at, payload),
        );
      }
      setPets(records);
    } catch (err) {
      console.error(err);
      setStatusMsg('リレー取得に失敗しました（再試行可能）');
    }
  }, []);

  useEffect(() => {
    void loadPets();
  }, [loadPets]);

  const myPet = useMemo(
    () => pets.find((p) => p.pubkey === myPubkey) ?? null,
    [pets, myPubkey],
  );

  const handleConnect = async () => {
    try {
      setIsBusy(true);
      const pk = await getNip07Pubkey();
      setMyPubkey(pk);
      setStatusMsg('NIP-07 接続完了');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : '接続エラー');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreatePet = async (payload: PetStatePayload) => {
    try {
      setIsBusy(true);
      const pk = myPubkey ?? (await getNip07Pubkey());
      setMyPubkey(pk);
      const signed = await createSignedPetEvent(pk, payload, APP_D_TAG);
      await publishPetEvent(signed as never, DEFAULT_RELAYS);
      await loadPets();
      setStatusMsg('もふのすを誕生させました！');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : '作成エラー');
    } finally {
      setIsBusy(false);
    }
  };

  const currentSlotKey = getCurrentSlotKey();

  const canFeedNormal = Boolean(
    myPet && currentSlotKey && !myPet.payload.fedSlots.includes(currentSlotKey),
  );

  const canFeedSpecial = (target: PetRecord | null) => {
    if (!target || !currentSlotKey) return false;
    return !target.acceptedZaps.some((z) => z.slotKey === currentSlotKey);
  };

  const handleFeedNormal = async () => {
    if (!myPet || !currentSlotKey) return;
    try {
      setIsBusy(true);
      const nextPayload: PetStatePayload = {
        ...myPet.payload,
        normalFeedUnits: myPet.payload.normalFeedUnits + UNIT_NORMAL,
        fedSlots: [...myPet.payload.fedSlots, currentSlotKey],
      };
      const signed = await createSignedPetEvent(myPet.pubkey, nextPayload, APP_D_TAG);
      await publishPetEvent(signed as never, DEFAULT_RELAYS);
      await loadPets();
      setStatusMsg('ふつうのごはんをあげました（+1.0）');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'ごはん送信エラー');
    } finally {
      setIsBusy(false);
    }
  };

  const handleFeedSpecial = async (target: PetRecord) => {
    if (!currentSlotKey) return;
    const isOwn = target.pubkey === myPubkey;
    // 試作段階: 本番では LNURL / WebLN 決済完了後に Kind 9735 をリレーから再取得する
    const dummyReceipt = classifyZapReceiptsBySlot([
      {
        id: `local_${Date.now()}`,
        created_at: Math.floor(Date.now() / 1000),
        tags: [],
      },
    ]);
    setPets((prev) =>
      prev.map((p) => {
        if (p.pubkey !== target.pubkey) return p;
        const merged = [...p.acceptedZaps, ...dummyReceipt.acceptedZaps];
        return hydratePetRecord(
          p.pubkey,
          p.dTag,
          p.eventId,
          p.updatedAt,
          p.payload,
          merged,
        );
      }),
    );
    setSelectedPet(null);
    setStatusMsg(
      isOwn
        ? `運営宛スペシャルごはん（${SPECIAL_FEED_SATS} sats / +1.5）を記録`
        : `飼い主宛スペシャルごはん（${SPECIAL_FEED_SATS} sats / +1.5）を記録`,
    );
  };

  const handleUpdateAccessories = async (next: EquippedAccessories) => {
    if (!myPet) return;
    try {
      setIsBusy(true);
      const nextPayload: PetStatePayload = {
        ...myPet.payload,
        accessories: next,
      };
      const signed = await createSignedPetEvent(myPet.pubkey, nextPayload, APP_D_TAG);
      await publishPetEvent(signed as never, DEFAULT_RELAYS);
      await loadPets();
      setStatusMsg('きせかえを更新しました');
    } finally {
      setIsBusy(false);
    }
  };

  const handleShare = async () => {
    if (!myPet || !myPubkey) return;
    try {
      setIsBusy(true);
      const signed = await signWithNip07({
        pubkey: myPubkey,
        kind: 1,
        created_at: Math.floor(Date.now() / 1000),
        tags: [['t', 'mofunos']],
        content: `${myPet.payload.name}（${myPet.stage}）と今日もこつこつ育成中！ #mofunos`,
      });
      await publishPetEvent(signed as never, DEFAULT_RELAYS);
      setStatusMsg('タイムラインに投稿しました');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="mofunos-app">
      <header className="mofunos-header">
        <h1>もふのす</h1>
        <div className="mofunos-header-actions">
          <button type="button" className="mofunos-btn small" onClick={loadPets}>
            更新
          </button>
          {myPubkey ? (
            <span className="mofunos-pk">{myPubkey.slice(0, 8)}...</span>
          ) : (
            <button type="button" className="mofunos-btn small primary" onClick={handleConnect}>
              NIP-07ログイン
            </button>
          )}
        </div>
      </header>

      <div className="mofunos-status">{statusMsg}</div>

      <nav className="mofunos-tabs">
        <button
          type="button"
          className={tab === 'my' ? 'is-active' : ''}
          onClick={() => setTab('my')}
        >
          マイペット
        </button>
        <button
          type="button"
          className={tab === 'plaza' ? 'is-active' : ''}
          onClick={() => setTab('plaza')}
        >
          みんなの広場（{pets.length}）
        </button>
      </nav>

      {tab === 'my' && myPet && (
        <MyPetView
          pet={myPet}
          canFeedNormal={canFeedNormal}
          canFeedSpecial={canFeedSpecial(myPet)}
          isBusy={isBusy}
          onFeedNormal={handleFeedNormal}
          onFeedSpecial={() => void handleFeedSpecial(myPet)}
          onOpenWardrobe={() => setWardrobeOpen(true)}
          onShare={() => void handleShare()}
        />
      )}

      {tab === 'plaza' && (
        <LawnPlazaView
          pets={pets}
          myPubkey={myPubkey}
          onSelectPet={(pet) => setSelectedPet(pet)}
        />
      )}

      {myPubkey && !myPet && (
        <OnboardingModal onCreate={handleCreatePet} isSubmitting={isBusy} />
      )}

      {myPet && (
        <WardrobeModal
          isOpen={wardrobeOpen}
          specialCount={myPet.specialCount}
          equipped={myPet.payload.accessories}
          onChange={(next) => void handleUpdateAccessories(next)}
          onClose={() => setWardrobeOpen(false)}
        />
      )}

      {selectedPet && (
        <div className="mofunos-modal-backdrop" onClick={() => setSelectedPet(null)}>
          <div className="mofunos-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{selectedPet.payload.name}</h3>
            <div className="mofunos-preview-box">
              <PetSprite
                species={selectedPet.payload.species}
                color={selectedPet.payload.color}
                stage={selectedPet.stage}
                accessories={selectedPet.payload.accessories}
                isSparkling={selectedPet.isSparklingNow}
                size={112}
              />
            </div>
            <FeedControls
              isOwnPet={selectedPet.pubkey === myPubkey}
              canFeedNormal={false}
              canFeedSpecial={canFeedSpecial(selectedPet)}
              isBusy={isBusy}
              onFeedNormal={() => {}}
              onFeedSpecial={() => void handleFeedSpecial(selectedPet)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
