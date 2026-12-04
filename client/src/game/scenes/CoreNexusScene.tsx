import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useGameStore } from '@/stores/useGameStore';
import { NPCProfessorByte } from './NPCProfessorByte';
import { KINGDOMS } from '../../../../shared/constants/kingdoms.ts';
import type { KingdomId } from '../../../../shared/types/kingdom.ts';
import { KayKitTree, KayKitBush, KayKitRock } from '../environment/KayKitFoliage';

// ---------------------------------------------------------------------------
// 1. VIBRANT CELESTIAL ATMOSPHERE & VISIBLE FLOATING SKY ISLANDS
// ---------------------------------------------------------------------------
const EnchantedAtmosphere: React.FC = () => {
  const cloudsRef = useRef<THREE.Group>(null);
  const pollenRef = useRef<THREE.Points>(null);
  const floatingIslandsRef = useRef<THREE.Group>(null);

  // 400 floating sunlit golden pollen & flower petal motes
  const [pollenPositions, pollenColors] = useMemo(() => {
    const count = 400;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 65;
      positions[i * 3 + 1] = 0.5 + Math.random() * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 65;

      const rand = Math.random();
      if (rand < 0.45) {
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.90; colors[i * 3 + 2] = 0.35; // Golden sun mote
      } else if (rand < 0.75) {
        colors[i * 3] = 0.35; colors[i * 3 + 1] = 0.92; colors[i * 3 + 2] = 1.0; // Mana crystal spark
      } else {
        colors[i * 3] = 0.98; colors[i * 3 + 1] = 0.60; colors[i * 3 + 2] = 0.80; // Pink blossom petal
      }
    }
    return [positions, colors];
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = t * 0.005;
    }
    if (floatingIslandsRef.current) {
      floatingIslandsRef.current.position.y = Math.sin(t * 0.5) * 0.4;
    }
    if (pollenRef.current) {
      const pos = pollenRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < 400; i++) {
        pos[i * 3 + 1] += Math.sin(t * 1.2 + i) * 0.006;
        pos[i * 3] += Math.cos(t * 0.6 + i) * 0.004;
      }
      pollenRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Radiant Azure Daylight Sky Sphere */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[260, 32, 24]} />
        <meshBasicMaterial color="#38bdf8" side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* Atmospheric Horizon Light Blend Band */}
      <mesh position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[100, 255, 48]} />
        <meshBasicMaterial color="#e0f2fe" side={THREE.DoubleSide} transparent opacity={0.7} depthWrite={false} />
      </mesh>

      {/* Warm Golden Sun Orb */}
      <mesh position={[55, 80, 42]}>
        <sphereGeometry args={[10, 16, 16]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>

      {/* Drifting Stylized Low-Poly Cumulus Clouds */}
      <group ref={cloudsRef}>
        {[
          { pos: [55, 32, -50], s: 2.2 },
          { pos: [-60, 28, -55], s: 2.6 },
          { pos: [-70, 34, 40], s: 2.4 },
          { pos: [65, 27, 55], s: 2.0 },
          { pos: [0, 40, -80], s: 3.2 },
          { pos: [0, 30, 85], s: 2.5 }
        ].map((cloud, idx) => (
          <group key={`cloud-${idx}`} position={cloud.pos as [number, number, number]} scale={cloud.s}>
            <mesh position={[0, 0, 0]}><sphereGeometry args={[4.5, 7, 7]} /><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh>
            <mesh position={[3, -0.5, 1]}><sphereGeometry args={[3.4, 6, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh>
            <mesh position={[-3, -0.6, -1]}><sphereGeometry args={[3.2, 6, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh>
            <mesh position={[0, 1.8, 0]}><sphereGeometry args={[3.0, 6, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh>
          </group>
        ))}
      </group>

      {/* Prominent Distant Floating Sky Islands with Visible Cascading Waterfalls */}
      <group ref={floatingIslandsRef}>
        {[
          { pos: [48, 14, -42], scale: 1.5, flora: '#22c55e', hasCastle: true },
          { pos: [-52, 18, -45], scale: 1.8, flora: '#10b981', hasCastle: true },
          { pos: [-55, 10, 46], scale: 1.6, flora: '#34d399', hasCastle: false },
          { pos: [54, 15, 48], scale: 1.7, flora: '#22c55e', hasCastle: true },
          { pos: [0, 24, -65], scale: 2.4, flora: '#15803d', hasCastle: true }
        ].map((island, idx) => (
          <group key={`sky-island-${idx}`} position={island.pos as [number, number, number]}>
            {/* Rocky Cliff Roots underneath Island */}
            <mesh position={[0, -7 * island.scale, 0]}>
              <coneGeometry args={[11 * island.scale, 15 * island.scale, 7]} />
              <meshStandardMaterial color="#475569" roughness={0.9} />
            </mesh>
            {/* Lush Grass Island Plateau */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[11 * island.scale, 9.5 * island.scale, 1.8 * island.scale, 8]} />
              <meshStandardMaterial color={island.flora} roughness={0.8} />
            </mesh>
            {/* Cascading Sky Waterfall pouring from island cliff into clouds */}
            <mesh position={[4 * island.scale, -6 * island.scale, 2]}>
              <cylinderGeometry args={[0.7, 1.2, 13 * island.scale, 6]} />
              <meshStandardMaterial color="#38bdf8" transparent opacity={0.8} emissive="#0284c7" emissiveIntensity={0.6} />
            </mesh>
            {/* Castle Spires / Ancient Ruins on Island */}
            {island.hasCastle && (
              <group position={[0, 1.5 * island.scale, 0]}>
                <mesh position={[0, 3 * island.scale, 0]}>
                  <cylinderGeometry args={[1.8 * island.scale, 2.4 * island.scale, 6 * island.scale, 6]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.4} />
                </mesh>
                {/* Conical Castle Turret Roof */}
                <mesh position={[0, 7 * island.scale, 0]}>
                  <coneGeometry args={[2.2 * island.scale, 3.5 * island.scale, 6]} />
                  <meshStandardMaterial color="#3b82f6" roughness={0.6} />
                </mesh>
                {/* Floating Crystal Beacon atop Tower */}
                <mesh position={[0, 9.5 * island.scale, 0]}>
                  <octahedronGeometry args={[0.7 * island.scale, 0]} />
                  <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2.5} />
                </mesh>
              </group>
            )}
          </group>
        ))}
      </group>

      {/* Sunlit Pollen Motes */}
      <points ref={pollenRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pollenPositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[pollenColors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.38} vertexColors transparent opacity={0.85} sizeAttenuation />
      </points>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 2. DETAILED FANTASY FOLIAGE (EMERALD PUFF, SAKURA & MANA TREES + FLOWERBEDS)
// ---------------------------------------------------------------------------
interface FoliageTreeProps {
  position: [number, number, number];
  scale?: number;
  type?: 'emerald' | 'sakura' | 'mana';
}

const FoliageTree: React.FC<FoliageTreeProps> = ({
  position,
  scale = 1.0,
  type = 'emerald'
}) => {
  const canopyColor =
    type === 'sakura' ? '#f472b6' : type === 'mana' ? '#06b6d4' : '#22c55e';
  const trunkColor = type === 'sakura' ? '#581c87' : '#78350f';

  return (
    <group position={position} scale={scale}>
      {/* Sculpted Wood Trunk */}
      <mesh castShadow receiveShadow position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.22, 0.38, 2.8, 6]} />
        <meshStandardMaterial color={trunkColor} roughness={0.85} />
      </mesh>
      {/* Tiered Foliage Puffs */}
      <mesh castShadow position={[0, 2.9, 0]}>
        <dodecahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color={canopyColor} roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0.3, 3.9, 0.2]}>
        <dodecahedronGeometry args={[1.2, 1]} />
        <meshStandardMaterial color={canopyColor} roughness={0.7} />
      </mesh>
      <mesh castShadow position={[-0.2, 4.6, -0.1]}>
        <dodecahedronGeometry args={[0.9, 1]} />
        <meshStandardMaterial color={canopyColor} roughness={0.7} />
      </mesh>
      {/* Glowing Whimsical Fairy Mushroom at base */}
      <mesh position={[0.45, 0.15, 0.35]}>
        <coneGeometry args={[0.16, 0.22, 6]} />
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={1.8} />
      </mesh>
    </group>
  );
};

// Flower cluster component
const FlowerCluster: React.FC<{ position: [number, number, number]; color: string }> = ({ position, color }) => (
  <group position={position}>
    <mesh position={[0, 0.1, 0]}>
      <cylinderGeometry args={[0.35, 0.45, 0.18, 6]} />
      <meshStandardMaterial color="#15803d" roughness={0.9} />
    </mesh>
    {[-0.15, 0, 0.15].map((dx, i) => (
      <mesh key={i} position={[dx, 0.24, (i % 2 === 0 ? 0.08 : -0.08)]}>
        <sphereGeometry args={[0.1, 6, 6]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
      </mesh>
    ))}
  </group>
);

// Stone Lantern Stanchion
const StoneLantern: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.4, 0]}>
      <cylinderGeometry args={[0.12, 0.16, 0.8, 6]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.85, 0]}>
      <octahedronGeometry args={[0.16, 0]} />
      <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2.0} />
    </mesh>
    <mesh position={[0, 1.05, 0]}>
      <coneGeometry args={[0.22, 0.14, 6]} />
      <meshStandardMaterial color="#334155" roughness={0.6} />
    </mesh>
  </group>
);

