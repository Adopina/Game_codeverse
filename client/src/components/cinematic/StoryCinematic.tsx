import React, { useRef, useState, useEffect, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '@/stores/useGameStore';
import { soundManager } from '@/utils/audio';
import { KayKitTree, KayKitBush, KayKitRock } from '@/game/environment/KayKitFoliage';
import { CharacterModel } from '@/game/characters/CharacterModel';
import { NPCProfessorByte } from '@/game/scenes/NPCProfessorByte';
import { Byte7Drone } from '@/game/characters/Byte7Drone';
import {
  ChevronRight,
  FastForward,
  Sparkles,
  AlertTriangle,
  ZapOff,
  Compass,
  Castle,
  Bot,
  Volume2,
  VolumeX
} from 'lucide-react';

interface SceneDef {
  id: number;
  title: string;
  subtitle: string;
  narration: string;
  badge: string;
  themeColor: string;
  duration: number; // in seconds
  icon: React.ReactNode;
}

const SCENES: SceneDef[] = [
  {
    id: 1,
    title: 'A Connected Universe',
    subtitle: 'The Age of Synchronization',
    narration:
      'Beyond the boundaries of the known world, eight extraordinary kingdoms lived together in harmony, connected by one powerful energy network.',
    badge: 'Eight Kingdoms • One Matrix',
    themeColor: '#38bdf8',
    duration: 7.5,
    icon: <Sparkles className="w-4 h-4 text-sky-400" />
  },
  {
    id: 2,
    title: 'The Unknown Signal',
    subtitle: 'Anomaly Beyond The Horizon',
    narration:
      'But one day, a mysterious signal emerged from beyond the digital horizon. Nobody knew where it came from.',
    badge: 'Unknown Transmission Detected',
    themeColor: '#f43f5e',
    duration: 7.5,
    icon: <AlertTriangle className="w-4 h-4 text-rose-400 animate-pulse" />
  },
  {
    id: 3,
    title: 'The Great Disconnection',
    subtitle: 'The Matrix Shatters',
    narration:
      'The connections began to collapse. Energy disappeared. Systems failed. The eight kingdoms were separated.',
    badge: 'System Failure • Network Severed',
    themeColor: '#a855f7',
    duration: 8.0,
    icon: <ZapOff className="w-4 h-4 text-purple-400" />
  },
  {
    id: 4,
    title: 'A New Journey',
    subtitle: 'The Call to Restore',
    narration:
      'Now, a new explorer must travel across the broken universe, rediscover forgotten knowledge, and restore the connections.',
    badge: 'Restorer Protocol Initialized',
    themeColor: '#fbbf24',
    duration: 7.5,
    icon: <Compass className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '10s' }} />
  },
  {
    id: 5,
    title: 'The Adventure Begins',
    subtitle: 'Arrival at Core Nexus',
    narration:
      'Your journey begins at Core Nexus. The future of CODEVERSE is waiting for you.',
    badge: 'Gateway to Adventure',
    themeColor: '#10b981',
    duration: 7.5,
    icon: <Castle className="w-4 h-4 text-emerald-400" />
  }
];

const KINGDOM_NODES = [
  { id: 'forest', name: 'Logical Forest', color: '#10b981', angle: 0, flora: '#22c55e', beacon: '#10b981' },
  { id: 'java', name: 'Java Kingdom', color: '#f59e0b', angle: Math.PI * 0.25, flora: '#fbbf24', beacon: '#f59e0b' },
  { id: 'python', name: 'Python Wilds', color: '#38bdf8', angle: Math.PI * 0.5, flora: '#0284c7', beacon: '#38bdf8' },
  { id: 'webcity', name: 'WebCity', color: '#ec4899', angle: Math.PI * 0.75, flora: '#f472b6', beacon: '#ec4899' },
  { id: 'data', name: 'Data District', color: '#3b82f6', angle: Math.PI * 1.0, flora: '#1d4ed8', beacon: '#3b82f6' },
  { id: 'cloud', name: 'Cloud Sphere', color: '#06b6d4', angle: Math.PI * 1.25, flora: '#a5f3fc', beacon: '#06b6d4' },
  { id: 'cyber', name: 'Cyber Fortress', color: '#ef4444', angle: Math.PI * 1.5, flora: '#b91c1c', beacon: '#ef4444' },
  { id: 'ai', name: 'AI Laboratory', color: '#a855f7', angle: Math.PI * 1.75, flora: '#7e22ce', beacon: '#a855f7' }
];

