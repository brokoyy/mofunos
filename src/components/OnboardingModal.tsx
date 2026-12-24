import React, { useState } from 'react';
import { COLOR_LIST } from '../constants/colors';
import { SPECIES_LIST } from '../constants/species';
import type { ColorId, PetStatePayload, SpeciesId } from '../types/mofunos';
import { PetSprite } from './PetSprite';

interface OnboardingModalProps {
  onCreate: (payload: PetStatePayload) => Promise<void>;
  isSubmitting: boolean;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  onCreate,
  isSubmitting,
}) => {
  const [name, setName] = useState('もふ');
  const [species, setSpecies] = useState<SpeciesId>('bunny');
  const [color, setColor] = useState<ColorId>('blue');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim() || 'もふのす';
    const payload: PetStatePayload = {
      version: 1,
      name: trimmed.slice(0, 16),
      species,
      color,
      normalFeedUnits: 0,
      fedSlots: [],
      accessories: { head: null, around: null },
      createdAt: Math.floor(Date.now() / 1000),
    };
    await onCreate(payload);
  };

  return (
    <div className="mofunos-modal-backdrop">
      <form className="mofunos-modal" onSubmit={handleSubmit}>
        <h2>もふのす をつくる</h2>
        <p className="mofunos-muted">
          まずはたまごからスタート。14回でベビー、累計74回でキッズに育ちます。
        </p>

        <div className="mofunos-preview-box">
          <PetSprite
            species={species}
            color={color}
            stage="baby"
            accessories={{ head: null, around: null }}
            size={96}
          />
          <div className="mofunos-caption">見た目のプレビュー（孵化後イメージ）</div>
        </div>

        <label className="mofunos-field">
          <span>なまえ</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={16}
            placeholder="もふ"
          />
        </label>

        <div className="mofunos-field">
          <span>シルエット（8種）</span>
          <div className="mofunos-grid-4">
            {SPECIES_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mofunos-chip ${species === item.id ? 'is-active' : ''}`}
                onClick={() => {
                  setSpecies(item.id);
                  setColor(item.defaultColor);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mofunos-field">
          <span>パステルカラー（8色）</span>
          <div className="mofunos-grid-4">
            {COLOR_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mofunos-chip ${color === item.id ? 'is-active' : ''}`}
                onClick={() => setColor(item.id)}
              >
                <span
                  className="mofunos-swatch"
                  style={{ backgroundColor: item.swatchHex }}
                />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="mofunos-btn primary" disabled={isSubmitting}>
          {isSubmitting ? '署名・送信中...' : 'この子で始める（Kind 30078）'}
        </button>
      </form>
    </div>
  );
};