// Concourse Park Bench (Matching Master Blueprint Assets)
const ParkBench: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
  position,
  rotationY = 0
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* White Marble Legs */}
    <mesh castShadow receiveShadow position={[-0.8, 0.25, 0]}>
      <boxGeometry args={[0.12, 0.5, 0.45]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
    <mesh castShadow receiveShadow position={[0.8, 0.25, 0]}>
      <boxGeometry args={[0.12, 0.5, 0.45]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
    {/* Polished Teak Wooden Slats */}
    <mesh castShadow position={[0, 0.46, 0]}>
      <boxGeometry args={[1.8, 0.08, 0.46]} />
      <meshStandardMaterial color="#b45309" roughness={0.6} />
    </mesh>
    <mesh castShadow position={[0, 0.8, -0.2]}>
      <boxGeometry args={[1.8, 0.38, 0.06]} />
      <meshStandardMaterial color="#b45309" roughness={0.6} />
    </mesh>
  </group>
);

// Heraldic Infinity Banner Post (Matching Master Blueprint Assets)
const InfinityBannerPost: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
  position,
  rotationY = 0
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Brass Post */}
    <mesh castShadow position={[0, 2.0, 0]}>
      <cylinderGeometry args={[0.06, 0.08, 4.0, 8]} />
      <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
    </mesh>
    {/* Top Finial */}
    <mesh position={[0, 4.08, 0]}>
      <sphereGeometry args={[0.14, 8, 8]} />
      <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2.0} />
    </mesh>
    {/* Crossbar */}
    <mesh position={[0.45, 3.65, 0]}>
      <boxGeometry args={[0.9, 0.04, 0.04]} />
      <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
    </mesh>
    {/* Royal Blue Banner */}
    <mesh position={[0.45, 2.65, 0]}>
      <boxGeometry args={[0.8, 1.9, 0.02]} />
      <meshStandardMaterial color="#1e3a8a" roughness={0.6} />
    </mesh>
    {/* Golden Infinity Crest (∞) */}
    <mesh position={[0.34, 2.75, 0.015]}>
      <torusGeometry args={[0.12, 0.025, 6, 16]} />
      <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.8} metalness={0.9} />
    </mesh>
    <mesh position={[0.56, 2.75, 0.015]}>
      <torusGeometry args={[0.12, 0.025, 6, 16]} />
      <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.8} metalness={0.9} />
    </mesh>
  </group>
);

