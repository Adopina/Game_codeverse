import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { KINGDOMS } from '../../../../shared/constants/kingdoms.ts';
import { KayKitTree, KayKitRock, KayKitBush } from '../environment/KayKitFoliage';

interface KingdomRealmSceneProps {
  kingdomId: string;
}

export const KingdomRealmScene: React.FC<KingdomRealmSceneProps> = ({ kingdomId }) => {
  const kingdom = KINGDOMS[kingdomId] || KINGDOMS['logical-forest'];
  const portalVortexRef = useRef<THREE.Mesh>(null);
  const coreBeaconRef = useRef<THREE.Mesh>(null);

  const primaryColor = kingdom.themeColors?.primary || '#38bdf8';
  const ambientColor = kingdom.themeColors?.ambient || '#0b1329';
  const fogColor = kingdom.themeColors?.fog || '#060a17';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (portalVortexRef.current) {
      portalVortexRef.current.rotation.z = -t * 1.5;
    }
    if (coreBeaconRef.current) {
      coreBeaconRef.current.position.y = 3.5 + Math.sin(t * 2.0) * 0.25;
      coreBeaconRef.current.rotation.y = t * 0.8;
      coreBeaconRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
    }
  });

  return (
    <group>
      {/* 1. Dynamic Realm Atmosphere & Sky */}
      <color attach="background" args={[ambientColor]} />
      <fog attach="fog" args={[fogColor, 25, 140]} />

      {/* Atmospheric Lighting */}
      <ambientLight intensity={0.5} color={primaryColor} />
      <directionalLight
        castShadow
        position={[25, 35, 15]}
        intensity={2.2}
        color="#fffbeb"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[0, 4, 0]} color={primaryColor} intensity={3.5} distance={20} />

      {/* 2. Floating Island Plateau */}
      <mesh receiveShadow position={[0, -0.4, 0]}>
        <cylinderGeometry args={[36, 40, 1.4, 32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      {/* Inner Themed Resonant Ground Ring */}
      <mesh receiveShadow position={[0, 0.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4, 18, 32]} />
        <meshStandardMaterial
          color={primaryColor}
          emissive={primaryColor}
          emissiveIntensity={0.3}
          roughness={0.4}
        />
      </mesh>
      {/* Craggy Mountain Roots beneath Island */}
      <mesh position={[0, -12, 0]}>
        <coneGeometry args={[38, 22, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* 3. Central Dimensional Beacon & Kingdom Crest */}
      <group position={[0, 0, 0]}>
        {/* Ornate Plinth Base */}
        <mesh receiveShadow position={[0, 0.6, 0]}>
          <cylinderGeometry args={[2.8, 3.2, 1.2, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.4} />
        </mesh>
        {/* Floating Rotating Energy Polyhedron */}
        <mesh ref={coreBeaconRef} position={[0, 3.5, 0]}>
          <octahedronGeometry args={[1.4, 0]} />
          <meshStandardMaterial
            color={primaryColor}
            emissive={primaryColor}
            emissiveIntensity={2.8}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
        {/* Orbiting Quantum Rings */}
        <mesh position={[0, 3.5, 0]} rotation={[Math.PI / 4, 0, 0]}>
          <torusGeometry args={[2.4, 0.05, 8, 32]} />
          <meshBasicMaterial color={primaryColor} wireframe />
        </mesh>
      </group>

      {/* 4. Surrounding 3D Foliage & Prop Decor */}
      <KayKitTree position={[-8, 0.3, -6]} scale={1.2} type="1A" />
      <KayKitTree position={[9, 0.3, -7]} scale={1.1} type="2A" />
      <KayKitTree position={[-12, 0.3, 5]} scale={1.3} type="1A" />
      <KayKitTree position={[12, 0.3, 4]} scale={1.0} type="2A" />

      <KayKitBush position={[-5, 0.3, -3]} variant={1} />
      <KayKitBush position={[6, 0.3, -4]} variant={2} />
      <KayKitBush position={[-7, 0.3, 8]} variant={1} />
      <KayKitBush position={[7, 0.3, 9]} variant={2} />

      <KayKitRock position={[-9, 0.3, 0]} variant={1} scale={1.4} />
      <KayKitRock position={[9, 0.3, 1]} variant={2} scale={1.3} />

      {/* 5. Return Portal to Core Nexus at (0, 0, 22) */}
      <group position={[0, 0, 22]}>
        {/* Portal Base Tier */}
        <mesh receiveShadow position={[0, 0.2, 0]}>
          <cylinderGeometry args={[4.2, 4.6, 0.4, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        {/* Flanking Stone Pillars */}
        <mesh castShadow position={[-2.5, 3.0, 0]}>
          <cylinderGeometry args={[0.4, 0.5, 6.0, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[2.5, 3.0, 0]}>
          <cylinderGeometry args={[0.4, 0.5, 6.0, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        {/* Top Arch Lintel */}
        <mesh castShadow position={[0, 6.0, 0]}>
          <boxGeometry args={[5.8, 0.8, 1.0]} />
          <meshStandardMaterial color="#475569" roughness={0.5} />
        </mesh>
        {/* Swirling Azure Return Portal Vortex */}
        <mesh ref={portalVortexRef} position={[0, 3.2, 0]}>
          <circleGeometry args={[2.2, 24]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <pointLight position={[0, 3.2, 0]} color="#38bdf8" intensity={3.5} distance={8} />
      </group>
    </group>
  );
};
export default KingdomRealmScene;
