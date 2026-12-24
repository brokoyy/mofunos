import React from 'react';
import { AROUND_ACCESSORIES, HEAD_ACCESSORIES } from '../constants/accessories';
import type { EquippedAccessories } from '../types/mofunos';

interface WardrobeModalProps {
  isOpen: boolean;
  specialCount: number;
  equipped: EquippedAccessories;
  onChange: (next: EquippedAccessories) => void;
  onClose: () => void;
}

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  isOpen,
  specialCount,
  equipped,
  onChange,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="mofunos-modal-backdrop" onClick={onClose}>
      <div className="mofunos-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mofunos-modal-head">
          <h3>アクセサリー（累計SP: {specialCount}回）</h3>
          <button type="button" className="mofunos-btn small" onClick={onClose}>
            閉じる
          </button>
        </div>

        <section className="mofunos-field">
          <span>あたま枠（1個まで）</span>
          <div className="mofunos-grid-4">
            <button
              type="button"
              className={`mofunos-chip ${equipped.head === null ? 'is-active' : ''}`}
              onClick={() => onChange({ ...equipped, head: null })}
            >
              なし
            </button>
            {HEAD_ACCESSORIES.map((acc) => {
              const unlocked = specialCount >= acc.unlockSpecialCount;
              return (
                <button
                  key={acc.id}
                  type="button"
                  disabled={!unlocked}
                  className={`mofunos-chip ${equipped.head === acc.id ? 'is-active' : ''}`}
                  onClick={() => onChange({ ...equipped, head: acc.id })}
                >
                  {acc.label}
                  {!unlocked && <small> ({acc.unlockSpecialCount}回)</small>}
                </button>
              );
            })}
          </div>
        </section>

        <section className="mofunos-field">
          <span>まわり枠（1個まで）</span>
          <div className="mofunos-grid-4">
            <button
              type="button"
              className={`mofunos-chip ${equipped.around === null ? 'is-active' : ''}`}
              onClick={() => onChange({ ...equipped, around: null })}
            >
              なし
            </button>
            {AROUND_ACCESSORIES.map((acc) => {
              const unlocked = specialCount >= acc.unlockSpecialCount;
              return (
                <button
                  key={acc.id}
                  type="button"
                  disabled={!unlocked}
                  className={`mofunos-chip ${equipped.around === acc.id ? 'is-active' : ''}`}
                  onClick={() => onChange({ ...equipped, around: acc.id })}
                >
                  {acc.label}
                  {!unlocked && <small> ({acc.unlockSpecialCount}回)</small>}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