// ---------------------------------------------------------------------------
// 3. MONUMENTAL SACRED SUN-CRYSTAL & REFLECTIVE WATER BASIN
// ---------------------------------------------------------------------------
const SacredSunCrystalSpire: React.FC = () => {
  const crystalCoreRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Group>(null);
  const shardsGroupRef = useRef<THREE.Group>(null);
  const waterRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Floating crystal core bobbing and slow regal rotation
    if (crystalCoreRef.current) {
      crystalCoreRef.current.position.y = 4.6 + Math.sin(t * 1.4) * 0.20;
      crystalCoreRef.current.rotation.y = t * 0.35;
      crystalCoreRef.current.rotation.x = Math.sin(t * 0.7) * 0.08;
    }

    // Outer golden sun-rune ring
    if (outerRingRef.current) {
      outerRingRef.current.position.y = 4.6 + Math.sin(t * 1.4) * 0.20;
      outerRingRef.current.rotation.z = t * 0.45;
      outerRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.5) * 0.08;
    }

    // Inner cyan mana-rune ring (counter-rotating)
    if (innerRingRef.current) {
      innerRingRef.current.position.y = 4.6 + Math.sin(t * 1.4) * 0.20;
      innerRingRef.current.rotation.z = -t * 0.6;
      innerRingRef.current.rotation.y = Math.sin(t * 0.8) * 0.1;
    }

    // 6 Satellite crystal shards orbiting the central crystal
    if (shardsGroupRef.current) {
      shardsGroupRef.current.rotation.y = t * 0.6;
    }

    // Water surface subtle pulsation
    if (waterRef.current) {
      waterRef.current.position.y = 0.28 + Math.sin(t * 1.8) * 0.015;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Grand Tiered Octagonal White Marble Dais (Radius 5.4m) */}
      <mesh receiveShadow position={[0, 0.08, 0]}>
        <cylinderGeometry args={[5.4, 5.7, 0.22, 32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh receiveShadow position={[0, 0.22, 0]}>
        <cylinderGeometry args={[4.6, 4.8, 0.18, 32]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
      </mesh>

      {/* 2. Sacred Turquoise Water Basin */}
      <mesh ref={waterRef} position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.2, 48]} />
        <meshStandardMaterial
          color="#06b6d4"
          emissive="#0284c7"
          emissiveIntensity={0.6}
          roughness={0.15}
          metalness={0.3}
        />
      </mesh>

      {/* Basin Outer Marble Curbing */}
      <mesh position={[0, 0.38, 0]}>
        <torusGeometry args={[4.3, 0.14, 8, 48]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>

      {/* 3. Four Classical Gilded Foundation Pedestals supporting the crystal */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, i) => {
        const x = Math.sin(angle) * 2.8;
        const z = Math.cos(angle) * 2.8;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh castShadow receiveShadow position={[0, 0.8, 0]}>
              <cylinderGeometry args={[0.32, 0.42, 1.4, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.55, 0]}>
              <boxGeometry args={[0.65, 0.16, 0.65]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.2} />
            </mesh>
          </group>
        );
      })}

      {/* 4. The Monumental Levitating Sun-Crystal Core */}
      <group position={[0, 0, 0]}>
        {/* Main Crystal Diamond Core */}
        <mesh ref={crystalCoreRef} castShadow>
          <octahedronGeometry args={[2.0, 0]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#00f0ff"
            emissiveIntensity={3.2}
            roughness={0.15}
            metalness={0.2}
            transparent
            opacity={0.94}
          />
        </mesh>

        {/* Outer Golden Sun-Rune Ring */}
        <group ref={outerRingRef}>
          <mesh>
            <torusGeometry args={[3.2, 0.12, 8, 36]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f59e0b"
              emissiveIntensity={2.4}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* Inner Cyan Mana-Rune Ring */}
        <group ref={innerRingRef}>
          <mesh>
            <torusGeometry args={[2.5, 0.08, 8, 32]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#00f0ff"
              emissiveIntensity={2.8}
            />
          </mesh>
        </group>

        {/* 6 Levitating Satellite Golden Shards */}
        <group ref={shardsGroupRef} position={[0, 4.6, 0]}>
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const shardAngle = (idx / 6) * Math.PI * 2;
            const sx = Math.sin(shardAngle) * 3.8;
            const sz = Math.cos(shardAngle) * 3.8;
            return (
              <mesh key={idx} position={[sx, Math.sin(idx) * 0.35, sz]} rotation={[0.2, shardAngle, 0]}>
                <octahedronGeometry args={[0.32, 0]} />
                <meshStandardMaterial
                  color="#fbbf24"
                  emissive="#f59e0b"
                  emissiveIntensity={3.0}
                  metalness={0.9}
                  roughness={0.1}
                />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Celestial Cyan Sun-Beam Light */}
      <pointLight position={[0, 4.6, 0]} color="#00f0ff" intensity={6.5} distance={24} />
      <pointLight position={[0, 1.2, 0]} color="#38bdf8" intensity={3.5} distance={12} />
    </group>
  );
};

