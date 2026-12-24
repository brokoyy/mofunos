import React, { useEffect, useState } from 'react';
import { SPECIAL_FEED_SATS } from '../constants/relays';
import { getActiveFeedSlot, getNextFeedSlotCountdown } from '../constants/schedule';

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
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const slot = getActiveFeedSlot(now);
  const nextSlot = getNextFeedSlotCountdown(now);

  const slotLabel =
    slot === 'am'
      ? 'あさごはん枠（6〜12時）'
      : slot === 'pm'
        ? 'よるごはん枠（18〜24時）'
        : nextSlot
          ? `枠外：${nextSlot.label}まで ${nextSlot.formatted}`
          : 'おやすみ・おひるね中';

  const specialLabel = canFeedSpecial
    ? `SPごはん (${SPECIAL_FEED_SATS}sats / +1.5)`
    : 'SP枠満席';

  return (
    <div className="mofunos-feed-controls">
      <div className="mofunos-slot-badge">{slotLabel}</div>

      <div className="mofunos-btn-row">
        {isOwnPet && (
          <button
            type="button"
            className="mofunos-btn"
            disabled={!canFeedNormal || isBusy}
            aria-busy={isBusy}
            onClick={onFeedNormal}
          >
            {canFeedNormal ? 'ふつうのごはん (+1.0)' : 'この枠は済'}
          </button>
        )}

        <button
          type="button"
          className="mofunos-btn zap"
          disabled={!canFeedSpecial || isBusy}
          aria-busy={isBusy}
          title={`スペシャルごはん (${SPECIAL_FEED_SATS} sats / +1.5)`}
          onClick={onFeedSpecial}
        >
          {specialLabel}
        </button>
      </div>
    </div>
  );
};
