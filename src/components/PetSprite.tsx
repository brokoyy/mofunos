import React, { useEffect, useState } from 'react';
import {
  AROUND_ACCESSORIES,
  getHeadAccessoryStyle,
  HEAD_ACCESSORIES,
} from '../constants/accessories';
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
  const [baseFailed, setBaseFailed] = useState(false);

  useEffect(() => {
    setBaseFailed(false);
  }, [species, color, stage]);

  const colorMeta = COLOR_LIST.find((c) => c.id === color) ?? COLOR_LIST[0];
  const headMeta = accessories.head
    ? HEAD_ACCESSORIES.find((a) => a.id === accessories.head)
    : undefined;
  const aroundMeta = accessories.around
    ? AROUND_ACCESSORIES.find((a) => a.id === accessories.around)
    : undefined;

  const baseSrc = `/sprites/creatures/${species.toLowerCase()}_${color.toLowerCase()}.png`;
  const headStyle = headMeta ? getHeadAccessoryStyle(headMeta.id) : undefined;
  const headTransform = headStyle
    ? `translate(calc(-50% + ${headStyle.offsetXRatio * 100}%), ${
        headStyle.offsetYRatio * 100
      }%) scale(${headStyle.scaleRatio}) rotate(${headStyle.rotateDeg ?? 0}deg)`
    : undefined;

  return (
    <div
      className={`mofunos-sprite ${isSparkling ? 'is-sparkling' : ''}`}
      style={{ width: size, height: size }}
    >
      {stage !== 'egg' && aroundMeta && (
        <img
          src={aroundMeta.filePath}
          alt={aroundMeta.label}
          className="mofunos-layer mofunos-around"
          draggable={false}
        />
      )}

      {stage === 'egg' ? (
        <div
          className="mofunos-egg"
          style={{ backgroundColor: colorMeta.eggHex, borderColor: colorMeta.swatchHex }}
          aria-label="たまご"
        />
      ) : !baseFailed ? (
        <img
          src={baseSrc}
          alt={`${species} ${color}`}
          className="mofunos-layer mofunos-base"
          draggable={false}
          onError={() => {
            console.warn('[PetSprite] failed to load:', baseSrc);
            setBaseFailed(true);
          }}
        />
      ) : (
        <div
          className="mofunos-layer mofunos-base mofunos-fallback"
          aria-label={`${species} ${color}`}
        >
          {species}_{color}
        </div>
      )}

      {stage !== 'egg' && headMeta && headStyle && (
        <img
          src={headMeta.filePath}
          alt={headMeta.label}
          className={`mofunos-layer mofunos-head ${headStyle.floatAnim ? 'is-floating' : ''}`}
          style={{
            inset: 'auto',
            left: '50%',
            top: '18%',
            width: `${Math.round(size * headStyle.scaleRatio)}px`,
            height: 'auto',
            transform: headTransform,
          }}
          draggable={false}
        />
      )}

      {isSparkling && <span className="mofunos-sparkle-overlay" aria-hidden="true" />}
    </div>
  );
};
