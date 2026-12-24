import React from 'react';
import { AROUND_ACCESSORIES, HEAD_ACCESSORIES } from '../constants/accessories';
import { COLOR_LIST } from '../constants/colors';
import type { ColorId, EquippedAccessories, GrowthStage, SpeciesId } from '../types/mofunos';

interface PetSpriteProps {
  species: SpeciesId;
  color: ColorId;
  stage: GrowthStage;
  accessories: EquippedAccessories;
  isSparkling?: boolean;
  size?: number;
}

export const PetSprite: React.FC<PetSpriteProps> = ({
  species,
  color,
  stage,
  accessories,
  isSparkling = false,
  size = 96,
}) => {
  const colorMeta = COLOR_LIST.find((c) => c.id === color) ?? COLOR_LIST[0];
  const headMeta = accessories.head
    ? HEAD_ACCESSORIES.find((a) => a.id === accessories.head)
    : undefined;
  const aroundMeta = accessories.around
    ? AROUND_ACCESSORIES.find((a) => a.id === accessories.around)
    : undefined;

  return (
    <div
      className={`mofunos-sprite ${isSparkling ? 'is-sparkling' : ''}`}
      style={{ width: size, height: size }}
    >
      {stage === 'egg' ? (
        <div
          className="mofunos-egg"
          style={{ backgroundColor: colorMeta.eggHex, borderColor: colorMeta.swatchHex }}
          aria-label="たまご"
        />
      ) : (
        <img
          src={`/sprites/creatures/${species}-${color}.png`}
          alt={`${species} ${color}`}
          className="mofunos-layer mofunos-base"
          draggable={false}
        />
      )}

      {stage !== 'egg' && headMeta && (
        <img
          src={headMeta.filePath}
          alt={headMeta.label}
          className="mofunos-layer mofunos-head"
          draggable={false}
        />
      )}

      {stage !== 'egg' && aroundMeta && (
        <img
          src={aroundMeta.filePath}
          alt={aroundMeta.label}
          className="mofunos-layer mofunos-around"
          draggable={false}
        />
      )}

      {isSparkling && <span className="mofunos-sparkle-overlay" aria-hidden="true" />}
    </div>
  );
};
