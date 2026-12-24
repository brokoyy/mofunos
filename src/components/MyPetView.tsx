import React from 'react';
import {
  formatUnitsAsCount,
  UNITS_BABY_TO_KIDS,
  UNITS_EGG_TO_BABY,
} from '../constants/schedule';
import type { PetRecord } from '../types/mofunos';
import { FeedControls } from './FeedControls';
import { PetSprite } from './PetSprite';

interface MyPetViewProps {
  pet: PetRecord;
  canFeedNormal: boolean;
  canFeedSpecial: boolean;
  isBusy: boolean;
  onFeedNormal: () => void;
  onFeedSpecial: () => void;
  onOpenWardrobe: () => void;
  onShare: () => void;
}

export const MyPetView: React.FC<MyPetViewProps> = ({
  pet,
  canFeedNormal,
  canFeedSpecial,
  isBusy,
  onFeedNormal,
  onFeedSpecial,
  onOpenWardrobe,
  onShare,
}) => {
  const nextGoal =
    pet.stage === 'egg'
      ? UNITS_EGG_TO_BABY
      : pet.stage === 'baby'
        ? UNITS_BABY_TO_KIDS
        : null;

  const progressPct = nextGoal
    ? Math.min(100, Math.round((pet.totalUnits / nextGoal) * 100))
    : 100;

  return (
    <section className="mofunos-mypet mofunos-lawn">
      <div className="mofunos-pet-card">
        <div className="mofunos-pet-header">
          <strong>{pet.payload.name}</strong>
          <span className="mofunos-stage-tag">{pet.stage.toUpperCase()}</span>
        </div>

        <div className="mofunos-stage-center">
          <PetSprite
            species={pet.payload.species}
            color={pet.payload.color}
            stage={pet.stage}
            accessories={pet.payload.accessories}
            isSparkling={pet.isSparklingNow}
            size={144}
          />
        </div>

        <div className="mofunos-stats">
          <div>累計: {formatUnitsAsCount(pet.totalUnits)}</div>
          <div>SP回数: {pet.specialCount}回</div>
          <div>追加応援: {pet.overflowZaps.length}件</div>
        </div>

        <div className="mofunos-progress-wrap">
          <div className="mofunos-progress-bar" style={{ width: `${progressPct}%` }} />
        </div>

        <FeedControls
          isOwnPet={true}
          canFeedNormal={canFeedNormal}
          canFeedSpecial={canFeedSpecial}
          isBusy={isBusy}
          onFeedNormal={onFeedNormal}
          onFeedSpecial={onFeedSpecial}
        />

        <div className="mofunos-sub-actions">
          <button type="button" className="mofunos-btn ghost" onClick={onOpenWardrobe}>
            きせかえ
          </button>
          <button type="button" className="mofunos-btn ghost" onClick={onShare}>
            タイムラインに投稿
          </button>
        </div>
      </div>
    </section>
  );
};