// ---------------------------------------------------------------------------
// 3D ORIENTED NETWORK ENERGY BEAM
// ---------------------------------------------------------------------------
const OrientedNetworkBeam: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  broken?: boolean;
  pulseOffset?: number;
}> = ({ start, end, color, broken = false, pulseOffset = 0 }) => {
  const p1 = useMemo(() => new THREE.Vector3(...start), [start]);
  const p2 = useMemo(() => new THREE.Vector3(...end), [end]);
  const dir = useMemo(() => new THREE.Vector3().subVectors(p2, p1), [p1, p2]);
  const len = useMemo(() => dir.length(), [dir]);
  const mid = useMemo(() => new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5), [p1, p2]);
  const orientation = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return q;
  }, [dir]);

  const pulseRef = useRef<THREE.Mesh>(null);
  const beamMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (pulseRef.current && !broken) {
      const progress = (t * 0.45 + pulseOffset) % 1.0;
      pulseRef.current.position.copy(p1).lerp(p2, progress);
    }
    if (broken && beamMatRef.current) {
      const flicker = Math.sin(t * 22 + pulseOffset * 10) > 0.15;
      beamMatRef.current.opacity = flicker ? 0.8 : 0.08;
      beamMatRef.current.emissiveIntensity = flicker ? 3.5 : 0.2;
    }
  });

  if (broken) {
    return (
      <group>
        <mesh position={mid} quaternion={orientation}>
          <cylinderGeometry args={[0.12, 0.12, len * 0.35, 6]} />
          <meshStandardMaterial
            ref={beamMatRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={2.0}
            transparent
            opacity={0.6}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <mesh position={mid} quaternion={orientation}>
        <cylinderGeometry args={[0.16, 0.16, len, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={3.2}
          transparent
          opacity={0.85}
        />
      </mesh>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.42, 12, 12]} />
        <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={4.5} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 3D SCENE 1: THE CONNECTED UNIVERSE
// ---------------------------------------------------------------------------
const ConnectedUniverseScene: React.FC = () => {
  const crystalRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (crystalRef.current) {
      crystalRef.current.rotation.y = t * 0.5;
      crystalRef.current.rotation.x = Math.sin(t * 0.5) * 0.15;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.6;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = -t * 0.4;
      ring2Ref.current.rotation.y = t * 0.5;
    }
  });

  return (
    <group position={[0, 1.5, 0]}>
      {/* Central Core Nexus Citadel Island */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, -4.5, 0]} receiveShadow>
          <cylinderGeometry args={[8.5, 4.0, 6.0, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.6, 0]} receiveShadow>
          <cylinderGeometry args={[9.2, 8.5, 1.4, 24]} />
          <meshStandardMaterial color="#0284c7" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[7.0, 7.2, 0.5, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>

        {/* Grand Castle Spire Turrets */}
        {[
          { pos: [-4.2, 2.5, -4.2], r: 0.9, h: 4.5 },
          { pos: [4.2, 2.5, -4.2], r: 0.9, h: 4.5 },
          { pos: [-4.2, 2.2, 4.2], r: 0.8, h: 4.0 },
          { pos: [4.2, 2.2, 4.2], r: 0.8, h: 4.0 }
        ].map((spire, idx) => (
          <group key={idx} position={spire.pos as [number, number, number]}>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[spire.r, spire.r * 1.1, spire.h, 12]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            <mesh position={[0, spire.h / 2 + 1.2, 0]}>
              <coneGeometry args={[spire.r * 1.3, 2.4, 12]} />
              <meshStandardMaterial color="#0284c7" roughness={0.4} metalness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Central Sun Crystal Monument */}
        <group position={[0, 4.0, 0]}>
          <mesh ref={crystalRef}>
            <octahedronGeometry args={[2.6, 0]} />
            <meshStandardMaterial color="#ffffff" emissive="#00f0ff" emissiveIntensity={4.5} />
          </mesh>
          <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[4.2, 0.16, 8, 32]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={3.2} />
          </mesh>
          <mesh ref={ring2Ref} rotation={[Math.PI / 3, Math.PI / 4, 0]}>
            <torusGeometry args={[5.2, 0.12, 8, 32]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={2.8} />
          </mesh>
          <pointLight color="#00f0ff" intensity={8} distance={30} />

          {/* Central Core Nexus Title Tag */}
          <Html center distanceFactor={34} position={[0, 4.8, 0]} className="pointer-events-none select-none">
            <div className="px-3 py-1 rounded-full flex items-center gap-2 shadow-2xl border border-cyan-400/80 bg-slate-950/90 backdrop-blur-md whitespace-nowrap shadow-cyan-500/30">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="text-xs font-black text-cyan-300 uppercase tracking-widest font-mono">
                Core Nexus
              </span>
            </div>
          </Html>
        </group>

        {/* Waterfalls flowing from island edge */}
        {[0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((angle, i) => {
          const wx = Math.sin(angle) * 8.5;
          const wz = Math.cos(angle) * 8.5;
          return (
            <mesh key={i} position={[wx, -5.5, wz]} rotation={[0, angle, 0]}>
              <cylinderGeometry args={[0.8, 1.4, 8.5, 8]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.4} transparent opacity={0.8} />
            </mesh>
          );
        })}

        <KayKitTree position={[-4.0, 0.5, 1.5]} scale={0.75} />
        <KayKitTree position={[4.0, 0.5, -1.5]} scale={0.75} />
        <KayKitBush position={[-2.5, 0.5, -3.5]} scale={0.8} />
        <KayKitRock position={[3.5, 0.5, 3.0]} scale={0.9} />
      </group>

      {/* Eight Surrounding Kingdom Floating Islands & Beams */}
      {KINGDOM_NODES.map((k, idx) => {
        const dist = 22.0;
        const kx = Math.sin(k.angle) * dist;
        const kz = -Math.cos(k.angle) * dist;
        const ky = Math.sin(idx * 1.2) * 2.2;

        return (
          <group key={k.id}>
            <group position={[kx, ky, kz]}>
              <mesh position={[0, -3.0, 0]}>
                <coneGeometry args={[3.8, 5.5, 8]} />
                <meshStandardMaterial color="#334155" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0, 0]}>
                <cylinderGeometry args={[3.8, 3.4, 0.9, 12]} />
                <meshStandardMaterial color={k.flora} roughness={0.65} />
              </mesh>

              <mesh position={[0, 2.2, 0]}>
                <octahedronGeometry args={[1.1, 0]} />
                <meshStandardMaterial color={k.beacon} emissive={k.beacon} emissiveIntensity={3.5} />
              </mesh>

              {/* Floating 3D Kingdom Name Badge */}
              <Html center distanceFactor={32} position={[0, 3.8, 0]} className="pointer-events-none select-none">
                <div
                  className="px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-xl border backdrop-blur-md whitespace-nowrap"
                  style={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderColor: k.color,
                    boxShadow: `0 0 14px ${k.color}55`
                  }}
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: k.color }} />
                  <span className="text-[11px] font-black text-white tracking-wide font-sans">{k.name}</span>
                </div>
              </Html>

              <KayKitTree position={[1.4, 0.45, 0.9]} scale={0.6} />
              <KayKitBush position={[-1.4, 0.45, -0.8]} scale={0.7} />
            </group>

            <OrientedNetworkBeam
              start={[kx, ky + 0.5, kz]}
              end={[0, 4.0, 0]}
              color={k.color}
              pulseOffset={idx * 0.125}
            />
          </group>
        );
      })}

      {[-30, -10, 10, 30].map((cx, idx) => (
        <mesh key={idx} position={[cx, -14, idx % 2 === 0 ? 12 : -12]}>
          <sphereGeometry args={[10, 12, 12]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.6} roughness={1.0} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------
// 3D SCENE 2: THE UNKNOWN SIGNAL (THE 4D HYPERCUBE TESSERACT ANOMALY)
// ---------------------------------------------------------------------------
const UnknownSignalScene: React.FC = () => {
  const outerBoxRef = useRef<THREE.LineSegments>(null);
  const innerBoxRef = useRef<THREE.LineSegments>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const wave1Ref = useRef<THREE.Mesh>(null);
  const wave2Ref = useRef<THREE.Mesh>(null);

  const outerEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(11, 11, 11)), []);
  const innerEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(6.5, 6.5, 6.5)), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (outerBoxRef.current) {
      outerBoxRef.current.rotation.x = t * 0.5;
      outerBoxRef.current.rotation.y = t * 0.7;
    }
    if (innerBoxRef.current) {
      innerBoxRef.current.rotation.x = -t * 0.8;
      innerBoxRef.current.rotation.z = t * 0.6;
    }
    if (coreRef.current) {
      const s = 1.0 + Math.sin(t * 3.5) * 0.25;
      coreRef.current.scale.set(s, s, s);
      coreRef.current.rotation.y = t * 1.2;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 1.2;
      ring1Ref.current.rotation.y = t * 0.8;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 1.4;
    }
    if (wave1Ref.current) {
      const w1 = (t * 10) % 45;
      wave1Ref.current.scale.set(w1, w1, w1);
      (wave1Ref.current.material as THREE.Material).opacity = Math.max(0, 1 - w1 / 45);
    }
    if (wave2Ref.current) {
      const w2 = (t * 10 + 22.5) % 45;
      wave2Ref.current.scale.set(w2, w2, w2);
      (wave2Ref.current.material as THREE.Material).opacity = Math.max(0, 1 - w2 / 45);
    }
  });

  return (
    <group position={[0, 2, 0]}>
      {/* Canyon of Dark Floating Rock Archipelagos */}
      {[
        { pos: [-14, -2, -10], s: 2.0 },
        { pos: [15, 1, -15], s: 2.4 },
        { pos: [-18, 4, -28], s: 2.8 },
        { pos: [20, -3, -34], s: 3.0 },
        { pos: [-10, -4, -44], s: 3.4 },
        { pos: [12, 5, -52], s: 3.8 }
      ].map((rock, idx) => (
        <group key={idx} position={rock.pos as [number, number, number]} scale={rock.s}>
          <mesh>
            <dodecahedronGeometry args={[2.5, 1]} />
            <meshStandardMaterial color="#1e1b4b" roughness={0.8} />
          </mesh>
          <KayKitRock position={[0, 2.2, 0]} scale={1.2} />
        </group>
      ))}

      {/* The Unknown Signal Anomaly (4D Tesseract in Deep Space Void) */}
      <group position={[0, 10, -28]}>
        <lineSegments ref={outerBoxRef} geometry={outerEdges}>
          <lineBasicMaterial color="#f43f5e" linewidth={2} />
        </lineSegments>

        <lineSegments ref={innerBoxRef} geometry={innerEdges}>
          <lineBasicMaterial color="#a855f7" linewidth={2} />
        </lineSegments>

        <mesh ref={coreRef}>
          <octahedronGeometry args={[3.2, 1]} />
          <meshStandardMaterial color="#020617" emissive="#e11d48" emissiveIntensity={5.5} />
        </mesh>

        <mesh ref={ring1Ref}>
          <torusGeometry args={[10.5, 0.28, 8, 32]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={5.0} transparent opacity={0.85} />
        </mesh>
        <mesh ref={ring2Ref}>
          <torusGeometry args={[14.5, 0.22, 8, 32]} />
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={4.2} transparent opacity={0.65} />
        </mesh>

        <mesh ref={wave1Ref} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.95, 1.1, 32]} />
          <meshBasicMaterial color="#f43f5e" transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={wave2Ref} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.95, 1.1, 32]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>

        <pointLight color="#f43f5e" intensity={25} distance={120} />

        {/* 4D Tesseract Anomaly Warning Badge */}
        <Html center distanceFactor={40} position={[0, 16, 0]} className="pointer-events-none select-none">
          <div className="px-4 py-1.5 rounded-full flex items-center gap-2 border-2 border-rose-500 bg-slate-950/90 backdrop-blur-md shadow-2xl shadow-rose-500/60 animate-pulse whitespace-nowrap">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="text-xs font-mono font-bold text-rose-200 tracking-wider">
              UNKNOWN SIGNAL DETECTED • 4D HYPERCUBE HORIZON
            </span>
          </div>
        </Html>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 3D SCENE 3: THE GREAT DISCONNECTION
