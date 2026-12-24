import React, { useMemo, useState } from 'react';
import { getCurrentSlotKey, getTimeBand } from '../constants/schedule';
import type { GrowthStage, PetRecord } from '../types/mofunos';
import { PetSprite } from './PetSprite';

type FilterTab = 'all' | 'feedable' | GrowthStage;

interface LawnPlazaViewProps {
  pets: PetRecord[];
  myPubkey: string | null;
  onSelectPet: (pet: PetRecord) => void;
}

const FILTER_TABS: [FilterTab, string][] = [
  ['all', 'ぜんぶ'],
  ['feedable', 'ごはん受付中'],
  ['egg', 'たまご'],
  ['baby', 'ベビー'],
  ['kids', 'キッズ'],
];

export const LawnPlazaView: React.FC<LawnPlazaViewProps> = ({
  pets,
  myPubkey,
  onSelectPet,
}) => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const band = getTimeBand();
  const currentSlotKey = getCurrentSlotKey();

  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      if (filter === 'all') return true;
      if (filter === 'feedable') {
        if (!currentSlotKey) return false;
        const hasNormal = pet.payload.fedSlots.includes(currentSlotKey);
        const hasSpecial = pet.acceptedZaps.some((z) => z.slotKey === currentSlotKey);
        return !hasNormal || !hasSpecial;
      }
      return pet.stage === filter;
    });
  }, [pets, filter, currentSlotKey]);

  return (
    <section className={`mofunos-lawn band-${band}`}>
      <div className="mofunos-filter-bar" role="tablist" aria-label="ペット絞り込み">
        {FILTER_TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            className={`mofunos-chip ${filter === key ? 'is-active' : ''}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mofunos-lawn-scatter">
        {filteredPets.length === 0 ? (
          <div className="mofunos-empty">まだ芝生にだれもいません</div>
        ) : (
          filteredPets.map((pet, idx) => {
            const isMine = pet.pubkey === myPubkey;
            const scatterOffset = (idx % 3) * 8;

            return (
              <button
                key={`${pet.pubkey}_${pet.dTag}`}
                type="button"
                className={`mofunos-lawn-item ${isMine ? 'is-mine' : ''}`}
                style={{ '--scatter-y': `${scatterOffset}px` } as React.CSSProperties}
                onClick={() => onSelectPet(pet)}
              >
                <PetSprite
                  species={pet.payload.species}
                  color={pet.payload.color}
                  stage={pet.stage}
                  accessories={pet.payload.accessories}
                  isSparkling={pet.isSparklingNow}
                  size={84}
                />
                <span className="mofunos-nameplate">
                  {pet.payload.name}
                  {pet.isSparklingNow ? ' ✨' : ''}
                </span>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
};
