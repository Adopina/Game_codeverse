import React, { useMemo, Suspense } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

// Preload common KayKit assets
useGLTF.preload('/models/KayKit_Forest_Nature_Pack/Assets/gltf/Tree_1_A_Color1.gltf');
useGLTF.preload('/models/KayKit_Forest_Nature_Pack/Assets/gltf/Tree_2_A_Color1.gltf');
useGLTF.preload('/models/KayKit_Forest_Nature_Pack/Assets/gltf/Bush_1_A_Color1.gltf');
useGLTF.preload('/models/KayKit_Forest_Nature_Pack/Assets/gltf/Bush_2_A_Color1.gltf');
useGLTF.preload('/models/KayKit_Forest_Nature_Pack/Assets/gltf/Rock_1_A_Color1.gltf');
useGLTF.preload('/models/KayKit_Forest_Nature_Pack/Assets/gltf/Rock_2_A_Color1.gltf');

interface FoliageProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}

// 1. KayKit Stylized Fantasy Tree (Variant 1A)
const Tree1AModel: React.FC<FoliageProps> = ({ position, rotationY = 0, scale = 1.0 }) => {
  const { scene } = useGLTF('/models/KayKit_Forest_Nature_Pack/Assets/gltf/Tree_1_A_Color1.gltf');
  const clone = useMemo(() => {
    const c = SkeletonUtils.clone(scene);
    c.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale * 2.2}>
      <primitive object={clone} />
    </group>
  );
};

// 2. KayKit Stylized Fantasy Tree (Variant 2A)
const Tree2AModel: React.FC<FoliageProps> = ({ position, rotationY = 0, scale = 1.0 }) => {
  const { scene } = useGLTF('/models/KayKit_Forest_Nature_Pack/Assets/gltf/Tree_2_A_Color1.gltf');
  const clone = useMemo(() => {
    const c = SkeletonUtils.clone(scene);
    c.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale * 2.2}>
      <primitive object={clone} />
    </group>
  );
};

// 3. KayKit Low-Poly Bush
const BushModel: React.FC<FoliageProps & { variant?: 1 | 2 }> = ({ position, rotationY = 0, scale = 1.0, variant = 1 }) => {
  const modelUrl = variant === 1 
    ? '/models/KayKit_Forest_Nature_Pack/Assets/gltf/Bush_1_A_Color1.gltf'
    : '/models/KayKit_Forest_Nature_Pack/Assets/gltf/Bush_2_A_Color1.gltf';
  const { scene } = useGLTF(modelUrl);
  const clone = useMemo(() => {
    const c = SkeletonUtils.clone(scene);
    c.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale * 1.8}>
      <primitive object={clone} />
    </group>
  );
};

// 4. KayKit Natural Boulder
const RockModel: React.FC<FoliageProps & { variant?: 1 | 2 }> = ({ position, rotationY = 0, scale = 1.0, variant = 1 }) => {
  const modelUrl = variant === 1
    ? '/models/KayKit_Forest_Nature_Pack/Assets/gltf/Rock_1_A_Color1.gltf'
    : '/models/KayKit_Forest_Nature_Pack/Assets/gltf/Rock_2_A_Color1.gltf';
  const { scene } = useGLTF(modelUrl);
  const clone = useMemo(() => {
    const c = SkeletonUtils.clone(scene);
    c.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale * 1.8}>
      <primitive object={clone} />
    </group>
  );
};

export const KayKitTree: React.FC<FoliageProps & { type?: '1A' | '2A' }> = ({ type = '1A', ...props }) => (
  <Suspense fallback={null}>
    {type === '1A' ? <Tree1AModel {...props} /> : <Tree2AModel {...props} />}
  </Suspense>
);

export const KayKitBush: React.FC<FoliageProps & { variant?: 1 | 2 }> = (props) => (
  <Suspense fallback={null}>
    <BushModel {...props} />
  </Suspense>
);

export const KayKitRock: React.FC<FoliageProps & { variant?: 1 | 2 }> = (props) => (
  <Suspense fallback={null}>
    <RockModel {...props} />
  </Suspense>
);