// ---------------------------------------------------------------------------
const GreatDisconnectionScene: React.FC = () => {
  const debrisRef = useRef<THREE.Points>(null);

  const sparkPositions = useMemo(() => {
    const arr = new Float32Array(450 * 3);
    for (let i = 0; i < 450; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 70;
      arr[i * 3 + 1] = Math.random() * 40 - 15;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 70;
    }
    return arr;
  }, []);

  useFrame(() => {
    if (debrisRef.current) {
      const positions = debrisRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < 450; i++) {
        positions[i * 3 + 1] -= 0.24;
        if (positions[i * 3 + 1] < -20) positions[i * 3 + 1] = 25;
      }
      debrisRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 1.5, 0]}>
      {/* Severed, Tilted, Drifting Kingdoms */}
      {KINGDOM_NODES.map((k, idx) => {
        const driftDist = 26.0 + idx * 2.0;
        const kx = Math.sin(k.angle) * driftDist;
        const kz = -Math.cos(k.angle) * driftDist;
        const tiltX = idx % 2 === 0 ? 0.42 : -0.32;
        const tiltZ = idx % 3 === 0 ? 0.35 : -0.38;

        return (
          <group key={k.id}>
            <group position={[kx, -4 + (idx % 2) * 5, kz]} rotation={[tiltX, 0, tiltZ]}>
              <mesh position={[0, -2.5, 0]}>
                <coneGeometry args={[3.4, 5.0, 7]} />
                <meshStandardMaterial color="#1e293b" roughness={0.95} />
              </mesh>
              <mesh position={[0, 0, 0]}>
                <cylinderGeometry args={[3.4, 3.0, 0.8, 8]} />
                <meshStandardMaterial color="#334155" roughness={0.9} />
              </mesh>
              <mesh position={[0, 1.8, 0]}>
                <octahedronGeometry args={[0.8, 0]} />
                <meshStandardMaterial color="#ef4444" emissive="#7f1d1d" emissiveIntensity={0.6} />
              </mesh>

              {/* Severed Status Tag */}
              <Html center distanceFactor={36} position={[0, 3.2, 0]} className="pointer-events-none select-none">
                <div className="px-2.5 py-0.5 rounded-full flex items-center gap-1.5 border border-rose-500/80 bg-slate-950/90 backdrop-blur-md shadow-lg shadow-rose-950/50 whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                  <span className="text-[10px] font-mono font-bold text-rose-300 tracking-wider">
                    {k.name} • SEVERED
                  </span>
                </div>
              </Html>
            </group>

            <OrientedNetworkBeam
              start={[kx, -3.5, kz]}
              end={[0, 2, 0]}
              color={k.color}
              broken={true}
              pulseOffset={idx * 0.15}
            />
          </group>
        );
      })}

      {/* Shattered Central Crystal Fragments */}
      <group position={[0, 2.5, 0]}>
        <mesh position={[-1.2, 0.6, 0.4]} rotation={[0.5, 0.3, -0.2]}>
          <octahedronGeometry args={[1.3, 0]} />
          <meshStandardMaterial color="#334155" emissive="#ef4444" emissiveIntensity={0.8} roughness={0.8} />
        </mesh>
        <mesh position={[1.1, -0.4, -0.5]} rotation={[-0.4, -0.5, 0.3]}>
          <octahedronGeometry args={[1.0, 0]} />
          <meshStandardMaterial color="#1e293b" emissive="#ef4444" emissiveIntensity={0.6} roughness={0.8} />
        </mesh>
        <mesh position={[0.2, 1.8, -0.8]} rotation={[0.2, 0.8, 0.4]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial color="#0f172a" emissive="#7f1d1d" emissiveIntensity={0.4} roughness={0.9} />
        </mesh>
      </group>

      <points ref={debrisRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparkPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.75} color="#f43f5e" transparent opacity={0.85} />
      </points>

      <pointLight position={[0, 6, 0]} color="#ef4444" intensity={10.0} distance={70} />

      {/* System Failure Alert Badge */}
      <Html center distanceFactor={34} position={[0, 5.2, 0]} className="pointer-events-none select-none">
        <div className="px-3.5 py-1 rounded-full border border-rose-500/80 bg-slate-950/90 text-rose-400 font-mono text-[11px] font-black tracking-widest uppercase shadow-2xl animate-pulse whitespace-nowrap">
          SYSTEM FAILURE • NETWORK DISCONNECTED
        </div>
      </Html>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 3D SCENE 4: A NEW JOURNEY (DAWN OVERLOOK & HEROES ASSEMBLE)
// ---------------------------------------------------------------------------
const NewJourneyScene: React.FC = () => {
  const crystalRef = useRef<THREE.Mesh>(null);
  const waveRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (crystalRef.current) {
      crystalRef.current.rotation.y = t * 0.8;
      crystalRef.current.position.y = 2.4 + Math.sin(t * 2) * 0.2;
    }
    if (waveRef.current) {
      const scale = (t * 4.5) % 18;
      waveRef.current.scale.set(scale, scale, scale);
      (waveRef.current.material as THREE.Material).opacity = Math.max(0, 1 - scale / 18);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Central Awakening Cliff Overlook Platform */}
      <mesh position={[0, -2.5, 0]} receiveShadow>
        <cylinderGeometry args={[14, 8, 5, 24]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[13.5, 13.8, 0.6, 24]} />
        <meshStandardMaterial color="#047857" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[7.5, 7.8, 0.2, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} />
      </mesh>

      {/* THE RESTORER HEROES GATHERED ON THE OVERLOOK FACING THE SUNRISE */}
      <group position={[0, 0.45, 1.0]}>
        {/* Leo on Left Overlook facing -Z (dawn) */}
        <group position={[-1.4, 0, 0]} rotation={[0, Math.PI, 0]}>
          <CharacterModel characterId="leo" movementState="IDLE" />
        </group>

        {/* Clara on Right Overlook facing -Z (dawn) */}
        <group position={[1.4, 0, 0]} rotation={[0, Math.PI, 0]}>
          <CharacterModel characterId="clara" movementState="IDLE" />
        </group>

        {/* Professor Byte in Center facing -Z */}
        <group position={[0, 0, -0.6]} rotation={[0, Math.PI, 0]}>
          <NPCProfessorByte position={[0, 0, 0]} rotationY={0} />
        </group>

        {/* Byte-7 Companion Hovering Cheerfully above Professor Byte */}
        <Byte7Drone playerPosition={[0, 0.5, -0.6]} playerRotationY={0} />
      </group>

      {/* Reawakening Sun Crystal in front of the heroes towards the dawn */}
      <mesh ref={crystalRef} position={[0, 2.4, -3.5]}>
        <octahedronGeometry args={[1.2, 0]} />
        <meshStandardMaterial color="#ffffff" emissive="#00f0ff" emissiveIntensity={5.0} />
      </mesh>

      {/* Expanding Restoration Shockwave Ring */}
      <mesh ref={waveRef} position={[0, 0.45, -3.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 1.2, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Golden Dawn Archway behind the crystal */}
      <group position={[0, 0, -8]}>
        <mesh position={[-4.5, 4, 0]}>
          <cylinderGeometry args={[0.5, 0.6, 8, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[4.5, 4, 0]}>
          <cylinderGeometry args={[0.5, 0.6, 8, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 7.8, 0]}>
          <boxGeometry args={[9.8, 0.8, 1.0]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      </group>

      {/* KayKit Trees framing the overlook */}
      <KayKitTree position={[-7.0, 0.5, 0]} scale={0.85} />
      <KayKitTree position={[7.0, 0.5, 0]} scale={0.85} />
      <KayKitBush position={[-4.5, 0.5, -4]} scale={0.75} />
      <KayKitBush position={[4.5, 0.5, -4]} scale={0.75} />
    </group>
  );
};

// ---------------------------------------------------------------------------
// 3D SCENE 5: THE ADVENTURE BEGINS (CORE NEXUS GRAND CONCOURSE FLYTHROUGH)
// ---------------------------------------------------------------------------
const AdventureBeginsScene: React.FC = () => {
  const portalVortexRef = useRef<THREE.Mesh>(null);
  const portalRingsRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (portalVortexRef.current) {
      portalVortexRef.current.rotation.z = t * 1.8;
    }
    if (portalRingsRef.current) {
      portalRingsRef.current.rotation.z = -t * 1.2;
    }
  });

  return (
    <group position={[0, 1.0, 0]}>
      {/* Central Concourse Platform */}
      <mesh position={[0, -1.8, 0]} receiveShadow>
        <cylinderGeometry args={[26, 18, 3.5, 32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[25.5, 25.8, 0.4, 32]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} />
      </mesh>

      {/* Radial White Marble Pathways with Glowing Energy Conduits */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const angle = i * (Math.PI / 4);
        const isLogicalForest = i === 0;

        return (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh position={[0, 0.35, 12]}>
              <boxGeometry args={[3.6, 0.15, 22]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.45, 12]}>
              <boxGeometry args={[0.25, 0.05, 22]} />
              <meshStandardMaterial
                color={isLogicalForest ? '#10b981' : '#38bdf8'}
                emissive={isLogicalForest ? '#10b981' : '#38bdf8'}
                emissiveIntensity={3.0}
              />
            </mesh>

            <group position={[0, 3.2, 22]}>
              <mesh>
                <torusGeometry args={[3.0, 0.35, 12, 28]} />
                <meshStandardMaterial
                  color={isLogicalForest ? '#10b981' : '#475569'}
                  emissive={isLogicalForest ? '#10b981' : '#1e293b'}
                  emissiveIntensity={isLogicalForest ? 3.5 : 0.4}
                />
              </mesh>

              {isLogicalForest && (
                <>
                  <Html center distanceFactor={28} position={[0, 4.2, 0]} className="pointer-events-none select-none">
                    <div className="px-3 py-1 rounded-full bg-emerald-950/90 border border-emerald-400 text-[11px] font-bold text-emerald-300 font-mono shadow-xl shadow-emerald-500/30 flex items-center gap-1.5 whitespace-nowrap">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>GATEWAY: LOGICAL FOREST</span>
                    </div>
                  </Html>
                  <mesh ref={portalVortexRef}>
                    <circleGeometry args={[2.6, 32]} />
                    <meshBasicMaterial color="#10b981" transparent opacity={0.8} side={THREE.DoubleSide} />
                  </mesh>
                  <mesh ref={portalRingsRef}>
                    <ringGeometry args={[1.5, 2.4, 32]} />
                    <meshBasicMaterial color="#a7f3d0" transparent opacity={0.9} side={THREE.DoubleSide} />
                  </mesh>
                  <pointLight color="#10b981" intensity={5} distance={15} />
                </>
              )}
            </group>
          </group>
        );
      })}

      {/* Central Radiant Sun Crystal Monument */}
      <group position={[0, 4.8, 0]}>
        <mesh>
          <octahedronGeometry args={[3.2, 0]} />
          <meshStandardMaterial color="#ffffff" emissive="#00f0ff" emissiveIntensity={4.5} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.2, 0.22, 8, 32]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={3.2} />
        </mesh>
      </group>

      <KayKitTree position={[-6.5, 0.5, 6]} scale={0.75} />
      <KayKitTree position={[6.5, 0.5, 6]} scale={0.75} />
      <KayKitTree position={[-9, 0.5, 15]} scale={0.75} />
      <KayKitTree position={[9, 0.5, 15]} scale={0.75} />
      <KayKitRock position={[-5.5, 0.5, 11]} scale={0.85} />
      <KayKitRock position={[5.5, 0.5, 11]} scale={0.85} />
    </group>
  );
};