// ---------------------------------------------------------------------------
// 4. ARCHITECTURAL KINGDOM PORTAL SHRINE
// ---------------------------------------------------------------------------
interface PortalShrineProps {
  id: KingdomId;
  name: string;
  topic: string;
  angle: number;
  radius: number;
  isOpen: boolean;
  color: string;
}

const EnchantedPortalShrine: React.FC<PortalShrineProps> = ({
  name: _name,
  topic: _topic,
  angle,
  radius,
  isOpen,
  color
}) => {
  const vortexRef = useRef<THREE.Mesh>(null);
  const sealRef = useRef<THREE.Mesh>(null);
  const crestRef = useRef<THREE.Group>(null);

  const posX = Math.sin(angle) * radius;
  const posZ = -Math.cos(angle) * radius;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (vortexRef.current && isOpen) {
      vortexRef.current.rotation.z = -t * 1.8;
    }
    if (sealRef.current && !isOpen) {
      sealRef.current.rotation.z = t * 0.3;
    }
    if (crestRef.current) {
      crestRef.current.position.y = 8.5 + Math.sin(t * 1.6 + angle) * 0.16;
      crestRef.current.rotation.y = t * 0.8;
    }
  });

  return (
    <group position={[posX, 0, posZ]} rotation={[0, -angle, 0]}>
      {/* 1. Grand Marble Portal Plinth */}
      <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
        <boxGeometry args={[7.2, 0.5, 4.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh receiveShadow position={[0, 0.52, 0]}>
        <boxGeometry args={[6.2, 0.15, 3.4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>

      {/* Flanking Floral Planter Urns */}
      {[-3.4, 3.4].map((px, idx) => (
        <group key={`planter-${idx}`} position={[px, 0.5, 2.5]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.5, 0.35, 0.7, 8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <dodecahedronGeometry args={[0.6, 1]} />
            <meshStandardMaterial color="#22c55e" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <sphereGeometry args={[0.25, 6, 6]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}

      {/* 2. Classical Fluted White Marble Columns with Gold Trim */}
      <group position={[-2.4, 3.6, 0]}>
        <mesh castShadow receiveShadow position={[0, -3.2, 0]}><boxGeometry args={[1.2, 0.8, 1.2]} /><meshStandardMaterial color="#e2e8f0" roughness={0.4} /></mesh>
        <mesh castShadow receiveShadow><cylinderGeometry args={[0.48, 0.54, 6.0, 12]} /><meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.1} /></mesh>
        <mesh castShadow position={[0, 3.2, 0]}><boxGeometry args={[1.2, 0.6, 1.2]} /><meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.3} /></mesh>
        <mesh position={[0.4, 0, 0.35]}><cylinderGeometry args={[0.1, 0.15, 5.0, 6]} /><meshStandardMaterial color="#15803d" roughness={0.9} /></mesh>
      </group>

      <group position={[2.4, 3.6, 0]}>
        <mesh castShadow receiveShadow position={[0, -3.2, 0]}><boxGeometry args={[1.2, 0.8, 1.2]} /><meshStandardMaterial color="#e2e8f0" roughness={0.4} /></mesh>
        <mesh castShadow receiveShadow><cylinderGeometry args={[0.48, 0.54, 6.0, 12]} /><meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.1} /></mesh>
        <mesh castShadow position={[0, 3.2, 0]}><boxGeometry args={[1.2, 0.6, 1.2]} /><meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.3} /></mesh>
        <mesh position={[-0.4, 0, 0.35]}><cylinderGeometry args={[0.1, 0.15, 5.0, 6]} /><meshStandardMaterial color="#15803d" roughness={0.9} /></mesh>
      </group>

      {/* 3. Grand Classical Arch Pediment Header */}
      <group position={[0, 7.2, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[6.2, 0.9, 1.4]} /><meshStandardMaterial color="#f8fafc" roughness={0.3} /></mesh>
        <mesh position={[0, 0.1, 0.72]}>
          <boxGeometry args={[1.5, 0.8, 0.1]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isOpen ? 2.5 : 1.0} metalness={0.8} />
        </mesh>
      </group>

      {/* 4. Portal Gateway Aperture */}
      {isOpen ? (
        // ACTIVE GATE: Logical Forest Swirling Viridian Vortex with Golden Ring & Heraldic Banner
        <group position={[0, 3.6, 0]}>
          <mesh ref={vortexRef}>
            <circleGeometry args={[2.2, 32]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={3.2} transparent opacity={0.92} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, -0.05]}>
            <ringGeometry args={[1.6, 2.4, 32]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2.2} transparent opacity={0.85} side={THREE.DoubleSide} />
          </mesh>
          <pointLight color="#10b981" intensity={4.5} distance={16} />

          {/* Floating Active Realm Banner atop Arch */}
          <group position={[0, 4.3, 0.8]}>
            <mesh>
              <boxGeometry args={[3.2, 0.6, 0.12]} />
              <meshStandardMaterial color="#065f46" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.07]}>
              <boxGeometry args={[3.0, 0.45, 0.02]} />
              <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.8} />
            </mesh>
          </group>
        </group>
      ) : (
        // DORMANT GATE: Translucent Stained-Glass Barrier with 3D Glowing Padlock
        <group position={[0, 3.6, 0]}>
          <mesh ref={sealRef}>
            <circleGeometry args={[2.2, 24]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} transparent opacity={0.5} side={THREE.DoubleSide} />
          </mesh>

          {/* 3D Glowing Padlock Symbol (Matching Blueprint Locked Portals) */}
          <group position={[0, 0, 0.12]}>
            {/* Shackle */}
            <mesh position={[0, 0.48, 0]}>
              <torusGeometry args={[0.38, 0.08, 8, 16, Math.PI]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} emissive="#f59e0b" emissiveIntensity={1.2} />
            </mesh>
            {/* Lock Body */}
            <mesh castShadow position={[0, 0, 0]}>
              <boxGeometry args={[0.9, 0.75, 0.22]} />
              <meshStandardMaterial color="#78350f" roughness={0.5} metalness={0.6} />
            </mesh>
            {/* Golden Faceplate */}
            <mesh position={[0, 0, 0.12]}>
              <boxGeometry args={[0.76, 0.62, 0.02]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.3} emissive="#f59e0b" emissiveIntensity={0.8} />
            </mesh>
            {/* Keyhole */}
            <mesh position={[0, 0.04, 0.14]}>
              <circleGeometry args={[0.07, 8]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0, -0.06, 0.14]}>
              <boxGeometry args={[0.06, 0.12, 0.01]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
            <pointLight color="#f59e0b" intensity={2.0} distance={4} />
          </group>
        </group>
      )}

      {/* 5. Floating Levitating Kingdom Crystal Emblem */}
      <group ref={crestRef} position={[0, 8.5, 0]}>
        <mesh>
          <octahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isOpen ? 3.2 : 1.5} roughness={0.2} />
        </mesh>
      </group>

      <pointLight position={[0, 4.0, 1.5]} color={color} intensity={isOpen ? 4.5 : 1.5} distance={15} />
    </group>
  );
};

