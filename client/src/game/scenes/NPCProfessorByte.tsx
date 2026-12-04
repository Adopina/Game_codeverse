import React, { useRef, useMemo, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

useGLTF.preload('/models/characters/professor_byte.glb');

interface NPCProfessorByteProps {
  position?: [number, number, number];
  rotationY?: number;
}

const ProfessorByteModel: React.FC<NPCProfessorByteProps> = ({
  position = [0, 0, -4.5],
  rotationY = 0
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const astrolabeRef = useRef<THREE.Group>(null);
  const bookRef = useRef<THREE.Group>(null);

  const { scene } = useGLTF('/models/characters/professor_byte.glb');
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);

  useMemo(() => {
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [clone]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Gentle wise breathing and hover
    if (groupRef.current) {
      groupRef.current.position.y = (position[1] || 0) + Math.sin(t * 1.6) * 0.02;
    }

    // Floating celestial manuscript
    if (bookRef.current) {
      bookRef.current.position.y = 1.08 + Math.sin(t * 2.2) * 0.025;
      bookRef.current.rotation.z = Math.sin(t * 1.4) * 0.03;
    }

    // Rotating celestial astrolabe rings above lectern
    if (astrolabeRef.current) {
      astrolabeRef.current.rotation.y = t * 0.8;
      astrolabeRef.current.rotation.z = Math.sin(t * 0.6) * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      {/* 3D Professor Byte GLB Mesh */}
      <group position={[0, 1.0, 0]} scale={0.95}>
        <primitive object={clone} />
      </group>

      {/* Floating Holographic Celestial Manuscript */}
      <group ref={bookRef} position={[0.42, 1.08, 0.42]} rotation={[0.2, -0.4, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.04, 0.38]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <planeGeometry args={[0.24, 0.34]} />
          <meshBasicMaterial color="#e0f2fe" />
        </mesh>
        <pointLight position={[0, 0.1, 0]} color="#38bdf8" intensity={1.5} distance={1.8} />
      </group>

      {/* Rotating Astrolabe Data Rings */}
      <group ref={astrolabeRef} position={[-0.45, 1.25, 0.35]}>
        <mesh>
          <torusGeometry args={[0.18, 0.015, 6, 24]} />
          <meshBasicMaterial color="#fbbf24" wireframe />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.14, 0.012, 6, 24]} />
          <meshBasicMaterial color="#00f0ff" wireframe />
        </mesh>
      </group>

      {/* Ornate Plinth Base */}
      <mesh receiveShadow position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.9, 1.0, 0.16, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.65, 0.85, 24]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.8} />
      </mesh>

      {/* Dialogue Interaction Indicator */}
      <pointLight position={[0, 1.8, 0]} intensity={1.8} distance={4} color="#38bdf8" />
    </group>
  );
};

export const NPCProfessorByte: React.FC<NPCProfessorByteProps> = (props) => {
  return (
    <Suspense fallback={null}>
      <ProfessorByteModel {...props} />
    </Suspense>
  );
};

export default NPCProfessorByte;