// ---------------------------------------------------------------------------
// DYNAMIC CAMERA CONTROLLER FOR 5 SCENES
// ---------------------------------------------------------------------------
const CinematicCameraController: React.FC<{ sceneIndex: number; progress: number }> = ({
  sceneIndex,
  progress
}) => {
  const { camera } = useThree();

  useFrame(({ clock }) => {
    if (sceneIndex === 0) {
      // Scene 1: Smooth orbital sweep elevated to frame all 8 kingdoms comfortably
      const angle = progress * 0.75;
      const r = 44 - progress * 4;
      camera.position.x = Math.sin(angle) * r;
      camera.position.z = Math.cos(angle) * r;
      camera.position.y = 20 + Math.sin(progress * 2) * 1.5;
      camera.lookAt(0, 4.0, 0);
    } else if (sceneIndex === 1) {
      // Scene 2: Tracking forward towards horizon anomaly high in the sky
      camera.position.x = Math.sin(progress * 1.2) * 4;
      camera.position.y = 8.0 - progress * 1.0;
      camera.position.z = 18 - progress * 6;
      camera.lookAt(0, 11, -28);
    } else if (sceneIndex === 2) {
      // Scene 3: Catastrophic pull-back into dark void with camera shudder
      const shake = Math.sin(clock.getElapsedTime() * 30) * 0.08;
      camera.position.x = Math.sin(progress * 2.0) * 2 + shake;
      camera.position.y = 16 + progress * 8;
      camera.position.z = 32 + progress * 8;
      camera.lookAt(0, 3.5, 0);
    } else if (sceneIndex === 3) {
      // Scene 4: Cinematic side-quarter framing capturing heroes and the dawn horizon
      camera.position.x = 4.6 - progress * 2.2;
      camera.position.y = 2.8;
      camera.position.z = 7.5 - progress * 1.5;
      camera.lookAt(0, 1.8, -2.0);
    } else if (sceneIndex === 4) {
      // Scene 5: Grand panoramic crane shot overlooking the Core Nexus concourse
      const angle = (progress - 0.5) * 0.35;
      camera.position.x = Math.sin(angle) * 12;
      camera.position.y = 22 - progress * 4;
      camera.position.z = 38 - progress * 6;
      camera.lookAt(0, 5.0, 4);
    }
  });

  return null;
};