// ---------------------------------------------------------------------------
// 5. CELESTIAL ORRERY TERMINAL STANCHION (SOLAR SYSTEM SCOPE MATRIX INTERFACE)
// ---------------------------------------------------------------------------
const CelestialOrreryTerminal: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const playerPos = usePlayerStore((s) => s.position);
  const setInteractable = usePlayerStore((s) => s.setInteractable);
  const toggleKingdomsMap = useGameStore((s) => s.toggleKingdomsMap);

  const orreryRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (orreryRef.current) {
      orreryRef.current.rotation.y = t * 0.6;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.8;
    }

    const dist = Math.hypot(playerPos[0] - position[0], playerPos[2] - position[2]);
    if (dist < 3.5) {
      setInteractable({
        id: 'celestial_orrery_terminal',
        type: 'terminal',
        title: 'Celestial Matrix Orrery',
        actionPrompt: 'Access Celestial Orrery (Solar Scope)',
        data: {}
      });
    }
  });

  return (
    <group position={position} onClick={toggleKingdomsMap}>
      {/* Tiered White Marble Stanchion */}
      <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.55, 0.75, 0.8, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.7, 0.55, 0.15, 12]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Floating Holographic Orrery Globe & Orbiting Realms */}
      <group ref={orreryRef} position={[0, 1.45, 0]}>
        <mesh>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={3.5} />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.52, 0.02, 6, 24]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2.5} />
        </mesh>

        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.52, 0, Math.cos(a) * 0.52]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={3.0} />
            </mesh>
          );
        })}
      </group>

      <pointLight position={[0, 1.5, 0]} color="#00f0ff" intensity={2.2} distance={5} />
    </group>
  );
};

