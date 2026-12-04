import React, { useEffect, useRef, useMemo } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { CharacterId } from '../../../../shared/types/player.ts';
import { MovementState } from '@/stores/usePlayerStore';

// Preload GLB character assets
useGLTF.preload('/models/characters/leo.glb');
useGLTF.preload('/models/characters/clara.glb');

interface GLBCharacterProps {
  characterId: CharacterId;
  movementState: MovementState;
  speed?: number;
}

export const LeoGLBModel: React.FC<{ movementState: MovementState; speed?: number }> = ({
  movementState
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF('/models/characters/leo.glb');
  
  // Clone with SkeletonUtils to allow independent instancing (e.g. Character Select + Player Controller)
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.needsUpdate = true;
          if (mat.name === 'girl') {
            mat.transparent = false;
            mat.depthWrite = true;
          } else {
            mat.transparent = true;
            mat.depthWrite = true;
            mat.alphaTest = 0.35;
          }
        }
      }
    });
  }, [clone]);

  useEffect(() => {
    if (!actions) return;

    let targetClip = 'idle';
    if (movementState === 'RUN') {
      targetClip = 'run';
    } else if (movementState === 'WALK') {
      targetClip = 'walk';
    } else if (movementState === 'JUMP') {
      targetClip = actions['jumping'] ? 'jumping' : 'air';
    } else if (movementState === 'FALL') {
      targetClip = 'falling';
    }

    const currentAction = actions[targetClip] || actions['idle'];
    if (currentAction) {
      currentAction.reset().fadeIn(0.18).play();
    }

    return () => {
      if (currentAction) {
        currentAction.fadeOut(0.18);
      }
    };
  }, [movementState, actions]);

  return (
    <group ref={groupRef} dispose={null} position={[0, 0.92, 0]} rotation={[0, 0, 0]} scale={1.0}>
      <primitive object={clone} />
    </group>
  );
};

export const ClaraGLBModel: React.FC<{ movementState: MovementState; speed?: number }> = ({
  movementState
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF('/models/characters/clara.glb');
  
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.needsUpdate = true;
          if (mat.name === 'girl') {
            mat.transparent = false;
            mat.depthWrite = true;
          } else {
            mat.transparent = true;
            mat.depthWrite = true;
            mat.alphaTest = 0.35;
          }
        }
      }
    });
  }, [clone]);

  useEffect(() => {
    if (!actions) return;

    let targetClip = 'idle';
    if (movementState === 'RUN') {
      targetClip = 'run';
    } else if (movementState === 'WALK') {
      targetClip = 'walk';
    } else if (movementState === 'JUMP') {
      targetClip = actions['jump_start'] ? 'jump_start' : actions['jump_loop'] ? 'jump_loop' : 'idle';
    } else if (movementState === 'FALL') {
      targetClip = actions['jump_falling'] ? 'jump_falling' : 'idle';
    }

    const currentAction = actions[targetClip] || actions['idle'] || actions['Idle 2'];
    if (currentAction) {
      currentAction.reset().fadeIn(0.18).play();
    }

    return () => {
      if (currentAction) {
        currentAction.fadeOut(0.18);
      }
    };
  }, [movementState, actions]);

  return (
    <group ref={groupRef} dispose={null} position={[0, 0, 0]} rotation={[0, 0, 0]} scale={1.0}>
      <primitive object={clone} />
    </group>
  );
};

export const GLBCharacter: React.FC<GLBCharacterProps> = ({
  characterId,
  movementState,
  speed
}) => {
  return characterId === 'leo' ? (
    <LeoGLBModel movementState={movementState} speed={speed} />
  ) : (
    <ClaraGLBModel movementState={movementState} speed={speed} />
  );
};
