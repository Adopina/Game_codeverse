import React, { Suspense } from 'react';
import type { CharacterId } from '../../../../shared/types/player.ts';
import { MovementState } from '@/stores/usePlayerStore';
import { GLBCharacter } from './GLBCharacter';

interface CharacterModelProps {
  characterId: CharacterId;
  movementState: MovementState;
  speed?: number;
}

export const CharacterModel: React.FC<CharacterModelProps> = ({
  characterId,
  movementState,
  speed
}) => {
  return (
    <Suspense fallback={null}>
      <GLBCharacter
        characterId={characterId}
        movementState={movementState}
        speed={speed}
      />
    </Suspense>
  );
};

export default CharacterModel;
