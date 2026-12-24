import React from 'react';
import { SPECIAL_FEED_SATS } from '../constants/relays';
import { getActiveFeedSlot } from '../constants/schedule';

interface FeedControlsProps {
  isOwnPet: boolean;
  canFeedNormal: boolean;
  canFeedSpecial: boolean;
  isBusy: boolean;
  onFeedNormal: () => void;
  onFeedSpecial: () => void;
}

export const FeedControls: React.FC<FeedControlsProps> = ({
  isOwnPet,
  canFeedNormal,
  canFeedSpecial,
  isBusy,
  onFeedNormal,
  onFeedSpecial,
}) => {
  const slot = getActiveFeedSlot();
  const slotLabel =
    slot === 'am'
      ? 'あさごはん枠（6〜12時）'
      : slot === 'pm'
        ? 'よるごはん枠（18〜24時）'
        : 'おやすみ・おひるね中';

  return (
    <div className="mofunos-feed-controls">
      <div className="mofunos-slot-badge">{slotLabel}</div>

      <div className="mofunos-btn-row">
        {isOwnPet && (
          <button
            type="button"
            className="mofunos-btn"
            disabled={!canFeedNormal || isBusy}
            onClick={onFeedNormal}
          >
            {canFeedNormal ? 'ふつうのごはん (+1.0)' : 'この枠は済'}
          </button>
        )}

        <button
          type="button"
          className="mofunos-btn zap"
          disabled={!canFeedSpecial || isBusy}
          onClick={onFeedSpecial}
        >
          {canFeedSpecial
            ? `スペシャルごはん (${SPECIAL_FEED_SATS} sats / +1.5)`
            : 'この枠のSP枠は満席'}
        </button>
      </div>
    </div>
  );
};