// ---------------------------------------------------------------------------
// MAIN STORY CINEMATIC ORCHESTRATOR COMPONENT
// ---------------------------------------------------------------------------
export const StoryCinematic: React.FC = () => {
  const flowStage = useGameStore((s) => s.flowStage);
  const setFlowStage = useGameStore((s) => s.setFlowStage);
  const nextCinematicScene = useGameStore((s) => s.nextCinematicScene);
  const skipCinematic = useGameStore((s) => s.skipCinematic);

  // Sound mute state
  const [isMuted, setIsMuted] = useState(soundManager.getMuted());

  // Map flowStage to scene index 0..4
  const sceneIndex = Math.max(
    0,
    ['CINEMATIC_SCENE_1', 'CINEMATIC_SCENE_2', 'CINEMATIC_SCENE_3', 'CINEMATIC_SCENE_4', 'CINEMATIC_SCENE_5'].indexOf(
      flowStage
    )
  );
  const currentScene = SCENES[sceneIndex] || SCENES[0];

  // Automatic playback timer state
  const [sceneElapsed, setSceneElapsed] = useState(0);

  // Reset timer on scene change and play scene audio
  useEffect(() => {
    setSceneElapsed(0);
    switch (sceneIndex) {
      case 0:
        soundManager.playScene1Sound();
        break;
      case 1:
        soundManager.playEnergyPulse();
        break;
      case 2:
        soundManager.playNetworkCollapse();
        break;
      case 3:
        soundManager.playScene4Sound();
        break;
      case 4:
        soundManager.playScene5Sound();
        break;
      default:
        break;
    }
  }, [sceneIndex]);

  // Automatic advance ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setSceneElapsed((prev) => {
        const next = prev + 0.1;
        if (next >= currentScene.duration) {
          if (sceneIndex < 4) {
            nextCinematicScene();
          } else {
            setFlowStage('CHARACTER_SELECTION');
          }
          return 0;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [sceneIndex, currentScene.duration, nextCinematicScene, setFlowStage]);

  // Normalized progress 0..1
  const progressRatio = Math.min(sceneElapsed / currentScene.duration, 1.0);

  // Manual advance on space/enter or click
  const handleNext = () => {
    soundManager.playSelectSound();
    if (sceneIndex < 4) {
      nextCinematicScene();
    } else {
      setFlowStage('CHARACTER_SELECTION');
    }
  };

  const handleSkip = () => {
    soundManager.playSelectSound();
    skipCinematic();
  };

  const toggleSound = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sceneIndex]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none bg-slate-950">
      {/* 3D Real-Time WebGL Cinematic Viewport */}
      <div className="absolute inset-0 -z-10">
        <Canvas shadows camera={{ position: [0, 10, 32], fov: 50 }}>
          <color
            attach="background"
            args={[
              sceneIndex === 0
                ? '#0284c7'
                : sceneIndex === 1
                  ? '#1e102d'
                  : sceneIndex === 2
                    ? '#0f051d'
                    : sceneIndex === 3
                      ? '#b45309'
                      : '#38bdf8'
            ]}
          />
          <ambientLight
            intensity={sceneIndex === 2 ? 0.35 : 1.3}
            color={sceneIndex === 1 ? '#c084fc' : sceneIndex === 3 ? '#fef08a' : '#ffffff'}
          />
          <directionalLight
            position={[25, 40, 20]}
            intensity={sceneIndex === 2 ? 0.5 : 2.8}
            color={sceneIndex === 1 ? '#f43f5e' : sceneIndex === 3 ? '#fbbf24' : '#fffbeb'}
          />

          <Suspense fallback={null}>
            {sceneIndex === 0 && <ConnectedUniverseScene />}
            {sceneIndex === 1 && <UnknownSignalScene />}
            {sceneIndex === 2 && <GreatDisconnectionScene />}
            {sceneIndex === 3 && <NewJourneyScene />}
            {sceneIndex === 4 && <AdventureBeginsScene />}
          </Suspense>

          <CinematicCameraController sceneIndex={sceneIndex} progress={progressRatio} />
        </Canvas>
      </div>

      {/* Atmospheric Vignette Overlay */}
      <div className="absolute inset-0 -z-5 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_40%,_rgba(2,6,23,0.85)_100%)]" />

      {/* ------------------------------------------------------------- */}
      {/* TOP HEADER: Progress Indicator & Audio / Skip Controls */}
      {/* ------------------------------------------------------------- */}
      <header className="flex items-center justify-between w-full px-6 py-4 md:px-12 z-10 pointer-events-none">
        {/* Progress Tracker with auto-filling current bar */}
        <div className="flex flex-col gap-1.5 pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase font-extrabold tracking-widest text-cyan-300 font-mono">
              STORY SCENE {currentScene.id} OF 5
            </span>
          </div>

          <div className="flex items-center gap-2">
            {SCENES.map((s, idx) => {
              const isPast = idx < sceneIndex;
              const isCurrent = idx === sceneIndex;

              return (
                <div
                  key={s.id}
                  className="h-1.5 rounded-full overflow-hidden bg-slate-800/80 transition-all duration-300"
                  style={{ width: isCurrent ? '48px' : '20px' }}
                >
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-100"
                    style={{
                      width: isPast ? '100%' : isCurrent ? `${progressRatio * 100}%` : '0%'
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 pointer-events-auto">
          <button
            onClick={toggleSound}
            className="glass-panel p-2.5 rounded-2xl border border-white/10 text-slate-300 hover:text-white hover:border-cyan-400 transition-all hover:scale-105 active:scale-95 shadow-xl"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>

          <button
            onClick={handleSkip}
            onMouseEnter={() => soundManager.playHoverSound()}
            className="glass-panel px-4 py-2 rounded-2xl border border-white/10 text-slate-300 hover:text-white hover:border-cyan-400 flex items-center gap-2 text-xs font-semibold transition-all hover:scale-105 active:scale-95 shadow-xl shadow-cyan-950/30"
            title="Skip cinematic to Character Selection"
          >
            <span>Skip Cinematic</span>
            <FastForward className="w-3.5 h-3.5 text-cyan-400" />
          </button>
        </div>
      </header>

      {/* ------------------------------------------------------------- */}
      {/* BOTTOM SLIM CINEMATIC SUBTITLE BAR (SHOWS THE 3D WORLD STORY) */}
      {/* ------------------------------------------------------------- */}
      <footer className="w-full pb-4 px-4 md:px-8 z-10 mt-auto pointer-events-none">
        {/* Subtle dark gradient scrim at the bottom so subtitles are 100% legible against any 3D backdrop */}
        <div className="max-w-5xl mx-auto pointer-events-auto">
          <div className="glass-panel rounded-2xl px-5 py-3 md:px-6 md:py-3.5 border border-white/15 bg-slate-950/75 backdrop-blur-md shadow-2xl flex flex-col md:flex-row items-center justify-between gap-3 md:gap-6">
            {/* Left: Compact Narrator Avatar + Identity */}
            <div className="flex items-center gap-3 shrink-0 self-start md:self-center">
              <div className="relative w-8 h-8 rounded-xl bg-cyan-950/80 border border-cyan-400/60 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <Bot className="w-4 h-4 text-cyan-300" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-cyan-400 rounded-full border border-slate-950 animate-ping" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-cyan-300 uppercase tracking-wider font-mono">
                    Byte-7
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-900/60 text-cyan-300 font-mono border border-cyan-700/50">
                    NARRATOR
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">
                  {currentScene.title}
                </span>
              </div>
            </div>

            {/* Center: Cinematic Subtitle Story Text */}
            <div className="flex-1 text-center md:text-left text-slate-100 text-sm sm:text-base font-normal tracking-wide leading-relaxed font-sans">
              "{currentScene.narration}"
            </div>

            {/* Right: Sleek Next Scene Action Button */}
            <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
              <button
                onClick={handleNext}
                onMouseEnter={() => soundManager.playHoverSound()}
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 font-black px-5 py-2 rounded-xl shadow-lg shadow-cyan-500/20 transition-all hover:scale-105 active:scale-95 text-xs tracking-wider uppercase whitespace-nowrap"
              >
                <span>{sceneIndex === 4 ? 'Choose Restorer' : 'Next Scene'}</span>
                <ChevronRight className="w-4 h-4 text-slate-950" />
              </button>
            </div>
          </div>

          {/* Discreet Spacebar hint centered underneath */}
          <div className="text-center mt-1.5 text-[10px] font-mono text-slate-400/80">
            <span>Press </span>
            <kbd className="px-1 py-0.5 bg-slate-900/80 rounded border border-slate-700 text-cyan-300 text-[9px]">
              SPACE
            </kbd>
            <span> to advance</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default StoryCinematic;
