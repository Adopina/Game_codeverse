import React, { useRef, useEffect, useMemo, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

useGLTF.preload('/models/characters/byte7.glb');

interface Byte7DroneProps {
  playerPosition: [number, number, number];
  playerRotationY: number;
}

const Byte7Model: React.FC<Byte7DroneProps> = ({
  playerPosition,
  playerRotationY
}) => {
  const droneGroupRef = useRef<THREE.Group>(null);
  const currentPos = useRef(
    new THREE.Vector3(playerPosition[0] + 0.65, playerPosition[1] + 1.45, playerPosition[2] - 0.35)
  );

  const { scene, animations } = useGLTF('/models/characters/byte7.glb');
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, droneGroupRef);

  useEffect(() => {
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (mat) {
          // Boost emissive for ocular lights and thrusters
          if (mat.name && (mat.name.includes('light') || mat.name.includes('thruster') || mat.name.includes('eye'))) {
            mat.emissive = new THREE.Color('#00f0ff');
            mat.emissiveIntensity = 2.5;
          }
        }
      }
    });

    if (actions && actions['sphere body|sphere bodyAction']) {
      actions['sphere body|sphere bodyAction'].play();
    }
  }, [clone, actions]);

  useFrame(({ clock }, delta) => {
    if (!droneGroupRef.current) return;
    const t = clock.getElapsedTime();

    // Cheerful hovering bounce
    const hoverBob = Math.sin(t * 3.2) * 0.08;
    const offset = new THREE.Vector3(0.65, 1.45 + hoverBob, -0.4);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), playerRotationY);

    const targetPos = new THREE.Vector3(
      playerPosition[0] + offset.x,
      playerPosition[1] + offset.y,
      playerPosition[2] + offset.z
    );

    // Smooth lerp follow
    currentPos.current.lerp(targetPos, Math.min(delta * 6.5, 1.0));
    droneGroupRef.current.position.copy(currentPos.current);

    // Playful banking & curious head tilting
    droneGroupRef.current.rotation.y = playerRotationY + Math.sin(t * 1.5) * 0.12;
    droneGroupRef.current.rotation.z = Math.sin(t * 2.2) * 0.06;
  });

  return (
    <group ref={droneGroupRef} dispose={null} scale={1.0}>
      <primitive object={clone} />
      {/* Soft cyan aura around companion drone */}
      <pointLight position={[0, 0, 0]} intensity={1.5} distance={2.5} color="#00f0ff" />
    </group>
  );
};

export const Byte7Drone: React.FC<Byte7DroneProps> = (props) => {
  return (
    <Suspense fallback={null}>
      <Byte7Model {...props} />
    </Suspense>
  );
};

export default Byte7Drone;