// ---------------------------------------------------------------------------
// 6. GRAND CONCOURSE CITADEL ARCHITECTURE
// ---------------------------------------------------------------------------
export const CoreNexusScene: React.FC = () => {
  const portalList = [
    { id: 'logical-forest' as KingdomId, angle: 0, isOpen: true, color: '#10b981' },
    { id: 'java-kingdom' as KingdomId, angle: Math.PI * 0.25, isOpen: true, color: '#f97316' },
    { id: 'python-wilds' as KingdomId, angle: Math.PI * 0.5, isOpen: true, color: '#3b82f6' },
    { id: 'webcity' as KingdomId, angle: Math.PI * 0.75, isOpen: true, color: '#ec4899' },
    { id: 'data-district' as KingdomId, angle: Math.PI * 1.0, isOpen: true, color: '#8b5cf6' },
    { id: 'cloud-skywalker' as KingdomId, angle: Math.PI * 1.25, isOpen: true, color: '#06b6d4' },
    { id: 'cyber-fortress' as KingdomId, angle: Math.PI * 1.5, isOpen: true, color: '#ef4444' },
    { id: 'ai-laboratory' as KingdomId, angle: Math.PI * 1.75, isOpen: true, color: '#a855f7' }
  ];

  return (
    <group>
      {/* 1. Radiant Daylight Atmosphere & Visible Floating Sky Islands */}
      <EnchantedAtmosphere />

      {/* 2. Natural Sunlit Lighting Setup */}
      <directionalLight
        castShadow
        position={[35, 55, 25]}
        intensity={2.3}
        color="#fffbeb"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={100}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
        shadow-bias={-0.0004}
      />
      <hemisphereLight args={['#7dd3fc', '#15803d', 1.2]} />
      <ambientLight intensity={0.45} color="#f8fafc" />

      {/* 3. The Main Floating Sky Island Body */}
      {/* Sculpted Mountain Rock Roots beneath Island with Multi-tiered Strata */}
      <group position={[0, -1, 0]}>
        {/* Upper Rock Shelf */}
        <mesh position={[0, -3.5, 0]}>
          <cylinderGeometry args={[28.5, 24, 7, 32]} />
          <meshStandardMaterial color="#475569" roughness={0.9} />
        </mesh>
        {/* Middle Craggy Inverted Mountain Shelf */}
        <mesh position={[0, -10, 0]}>
          <cylinderGeometry args={[24, 14, 8, 24]} />
          <meshStandardMaterial color="#334155" roughness={0.95} />
        </mesh>
        {/* Lower Craggy Stalactite Root */}
        <mesh position={[0, -18, 0]}>
          <coneGeometry args={[14, 12, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={1.0} />
        </mesh>
        {/* Hanging Cyan & Violet Crystal Veins under the Crag */}
        {[-8, 0, 8].map((cx, i) => (
          <mesh key={i} position={[cx, -16, (i % 2 === 0 ? 5 : -5)]}>
            <octahedronGeometry args={[0.8, 0]} />
            <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2.5} />
          </mesh>
        ))}
      </group>

      {/* Lush Green Grass Plateau Layer (Radius 28m) */}
      <mesh receiveShadow position={[0, -0.15, 0]}>
        <cylinderGeometry args={[28, 28.5, 0.4, 48]} />
        <meshStandardMaterial color="#22c55e" roughness={0.8} />
      </mesh>

      {/* Concentric Sunlit White Marble Promenade Rings */}
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.8, 11.2, 48]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh receiveShadow position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[14.0, 19.5, 48]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* Perimeter White Marble Balustrade with Inlaid Cyan Crystals */}
      <mesh position={[0, 0.45, 0]}>
        <torusGeometry args={[27.8, 0.12, 8, 64]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {Array.from({ length: 32 }).map((_, idx) => {
        const theta = (idx / 32) * Math.PI * 2;
        const px = Math.sin(theta) * 27.8;
        const pz = -Math.cos(theta) * 27.8;
        return (
          <mesh key={`stanchion-${idx}`} position={[px, 0.25, pz]}>
            <cylinderGeometry args={[0.08, 0.1, 0.6, 6]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
        );
      })}

      {/* 4. Four Grand Classical Citadel Castle Towers at Diagonals */}
      {[Math.PI * 0.125, Math.PI * 0.625, Math.PI * 1.125, Math.PI * 1.625].map((angle, idx) => {
        const tx = Math.sin(angle) * 26.5;
        const tz = -Math.cos(angle) * 26.5;
        return (
          <group key={`citadel-tower-${idx}`} position={[tx, 0, tz]}>
            {/* Tower Base */}
            <mesh castShadow receiveShadow position={[0, 6, 0]}>
              <cylinderGeometry args={[2.0, 2.5, 12, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.4} />
            </mesh>
            {/* Arched Balcony Trim */}
            <mesh position={[0, 12.2, 0]}>
              <cylinderGeometry args={[2.4, 2.0, 0.8, 8]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.7} />
            </mesh>
            {/* Conical Skyward Turret Roof */}
            <mesh position={[0, 15.5, 0]}>
              <coneGeometry args={[2.5, 6, 8]} />
              <meshStandardMaterial color="#2563eb" roughness={0.5} />
            </mesh>
            {/* Floating Crystalline Beacon Tip */}
            <mesh position={[0, 19.5, 0]}>
              <octahedronGeometry args={[0.8, 0]} />
              <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2.5} />
            </mesh>
          </group>
        );
      })}

      {/* 5. Eight Carved Marble Bridges to Portals */}
      {portalList.map((portal) => (
        <group key={`causeway-${portal.id}`} rotation={[0, -portal.angle, 0]}>
          <mesh receiveShadow position={[0, 0.08, -12]}>
            <boxGeometry args={[3.4, 0.16, 15]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          <mesh position={[-1.75, 0.35, -12]}><boxGeometry args={[0.15, 0.45, 15]} /><meshStandardMaterial color="#f1f5f9" roughness={0.3} /></mesh>
          <mesh position={[1.75, 0.35, -12]}><boxGeometry args={[0.15, 0.45, 15]} /><meshStandardMaterial color="#f1f5f9" roughness={0.3} /></mesh>
          <mesh position={[0, 0.17, -12]}>
            <boxGeometry args={[0.2, 0.02, 14.5]} />
            <meshStandardMaterial color={portal.color} emissive={portal.color} emissiveIntensity={portal.isOpen ? 2.5 : 0.8} />
          </mesh>
        </group>
      ))}

      {/* 6. Cascading Sky Waterfalls spilling off the island edge into the clouds */}
      {[-0.35, 0.35].map((xOffset, idx) => (
        <mesh key={`waterfall-${idx}`} position={[xOffset * 22, -6, -27]}>
          <cylinderGeometry args={[1.2, 2.0, 16, 8]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.2} transparent opacity={0.8} roughness={0.1} />
        </mesh>
      ))}

      {/* 7. Stylized Low-Poly Fantasy Trees & Whimsical Foliage */}
      {/* Emerald Trees */}
      <FoliageTree position={[-8.5, 0, 7.5]} scale={1.2} type="emerald" />
      <FoliageTree position={[9.0, 0, 8.0]} scale={1.1} type="emerald" />
      <FoliageTree position={[-14.0, 0, -5.5]} scale={1.3} type="emerald" />
      <FoliageTree position={[13.5, 0, -6.0]} scale={1.2} type="emerald" />
      
      {/* Sakura Pink Trees */}
      <FoliageTree position={[-7.5, 0, -15.0]} scale={1.2} type="sakura" />
      <FoliageTree position={[8.0, 0, -14.5]} scale={1.2} type="sakura" />

      {/* Cyan Mana Trees */}
      <FoliageTree position={[-16.0, 0, 12.0]} scale={1.1} type="mana" />
      <FoliageTree position={[16.0, 0, 12.0]} scale={1.1} type="mana" />

      {/* Stone Lanterns lining pathways */}
      <StoneLantern position={[-2.4, 0, 8.0]} />
      <StoneLantern position={[2.4, 0, 8.0]} />
      <StoneLantern position={[-8.0, 0, 2.4]} />
      <StoneLantern position={[8.0, 0, 2.4]} />

      {/* Concourse Park Benches (Matching Blueprint World Assets) */}
      <ParkBench position={[-5.8, 0, 7.8]} rotationY={0.3} />
      <ParkBench position={[5.8, 0, 7.8]} rotationY={-0.3} />
      <ParkBench position={[-11.5, 0, -4.5]} rotationY={Math.PI * 0.4} />
      <ParkBench position={[11.5, 0, -4.5]} rotationY={-Math.PI * 0.4} />

      {/* Heraldic Infinity Banners (Matching Blueprint World Assets) */}
      <InfinityBannerPost position={[-2.8, 0, 5.0]} rotationY={0.1} />
      <InfinityBannerPost position={[2.8, 0, 5.0]} rotationY={-0.1} />
      <InfinityBannerPost position={[-2.8, 0, -10.0]} rotationY={0} />
      <InfinityBannerPost position={[2.8, 0, -10.0]} rotationY={0} />

      {/* Colorful Flower Clusters */}
      <FlowerCluster position={[-4.5, 0, 6.0]} color="#ef4444" />
      <FlowerCluster position={[4.5, 0, 6.0]} color="#f59e0b" />
      <FlowerCluster position={[-10.5, 0, 3.0]} color="#ec4899" />
      <FlowerCluster position={[10.5, 0, 3.0]} color="#8b5cf6" />
      <FlowerCluster position={[-4.0, 0, -11.0]} color="#3b82f6" />
      <FlowerCluster position={[4.0, 0, -11.0]} color="#10b981" />

      {/* 8. Monumental Sacred Sun-Crystal & Basin */}
      <SacredSunCrystalSpire />

      {/* KayKit 3D Stylized Foliage & Props across Nexus Promenades */}
      <KayKitTree position={[-14.5, 0, -8.5]} scale={1.2} type="1A" />
      <KayKitTree position={[14.5, 0, -8.5]} scale={1.2} type="2A" />
      <KayKitTree position={[-10.0, 0, 14.5]} scale={1.1} type="1A" />
      <KayKitTree position={[10.0, 0, 14.5]} scale={1.1} type="2A" />
      <KayKitBush position={[-6.5, 0, 9.5]} variant={1} />
      <KayKitBush position={[6.5, 0, 9.5]} variant={2} />
      <KayKitBush position={[-13.0, 0, -3.0]} variant={1} />
      <KayKitBush position={[13.0, 0, -3.0]} variant={2} />
      <KayKitRock position={[-8.5, 0, 10.5]} variant={1} />
      <KayKitRock position={[8.5, 0, 10.5]} variant={2} />

      {/* 9. Eight Enchanted Dimensional Portal Shrines */}
      {portalList.map((portal) => {
        const kingdom = KINGDOMS[portal.id];
        return (
          <EnchantedPortalShrine
            key={portal.id}
            id={portal.id}
            name={kingdom ? kingdom.name : portal.id}
            topic={kingdom ? kingdom.topic : ''}
            angle={portal.angle}
            radius={22}
            isOpen={portal.isOpen}
            color={portal.color}
          />
        );
      })}

      {/* 10. Professor Byte Scholar Mentor & Celestial Orrery Terminal */}
      <NPCProfessorByte position={[0, 0, -4.5]} rotationY={0} />
      <CelestialOrreryTerminal position={[4.2, 0, -4.5]} />

      {/* 11. Soft Azure Sky Fog */}
      <fog attach="fog" args={['#bae6fd', 50, 220]} />
    </group>
  );
};
export default CoreNexusScene;
