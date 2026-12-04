import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useProgressionStore } from '@/stores/useProgressionStore';
import { useQualityStore } from '@/stores/useQualityStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { KayKitTree, KayKitBush, KayKitRock } from '../environment/KayKitFoliage';

// ---------------------------------------------------------------------------
// 1. ANCIENT CANOPY FANTASY TREE
// ---------------------------------------------------------------------------
const AncientForestTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  type?: 'giant' | 'emerald' | 'mystic' | 'cherry';
}> = ({ position, scale = 1.0, type = 'emerald' }) => {
  const foliageColor =
    type === 'giant'
      ? '#047857'
      : type === 'mystic'
      ? '#7c3aed'
      : type === 'cherry'
      ? '#f472b6'
      : '#10b981';

  const trunkColor = type === 'mystic' ? '#334155' : '#78350f';

  return (
    <group position={position} scale={scale}>
      {/* Sculpted Low-Poly Trunk with Flared Buttress Roots */}
      <mesh castShadow receiveShadow position={[0, 2.2 * scale, 0]}>
        <cylinderGeometry args={[0.35 * scale, 0.75 * scale, 4.4 * scale, 7]} />
        <meshStandardMaterial color={trunkColor} roughness={0.85} />
      </mesh>
      {/* Buttress Roots */}
      {[0, 2, 4].map((ang, i) => (
        <mesh
          key={i}
          castShadow
          position={[Math.sin(ang) * 0.6 * scale, 0.4 * scale, Math.cos(ang) * 0.6 * scale]}
          rotation={[0.3, ang, 0]}
        >
          <coneGeometry args={[0.35 * scale, 1.2 * scale, 5]} />
          <meshStandardMaterial color={trunkColor} roughness={0.9} />
        </mesh>
      ))}

      {/* Layered Organic Low-Poly Foliage Canopies */}
      <mesh castShadow position={[0, 4.8 * scale, 0]}>
        <dodecahedronGeometry args={[2.0 * scale, 1]} />
        <meshStandardMaterial color={foliageColor} roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0.7 * scale, 5.8 * scale, 0.3 * scale]}>
        <dodecahedronGeometry args={[1.5 * scale, 1]} />
        <meshStandardMaterial color={foliageColor} roughness={0.65} />
      </mesh>
      <mesh castShadow position={[-0.6 * scale, 5.4 * scale, -0.4 * scale]}>
        <dodecahedronGeometry args={[1.4 * scale, 1]} />
        <meshStandardMaterial color={foliageColor} roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0, 6.8 * scale, 0]}>
        <dodecahedronGeometry args={[1.1 * scale, 1]} />
        <meshStandardMaterial color={foliageColor} roughness={0.6} />
      </mesh>

      {/* Bioluminescent Spore Drops hanging from Giant Trees */}
      {type === 'giant' && (
        <group position={[0, 3.8 * scale, 0]}>
          {[-1.2, 1.2].map((x, i) => (
            <mesh key={i} position={[x * scale, -0.4 * scale, 0.6 * scale]}>
              <sphereGeometry args={[0.15 * scale, 6, 6]} />
              <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2.5} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------
// 2. BIOLUMINESCENT FOREST MUSHROOM CLUSTER
// ---------------------------------------------------------------------------
const GlowingMushroomCluster: React.FC<{
  position: [number, number, number];
  color?: string;
}> = ({ position, color = '#00f0ff' }) => {
  return (
    <group position={position}>
      {/* Mushroom Stems */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.06, 0.1, 0.5, 6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      <mesh position={[0.3, 0.18, 0.15]} rotation={[0.1, 0.2, 0.2]}>
        <cylinderGeometry args={[0.04, 0.08, 0.36, 6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>

      {/* Bioluminescent Caps */}
      <mesh position={[0, 0.52, 0]}>
        <coneGeometry args={[0.32, 0.25, 7]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.0} roughness={0.3} />
      </mesh>
      <mesh position={[0.3, 0.38, 0.15]} rotation={[0.1, 0.2, 0.2]}>
        <coneGeometry args={[0.22, 0.18, 7]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.0} roughness={0.3} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 3. PUZZLE INTERACTION ALTAR (Triggers Visual Coding Workspace)
// ---------------------------------------------------------------------------
interface PuzzleAltarProps {
  position: [number, number, number];
  levelId: string;
  title: string;
  isCompleted: boolean;
  onInteract: () => void;
}

const PuzzleAltar: React.FC<PuzzleAltarProps> = ({
  position,
  levelId,
  title: _title,
  isCompleted,
  onInteract
}) => {
  const crystalRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Group>(null);
  const playerPos = usePlayerStore((s) => s.position);
  const setInteractable = usePlayerStore((s) => s.setInteractable);

  // Measure proximity to player to display [E] prompt
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (crystalRef.current) {
      crystalRef.current.position.y = 1.35 + Math.sin(t * 2.0) * 0.08;
      crystalRef.current.rotation.y = t * 0.8;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.5;
    }

    const dist = Math.hypot(playerPos[0] - position[0], playerPos[2] - position[2]);
    if (dist < 3.2) {
      setInteractable({
        id: `puzzle_${levelId}`,
        type: 'terminal',
        title: `Trial ${levelId}`,
        actionPrompt: `Solve Trial ${levelId} (Terminal)`,
        data: { levelId }
      });
    }
  });

  return (
    <group position={position} onClick={onInteract}>
      {/* Stone Altar Plinth */}
      <mesh receiveShadow position={[0, 0.3, 0]}>
        <cylinderGeometry args={[1.2, 1.4, 0.6, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      {/* Glowing Rune Ring Inlaid in Stone */}
      <mesh receiveShadow position={[0, 0.61, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 1.0, 16]} />
        <meshStandardMaterial
          color={isCompleted ? '#10b981' : '#38bdf8'}
          emissive={isCompleted ? '#10b981' : '#0284c7'}
          emissiveIntensity={1.8}
        />
      </mesh>

      {/* Floating Rotating Code Matrix Crystal */}
      <mesh ref={crystalRef} position={[0, 1.35, 0]}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color={isCompleted ? '#10b981' : '#f59e0b'}
          emissive={isCompleted ? '#10b981' : '#f59e0b'}
          emissiveIntensity={isCompleted ? 2.5 : 3.0}
        />
      </mesh>

      {/* Rotating Cyber Ring */}
      <group ref={ringRef} position={[0, 1.35, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.62, 0.03, 6, 24]} />
          <meshStandardMaterial
            color={isCompleted ? '#10b981' : '#38bdf8'}
            emissive={isCompleted ? '#10b981' : '#00f0ff'}
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>

      {/* Status Pillar Light */}
      <pointLight
        position={[0, 1.4, 0]}
        color={isCompleted ? '#10b981' : '#f59e0b'}
        intensity={2.8}
        distance={6}
      />
    </group>
  );
};

// ---------------------------------------------------------------------------
// 4. MAIN LOGICAL FOREST WORLD ENVIRONMENT COMPONENT
// ---------------------------------------------------------------------------
export const LogicalForestScene: React.FC = () => {
  const flags = useProgressionStore((s) => s.restorationFlags);
  const openCodingWorkspace = useProgressionStore((s) => s.openCodingWorkspace);
  const completedLevels = useProgressionStore((s) => s.completedLevelIds);
  const enableShadows = useQualityStore((s) => s.enableShadows);
  const shadowResolution = useQualityStore((s) => s.shadowResolution);
  const viewDistance = useQualityStore((s) => s.viewDistance);

  const waterRef = useRef<THREE.Mesh>(null);
  const memoryTreeGlowRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (waterRef.current) {
      waterRef.current.position.y = -0.15 + Math.sin(t * 1.5) * 0.02;
    }
    if (memoryTreeGlowRef.current && flags.memoryTree) {
      memoryTreeGlowRef.current.intensity = 4.0 + Math.sin(t * 3.0) * 1.5;
    }
  });

  return (
    <group>
      {/* 1. ATMOSPHERE & LIGHTING */}
      <directionalLight
        castShadow={enableShadows}
        position={[30, 45, -20]}
        intensity={2.4}
        color="#fffbeb"
        shadow-mapSize-width={shadowResolution}
        shadow-mapSize-height={shadowResolution}
        shadow-camera-near={0.5}
        shadow-camera-far={viewDistance}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
      />
      <hemisphereLight args={['#6ee7b7', '#064e3b', 1.4]} />
      <ambientLight intensity={0.4} color="#f0fdf4" />

      {/* Soft Forest Fog */}
      <fog attach="fog" args={['#064e3b', 30, viewDistance]} />

      {/* 2. TERRAIN PLATEAU & ROLLING FORESTRY GROUNDS */}
      {/* Primary Forest Floor (Green Mossy Earth) */}
      <mesh receiveShadow position={[0, -0.4, 0]}>
        <cylinderGeometry args={[58, 62, 1.2, 36]} />
        <meshStandardMaterial color="#15803d" roughness={0.9} />
      </mesh>
      {/* Upper Forest Terrace (Variable Valley Elevated Ridge) */}
      <mesh receiveShadow position={[0, 0.4, -28]}>
        <cylinderGeometry args={[36, 40, 1.6, 24]} />
        <meshStandardMaterial color="#166534" roughness={0.85} />
      </mesh>

      {/* Craggy Mountain Roots beneath Island */}
      <mesh position={[0, -14, 0]}>
        <coneGeometry args={[56, 26, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={1.0} />
      </mesh>

      {/* 3. SEQUENCE RIVER DIVIDING THE TWO REGIONS */}
      <group position={[0, 0, -10]}>
        <mesh ref={waterRef} receiveShadow position={[0, -0.15, 0]}>
          <boxGeometry args={[75, 0.3, 11]} />
          <meshStandardMaterial
            color="#06b6d4"
            emissive="#0284c7"
            emissiveIntensity={0.8}
            roughness={0.15}
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>

      {/* 4. LEVEL 1.3: THE ODD-EVEN BRIDGE ACROSS SEQUENCE RIVER */}
      <group position={[0, 0.15, -10]}>
        {/* Stone Bridge Abutments */}
        <mesh receiveShadow position={[-5, 0.2, 0]}>
          <boxGeometry args={[2.5, 0.8, 3.8]} />
          <meshStandardMaterial color="#64748b" roughness={0.7} />
        </mesh>
        <mesh receiveShadow position={[5, 0.2, 0]}>
          <boxGeometry args={[2.5, 0.8, 3.8]} />
          <meshStandardMaterial color="#64748b" roughness={0.7} />
        </mesh>

        {/* Dynamic Restored Stone Bridge Deck */}
        {flags.oddEvenBridge ? (
          // RESTORED: Solid glowing bridge deck connecting both sides
          <group position={[0, 0.3, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[10.5, 0.4, 3.2]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <boxGeometry args={[9.5, 0.05, 0.4]} />
              <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={2.5} />
            </mesh>
            {/* Even Stone Keystone Runes (4 & 8) */}
            <mesh position={[-2.5, 0.25, 1.4]}>
              <boxGeometry args={[0.6, 0.1, 0.4]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.8} />
            </mesh>
            <mesh position={[2.5, 0.25, 1.4]}>
              <boxGeometry args={[0.6, 0.1, 0.4]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.8} />
            </mesh>
            <pointLight position={[0, 1.0, 0]} color="#10b981" intensity={3.0} distance={8} />
          </group>
        ) : (
          // BROKEN: Fallen stone blocks submerged in river
          <group position={[0, -0.1, 0]}>
            <mesh position={[-2.2, -0.1, 0.6]} rotation={[0.2, 0.3, 0.4]}>
              <boxGeometry args={[2.0, 0.5, 1.8]} />
              <meshStandardMaterial color="#475569" roughness={0.8} />
            </mesh>
            <mesh position={[2.0, -0.2, -0.5]} rotation={[-0.3, 0.1, -0.2]}>
              <boxGeometry args={[2.2, 0.5, 1.6]} />
              <meshStandardMaterial color="#475569" roughness={0.8} />
            </mesh>
          </group>
        )}
      </group>

      {/* ------------------------------------------------------------------- */}
      {/* 5. REGION 1: NUMBER VILLAGE LANDMARKS (Z: 22 to -8) */}
      {/* ------------------------------------------------------------------- */}

      {/* 5.1 Kingdom Entrance Gateway & Portal Return to Core Nexus (Z: 22) */}
      <group position={[0, 0, 22]}>
        <mesh receiveShadow position={[0, 0.2, 0]}>
          <cylinderGeometry args={[4.2, 4.6, 0.4, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        {/* Portal Arch */}
        <mesh castShadow position={[-2.5, 3.0, 0]}>
          <cylinderGeometry args={[0.4, 0.5, 6.0, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        <mesh castShadow position={[2.5, 3.0, 0]}>
          <cylinderGeometry args={[0.4, 0.5, 6.0, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        <mesh castShadow position={[0, 6.0, 0]}>
          <boxGeometry args={[6.2, 0.8, 1.2]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        {/* Core Nexus Gateway Swirl */}
        <mesh position={[0, 3.0, 0]}>
          <circleGeometry args={[2.0, 24]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={2.5} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 5.2 Level 1.1: The Silent Number Gate (Z: 14) */}
      <group position={[0, 0, 14]}>
        {/* Number Lanterns flanking gate (Restored when gateLanterns is true) */}
        {[-3.5, 3.5].map((lx, i) => (
          <group key={i} position={[lx, 0, 0]}>
            <mesh castShadow position={[0, 1.2, 0]}>
              <cylinderGeometry args={[0.15, 0.25, 2.4, 6]} />
              <meshStandardMaterial color="#475569" roughness={0.8} />
            </mesh>
            <mesh position={[0, 2.4, 0]}>
              <octahedronGeometry args={[0.35, 0]} />
              <meshStandardMaterial
                color={flags.gateLanterns ? '#f59e0b' : '#334155'}
                emissive={flags.gateLanterns ? '#f59e0b' : '#0f172a'}
                emissiveIntensity={flags.gateLanterns ? 3.5 : 0.2}
              />
            </mesh>
            {flags.gateLanterns && (
              <pointLight position={[0, 2.4, 0]} color="#f59e0b" intensity={3.0} distance={7} />
            )}
          </group>
        ))}
        {/* Trial 1.1 Puzzle Altar */}
        <PuzzleAltar
          position={[0, 0, 0]}
          levelId="1.1"
          title="The Silent Number Gate"
          isCompleted={completedLevels.includes('1.1')}
          onInteract={() => openCodingWorkspace('1.1')}
        />
      </group>

      {/* 5.3 Level 1.2: The Counting Garden (X: -14, Z: 6) */}
      <group position={[-14, 0, 6]}>
        {/* Garden Beds */}
        <mesh receiveShadow position={[0, 0.1, 0]}>
          <boxGeometry args={[6.5, 0.2, 5.0]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
        {/* Sprouting Flowers / Crops when countingGarden is true */}
        {flags.countingGarden && (
          <group position={[0, 0.3, 0]}>
            {[-1.8, -0.6, 0.6, 1.8].map((fx, i) => (
              <mesh key={i} castShadow position={[fx, 0.4, (i % 2 === 0 ? 0.8 : -0.8)]}>
                <dodecahedronGeometry args={[0.35, 1]} />
                <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.2} />
              </mesh>
            ))}
          </group>
        )}
        <PuzzleAltar
          position={[0, 0, 0]}
          levelId="1.2"
          title="The Counting Garden"
          isCompleted={completedLevels.includes('1.2')}
          onInteract={() => openCodingWorkspace('1.2')}
        />
      </group>

      {/* 5.4 Level 1.3: Odd-Even Bridge Altar (X: -3.5, Z: -7) */}
      <PuzzleAltar
        position={[-3.5, 0, -7]}
        levelId="1.3"
        title="The Odd-Even Bridge"
        isCompleted={completedLevels.includes('1.3')}
        onInteract={() => openCodingWorkspace('1.3')}
      />

      {/* 5.5 Level 1.4: Greater-Lesser Market (X: 14, Z: 4) */}
      <group position={[14, 0, 4]}>
        {/* Market Stalls */}
        <mesh castShadow receiveShadow position={[0, 1.2, 0]}>
          <boxGeometry args={[5.2, 2.4, 2.8]} />
          <meshStandardMaterial color="#78350f" roughness={0.8} />
        </mesh>
        {/* Canopy Awning (Illuminated when marketStalls is true) */}
        <mesh position={[0, 2.6, 0.4]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[5.6, 0.1, 3.2]} />
          <meshStandardMaterial
            color={flags.marketStalls ? '#f59e0b' : '#334155'}
            emissive={flags.marketStalls ? '#f59e0b' : '#000000'}
            emissiveIntensity={flags.marketStalls ? 1.5 : 0}
          />
        </mesh>
        <PuzzleAltar
          position={[0, 0, 2.8]}
          levelId="1.4"
          title="The Greater-Lesser Market"
          isCompleted={completedLevels.includes('1.4')}
          onInteract={() => openCodingWorkspace('1.4')}
        />
      </group>

      {/* 5.6 Level 1.5: The Village Heartstone (X: 0, Z: -2) */}
      <group position={[0, 0, -2]}>
        {/* Heartstone Plinth */}
        <mesh receiveShadow position={[0, 0.4, 0]}>
          <cylinderGeometry args={[2.5, 3.0, 0.8, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        {/* The Great Heartstone Crystal */}
        <mesh castShadow position={[0, 1.8, 0]}>
          <octahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial
            color={flags.villageHeartstone ? '#10b981' : '#475569'}
            emissive={flags.villageHeartstone ? '#10b981' : '#0f172a'}
            emissiveIntensity={flags.villageHeartstone ? 3.5 : 0.2}
            roughness={0.2}
          />
        </mesh>
        {flags.villageHeartstone && (
          <>
            <pointLight position={[0, 2.0, 0]} color="#10b981" intensity={4.5} distance={14} />
            {/* Skyward Emerald Energy Beacon */}
            <mesh position={[0, 15, 0]}>
              <cylinderGeometry args={[0.2, 0.35, 30, 8]} />
              <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={3.5} transparent opacity={0.65} />
            </mesh>
            {/* Rising Harmonic Halo Rings */}
            <mesh position={[0, 3.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.6, 0.04, 8, 32]} />
              <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={3.0} />
            </mesh>
          </>
        )}
        <PuzzleAltar
          position={[0, 0, 2.6]}
          levelId="1.5"
          title="The Village Heartstone"
          isCompleted={completedLevels.includes('1.5')}
          onInteract={() => openCodingWorkspace('1.5')}
        />
      </group>

      {/* ------------------------------------------------------------------- */}
      {/* 6. REGION 2: VARIABLE VALLEY LANDMARKS (Z: -18 to -48) */}
      {/* ------------------------------------------------------------------- */}

      {/* 6.1 Level 2.1: The Empty Storage Chest (X: -12, Z: -22) */}
      <group position={[-12, 0.6, -22]}>
        {/* Storage Chest Mesh */}
        <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
          <boxGeometry args={[1.6, 0.8, 1.0]} />
          <meshStandardMaterial color="#78350f" roughness={0.7} />
        </mesh>
        {/* Brass Reinforced Bands & Label */}
        <mesh position={[0, 0.42, 0.52]}>
          <boxGeometry args={[1.2, 0.25, 0.04]} />
          <meshStandardMaterial
            color={flags.storageChest ? '#fbbf24' : '#475569'}
            emissive={flags.storageChest ? '#f59e0b' : '#000000'}
            emissiveIntensity={flags.storageChest ? 2.0 : 0}
          />
        </mesh>
        {/* Restored Golden Radiance */}
        {flags.storageChest && (
          <group position={[0, 0.8, 0]}>
            <pointLight color="#f59e0b" intensity={3.0} distance={6} />
            <mesh position={[0, 0.2, 0]}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshStandardMaterial color="#fef08a" emissive="#eab308" emissiveIntensity={3.0} />
            </mesh>
          </group>
        )}
        <PuzzleAltar
          position={[0, 0, 2.2]}
          levelId="2.1"
          title="The Empty Storage Chest"
          isCompleted={completedLevels.includes('2.1')}
          onInteract={() => openCodingWorkspace('2.1')}
        />
      </group>

      {/* 6.2 Level 2.2: The Namekeeper's Workshop (X: 12, Z: -24) */}
      <group position={[12, 0.6, -24]}>
        {/* Workshop Building */}
        <mesh castShadow receiveShadow position={[0, 2.0, 0]}>
          <boxGeometry args={[5.5, 3.8, 4.0]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        {/* Workshop Nameplate */}
        <mesh position={[0, 3.2, 2.05]}>
          <boxGeometry args={[3.0, 0.6, 0.08]} />
          <meshStandardMaterial
            color={flags.namekeeperWorkshop ? '#38bdf8' : '#475569'}
            emissive={flags.namekeeperWorkshop ? '#0284c7' : '#000000'}
            emissiveIntensity={flags.namekeeperWorkshop ? 2.0 : 0}
          />
        </mesh>
        {flags.namekeeperWorkshop && (
          <pointLight position={[0, 3.5, 2.3]} color="#38bdf8" intensity={2.5} distance={8} />
        )}
        <PuzzleAltar
          position={[0, 0, 3.2]}
          levelId="2.2"
          title="The Namekeeper's Workshop"
          isCompleted={completedLevels.includes('2.2')}
          onInteract={() => openCodingWorkspace('2.2')}
        />
      </group>

      {/* 6.3 Level 2.3: The Value Crystal Cavern (X: -15, Z: -36) */}
      <group position={[-15, 0.8, -36]}>
        {/* Giant Crystal Spire */}
        <mesh castShadow position={[0, 2.8, 0]}>
          <octahedronGeometry args={[1.6, 0]} />
          <meshStandardMaterial
            color={flags.valueCrystals ? '#00f0ff' : '#334155'}
            emissive={flags.valueCrystals ? '#00f0ff' : '#0f172a'}
            emissiveIntensity={flags.valueCrystals ? 3.5 : 0.2}
          />
        </mesh>
        {flags.valueCrystals && (
          <>
            <pointLight position={[0, 2.8, 0]} color="#00f0ff" intensity={4.0} distance={12} />
            {/* Clustered Satellite Crystals */}
            {[-1.2, 1.2].map((cx, i) => (
              <mesh key={i} position={[cx, 1.2, (i === 0 ? 0.8 : -0.8)]} rotation={[0.2, cx, 0.2]}>
                <octahedronGeometry args={[0.5, 0]} />
                <meshStandardMaterial color="#38bdf8" emissive="#00f0ff" emissiveIntensity={2.5} />
              </mesh>
            ))}
          </>
        )}
        <PuzzleAltar
          position={[0, 0, 2.6]}
          levelId="2.3"
          title="The Value Crystal"
          isCompleted={completedLevels.includes('2.3')}
          onInteract={() => openCodingWorkspace('2.3')}
        />
      </group>

      {/* 6.4 Level 2.4: The Changing Inventory Hall (X: 15, Z: -36) */}
      <group position={[15, 0.8, -36]}>
        {/* Inventory Hall Columns */}
        {[-1.8, 1.8].map((cx, i) => (
          <mesh key={i} castShadow position={[cx, 1.8, 0]}>
            <cylinderGeometry args={[0.4, 0.5, 3.6, 8]} />
            <meshStandardMaterial color="#64748b" roughness={0.5} />
          </mesh>
        ))}
        {/* Ledger Stand */}
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[1.4, 0.8, 1.0]} />
          <meshStandardMaterial
            color={flags.changingInventory ? '#10b981' : '#334155'}
            emissive={flags.changingInventory ? '#10b981' : '#000000'}
            emissiveIntensity={flags.changingInventory ? 1.8 : 0}
          />
        </mesh>
        {flags.changingInventory && (
          <pointLight position={[0, 2.0, 0]} color="#10b981" intensity={3.0} distance={8} />
        )}
        <PuzzleAltar
          position={[0, 0, 2.6]}
          levelId="2.4"
          title="The Changing Inventory"
          isCompleted={completedLevels.includes('2.4')}
          onInteract={() => openCodingWorkspace('2.4')}
        />
      </group>

      {/* 6.5 Level 2.5: The Ancient Grand Memory Tree & Restoration Core (X: 0, Z: -42) */}
      <group position={[0, 0.8, -42]}>
        {/* Monumental Grand Memory Tree */}
        <AncientForestTree position={[0, 0, 0]} scale={2.8} type={flags.memoryTree ? 'mystic' : 'giant'} />

        {/* Pulsing Restoration Light */}
        <pointLight
          ref={memoryTreeGlowRef}
          position={[0, 8, 0]}
          color={flags.memoryTree ? '#a855f7' : '#047857'}
          intensity={flags.memoryTree ? 5.5 : 1.5}
          distance={22}
        />

        {/* Cosmic Foliage Aura when fully restored */}
        {flags.memoryTree && (
          <group position={[0, 12, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[5.5, 0.1, 8, 36]} />
              <meshStandardMaterial color="#c084fc" emissive="#a855f7" emissiveIntensity={3.0} transparent opacity={0.7} />
            </mesh>
            <mesh rotation={[Math.PI / 2.3, 0.4, 0]}>
              <torusGeometry args={[7.0, 0.08, 8, 36]} />
              <meshStandardMaterial color="#38bdf8" emissive="#00f0ff" emissiveIntensity={2.5} transparent opacity={0.5} />
            </mesh>
          </group>
        )}

        <PuzzleAltar
          position={[0, 0, 3.8]}
          levelId="2.5"
          title="The Memory Tree"
          isCompleted={completedLevels.includes('2.5')}
          onInteract={() => openCodingWorkspace('2.5')}
        />
      </group>

      {/* ------------------------------------------------------------------- */}
      {/* 7. LUSH SURROUNDING VEGETATION & BIOLUMINESCENCE */}
      {/* ------------------------------------------------------------------- */}
      {/* Giant Trees */}
      <AncientForestTree position={[-25, 0, 12]} scale={1.8} type="giant" />
      <AncientForestTree position={[24, 0, 10]} scale={1.7} type="giant" />
      <AncientForestTree position={[-22, 0, -4]} scale={1.9} type="emerald" />
      <AncientForestTree position={[22, 0, -6]} scale={1.8} type="emerald" />
      <AncientForestTree position={[-26, 0.6, -26]} scale={2.2} type="mystic" />
      <AncientForestTree position={[26, 0.6, -28]} scale={2.0} type="mystic" />
      <AncientForestTree position={[-16, 0.8, -48]} scale={2.4} type="cherry" />
      <AncientForestTree position={[16, 0.8, -46]} scale={2.3} type="cherry" />

      {/* Glowing Mushrooms Clusters along Pathway */}
      <GlowingMushroomCluster position={[-2.2, 0, 18]} color="#00f0ff" />
      <GlowingMushroomCluster position={[2.4, 0, 16]} color="#a855f7" />
      <GlowingMushroomCluster position={[-6.0, 0, 2]} color="#10b981" />
      <GlowingMushroomCluster position={[6.0, 0, 0]} color="#f59e0b" />
      <GlowingMushroomCluster position={[-2.0, 0.6, -18]} color="#00f0ff" />
      <GlowingMushroomCluster position={[2.2, 0.6, -20]} color="#a855f7" />
      <GlowingMushroomCluster position={[-3.0, 0.8, -38]} color="#ec4899" />
      <GlowingMushroomCluster position={[3.0, 0.8, -40]} color="#10b981" />

      {/* 8. KayKit 3D Forest Models (Trees, Bushes, Rocks) */}
      <KayKitTree position={[-16, 0, 16]} scale={1.2} type="1A" />
      <KayKitTree position={[15, 0, 18]} scale={1.1} type="2A" />
      <KayKitTree position={[-14, 0, 6]} scale={1.3} type="2A" />
      <KayKitTree position={[14, 0, 4]} scale={1.2} type="1A" />
      <KayKitTree position={[-18, 0, -8]} scale={1.4} type="1A" />
      <KayKitTree position={[18, 0, -8]} scale={1.3} type="2A" />
      <KayKitTree position={[-8, 0.4, -28]} scale={1.2} type="2A" />
      <KayKitTree position={[8, 0.4, -30]} scale={1.3} type="1A" />
      <KayKitTree position={[-12, 0.6, -44]} scale={1.4} type="1A" />
      <KayKitTree position={[12, 0.6, -42]} scale={1.4} type="2A" />

      {/* KayKit Low-Poly Bushes */}
      <KayKitBush position={[-5, 0, 14]} variant={1} />
      <KayKitBush position={[5, 0, 15]} variant={2} />
      <KayKitBush position={[-3, 0, 8]} variant={1} />
      <KayKitBush position={[4, 0, 7]} variant={2} />
      <KayKitBush position={[-6, 0, -6]} variant={2} />
      <KayKitBush position={[6, 0, -6]} variant={1} />
      <KayKitBush position={[-4, 0.4, -24]} variant={1} />
      <KayKitBush position={[4, 0.4, -26]} variant={2} />
      <KayKitBush position={[-5, 0.6, -38]} variant={2} />
      <KayKitBush position={[5, 0.6, -36]} variant={1} />

      {/* KayKit Natural River & Forest Rocks */}
      <KayKitRock position={[-8, 0, -10]} variant={1} scale={1.5} />
      <KayKitRock position={[8, 0, -10]} variant={2} scale={1.6} />
      <KayKitRock position={[-14, 0, -9]} variant={2} scale={1.8} />
      <KayKitRock position={[14, 0, -11]} variant={1} scale={1.7} />
      <KayKitRock position={[-6, 0.4, -18]} variant={1} scale={1.2} />
      <KayKitRock position={[7, 0.4, -20]} variant={2} scale={1.3} />
    </group>
  );
};
export default LogicalForestScene;
