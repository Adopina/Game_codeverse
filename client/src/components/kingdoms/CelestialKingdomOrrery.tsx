import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useProgressionStore } from '@/stores/useProgressionStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useGameStore } from '@/stores/useGameStore';
import { soundManager } from '@/utils/audio';
import type { KingdomId } from '../../../../shared/types/kingdom';
import {
  Globe,
  Sparkles,
  X,
  RotateCcw,
  Zap,
  CheckCircle2,
  Play,
  Pause
} from 'lucide-react';

interface KingdomNode {
  id: KingdomId;
  name: string;
  topic: string;
  color: string;
  emissive: string;
  orbitRadius: number;
  orbitSpeed: number;
  initialAngle: number;
  size: number;
  moons?: number;
  description: string;
  curriculum: string[];
}

const ORBIT_KINGDOMS: KingdomNode[] = [
  {
    id: 'logical-forest',
    name: 'Logical Forest',
    topic: 'Logic, Conditions & Control Flow',
    color: '#10b981',
    emissive: '#059669',
    orbitRadius: 15,
    orbitSpeed: 0.16,
    initialAngle: 0,
    size: 2.2,
    moons: 2,
    description: 'An ancient enchanted forest where algorithms grow like giant redwood trees. Solve stone gate counters, sequence gardens, and restore the ancient Memory Tree.',
    curriculum: ['Sequential Execution', 'Odd & Even Logic', 'Relational Operators', 'Variable State', 'Memory Scoping']
  },
  {
    id: 'java-kingdom',
    name: 'Java Kingdom',
    topic: 'Object-Oriented Architecture',
    color: '#f59e0b',
    emissive: '#d97706',
    orbitRadius: 21,
    orbitSpeed: 0.13,
    initialAngle: Math.PI * 0.25,
    size: 2.4,
    moons: 1,
    description: 'A grand royal realm of golden spires and architectural order. Master classes, inheritance hierarchies, and structured encapsulation.',
    curriculum: ['Classes & Objects', 'Inheritance', 'Polymorphism', 'Encapsulation']
  },
  {
    id: 'python-wilds',
    name: 'Python Wilds',
    topic: 'Data Manipulation & Scripts',
    color: '#38bdf8',
    emissive: '#0284c7',
    orbitRadius: 27,
    orbitSpeed: 0.10,
    initialAngle: Math.PI * 0.5,
    size: 2.1,
    moons: 3,
    description: 'A sprawling biome of dynamic adaptability. Traverse rapid stream pipelines, script automation monoliths, and functional logic springs.',
    curriculum: ['Dynamic Typing', 'List Comprehensions', 'Data Parsing', 'Functional Lambdas']
  },
  {
    id: 'webcity',
    name: 'WebCity',
    topic: 'Client-Server & DOM Systems',
    color: '#ec4899',
    emissive: '#db2777',
    orbitRadius: 33,
    orbitSpeed: 0.08,
    initialAngle: Math.PI * 0.75,
    size: 2.3,
    moons: 1,
    description: 'A neon metropolis connected by hyper-speed fiber optic cables. Build reactive interfaces, handle async network protocols, and style responsive viewports.',
    curriculum: ['DOM Manipulation', 'Event Loops', 'Async/Await', 'REST APIs']
  },
  {
    id: 'data-district',
    name: 'Data District',
    topic: 'Databases & Relational Schema',
    color: '#3b82f6',
    emissive: '#1d4ed8',
    orbitRadius: 39,
    orbitSpeed: 0.065,
    initialAngle: Math.PI * 1.0,
    size: 2.2,
    moons: 2,
    description: 'Towering crystalline database obelisks storing the collective memories of the universe. Execute queries, normalize tables, and maintain relational integrity.',
    curriculum: ['SQL Queries', 'Relational Schemas', 'Indexing & Joins', 'ACID Transactions']
  },
  {
    id: 'cloud-skywalker',
    name: 'Cloud Sphere',
    topic: 'Distributed Systems & Microservices',
    color: '#06b6d4',
    emissive: '#0891b2',
    orbitRadius: 45,
    orbitSpeed: 0.055,
    initialAngle: Math.PI * 1.25,
    size: 2.5,
    moons: 4,
    description: 'Floating stratospheric cloud islands running high-availability container clusters. Scale microservices and manage decentralized networks.',
    curriculum: ['Virtualization', 'Containers & Pods', 'Load Balancing', 'Fault Tolerance']
  },
  {
    id: 'cyber-fortress',
    name: 'Cyber Fortress',
    topic: 'Cybersecurity & Cryptography',
    color: '#ef4444',
    emissive: '#dc2626',
    orbitRadius: 51,
    orbitSpeed: 0.045,
    initialAngle: Math.PI * 1.5,
    size: 2.4,
    moons: 2,
    description: 'An impenetrable citadel protected by cryptographic firewalls and encryption protocols. Defend against intrusion anomalies and decode cipher runes.',
    curriculum: ['Symmetric/Asymmetric Ciphers', 'Firewall Rules', 'Hash Signatures', 'Vulnerability Audits']
  },
  {
    id: 'ai-laboratory',
    name: 'AI Laboratory',
    topic: 'Machine Learning & Neural Nets',
    color: '#a855f7',
    emissive: '#7e22ce',
    orbitRadius: 57,
    orbitSpeed: 0.038,
    initialAngle: Math.PI * 1.75,
    size: 2.6,
    moons: 3,
    description: 'A subterranean synth-lab harnessing multi-layer neural networks and deep model tensors. Train weights, optimize loss functions, and discover emergent intelligence.',
    curriculum: ['Perceptrons & Weights', 'Gradient Descent', 'Activation Functions', 'Transformers']
  }
];

// ---------------------------------------------------------------------------
// 1. CELESTIAL SUN-CRYSTAL (CORE NEXUS CENTERPIECE)
// ---------------------------------------------------------------------------
const SunCrystalStar: React.FC<{ isFocused: boolean; onClick: () => void }> = ({ isFocused, onClick }) => {
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const coronaRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.4;
      coreRef.current.rotation.x = Math.sin(t * 0.6) * 0.1;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.5;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = -t * 0.35;
      ring2Ref.current.rotation.y = t * 0.4;
    }
    if (coronaRef.current) {
      const pulse = 1.0 + Math.sin(t * 3.0) * 0.06;
      coronaRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group position={[0, 0, 0]} onClick={onClick}>
      {/* Radiant Sun-Star Core */}
      <mesh ref={coreRef}>
        <octahedronGeometry args={[4.2, 0]} />
        <meshStandardMaterial color="#ffffff" emissive="#00f0ff" emissiveIntensity={isFocused ? 6.0 : 4.5} />
      </mesh>

      {/* Atmospheric Corona Aura */}
      <mesh ref={coronaRef}>
        <sphereGeometry args={[5.2, 24, 24]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={isFocused ? 0.35 : 0.22} />
      </mesh>

      {/* Golden Rune Torus 1 */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.8, 0.22, 12, 48]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={3.5} />
      </mesh>

      {/* Cyan Mana Torus 2 */}
      <mesh ref={ring2Ref} rotation={[Math.PI / 3, Math.PI / 4, 0]}>
        <torusGeometry args={[8.4, 0.16, 12, 48]} />
        <meshStandardMaterial color="#00f0ff" emissive="#0284c7" emissiveIntensity={3.0} />
      </mesh>

      {/* Primary Celestial Sun Light */}
      <pointLight color="#00f0ff" intensity={18} distance={150} />
      <pointLight color="#fbbf24" intensity={8} distance={80} />
    </group>
  );
};

// ---------------------------------------------------------------------------
// 2. CELESTIAL PLANETARY REALM (A FLOATING KINGDOM ORRERY NODE)
// ---------------------------------------------------------------------------
interface PlanetaryRealmProps {
  node: KingdomNode;
  time: number;
  isSelected: boolean;
  onSelect: (node: KingdomNode) => void;
}

const PlanetaryRealm: React.FC<PlanetaryRealmProps> = ({
  node,
  time,
  isSelected,
  onSelect
}) => {
  const currentAngle = node.initialAngle + time * node.orbitSpeed;
  const posX = Math.sin(currentAngle) * node.orbitRadius;
  const posZ = Math.cos(currentAngle) * node.orbitRadius;
  const posY = Math.sin(node.initialAngle * 3 + time * 0.5) * 1.5;

  const meshRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.015;
    }
    if (ringRef.current && isSelected) {
      ringRef.current.rotation.z += 0.03;
    }
  });

  return (
    <group position={[posX, posY, posZ]}>
      {/* Interactive Hit Container */}
      <group
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node);
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        {/* Core Biome Sphere */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[node.size, 24, 24]} />
          <meshStandardMaterial
            color={node.color}
            emissive={node.emissive}
            emissiveIntensity={isSelected ? 3.0 : 1.2}
            roughness={0.4}
            metalness={0.2}
          />
        </mesh>

        {/* Floating Atmospheric Ring for selected / active realm */}
        {isSelected && (
          <mesh ref={ringRef} rotation={[Math.PI / 2.5, 0, 0]}>
            <torusGeometry args={[node.size * 1.6, 0.08, 8, 32]} />
            <meshStandardMaterial color="#ffffff" emissive={node.color} emissiveIntensity={4.0} />
          </mesh>
        )}

        {/* Orbiting Satellite Moon Shards */}
        {node.moons &&
          Array.from({ length: node.moons }).map((_, mIdx) => {
            const mAngle = time * (1.2 + mIdx * 0.4) + mIdx * 2.0;
            const mDist = node.size * (1.8 + mIdx * 0.5);
            const mx = Math.sin(mAngle) * mDist;
            const mz = Math.cos(mAngle) * mDist;
            const my = Math.sin(mAngle * 2) * 0.4;
            return (
              <mesh key={mIdx} position={[mx, my, mz]}>
                <octahedronGeometry args={[0.25, 0]} />
                <meshStandardMaterial color="#f8fafc" emissive={node.color} emissiveIntensity={2.0} />
              </mesh>
            );
          })}
      </group>

      {/* Floating Holographic Nameplate above Realm */}
      <group position={[0, node.size + 1.2, 0]}>
        <mesh>
          <boxGeometry args={[node.name.length * 0.32 + 1.0, 0.65, 0.05]} />
          <meshStandardMaterial
            color="#090d16"
            emissive={isSelected ? node.color : '#1e293b'}
            emissiveIntensity={isSelected ? 1.5 : 0.4}
            transparent
            opacity={0.9}
          />
        </mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 3. ORBITAL TRACK RINGS
// ---------------------------------------------------------------------------
const OrbitalTrack: React.FC<{ radius: number; color: string; isHighlighted: boolean }> = ({
  radius,
  color,
  isHighlighted
}) => {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const segments = 96;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.sin(theta) * radius, 0, Math.cos(theta) * radius));
    }
    return pts;
  }, [radius]);

  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);

  const lineObject = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({
      color: isHighlighted ? '#00f0ff' : color,
      transparent: true,
      opacity: isHighlighted ? 0.75 : 0.25
    });
    return new THREE.Line(geometry, mat);
  }, [geometry, color, isHighlighted]);

  return <primitive object={lineObject} />;
};

// ---------------------------------------------------------------------------
// 4. SMOOTH CAMERA SWOOP CONTROLLER (SOLAR SYSTEM SCOPE MECHANIC)
// ---------------------------------------------------------------------------
const OrreryCameraController: React.FC<{
  selectedNode: KingdomNode | null;
  time: number;
}> = ({ selectedNode, time }) => {
  const { camera } = useThree();

  useFrame((_, delta) => {
    if (selectedNode) {
      // Calculate selected kingdom current 3D position
      const currentAngle = selectedNode.initialAngle + time * selectedNode.orbitSpeed;
      const targetX = Math.sin(currentAngle) * selectedNode.orbitRadius;
      const targetZ = Math.cos(currentAngle) * selectedNode.orbitRadius;
      const targetY = Math.sin(selectedNode.initialAngle * 3 + time * 0.5) * 1.5;

      // Close-up inspection camera position offset
      const camTargetX = targetX + Math.sin(currentAngle + 0.4) * (selectedNode.size * 3.8);
      const camTargetZ = targetZ + Math.cos(currentAngle + 0.4) * (selectedNode.size * 3.8);
      const camTargetY = targetY + selectedNode.size * 1.8;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetX, 4.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetY, 4.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetZ, 4.0, delta);
      camera.lookAt(targetX, targetY, targetZ);
    } else {
      // System view (high angle 3D overview of the entire planetary matrix)
      const defaultCamX = 0;
      const defaultCamY = 55;
      const defaultCamZ = 65;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, defaultCamX, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, defaultCamY, 3.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, defaultCamZ, 3.0, delta);
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
};

// ---------------------------------------------------------------------------
// 5. MAIN CELESTIAL KINGDOM ORRERY ORCHESTRATOR COMPONENT
// ---------------------------------------------------------------------------
export const CelestialKingdomOrrery: React.FC = () => {
  const isKingdomsMapOpen = useGameStore((s) => s.isKingdomsMapOpen);
  const toggleKingdomsMap = useGameStore((s) => s.toggleKingdomsMap);
  const currentKingdom = useProgressionStore((s) => s.currentKingdom);
  const enterKingdom = useProgressionStore((s) => s.enterKingdom);

  const [selectedNode, setSelectedNode] = useState<KingdomNode | null>(
    () => ORBIT_KINGDOMS.find((k) => k.id === currentKingdom) || ORBIT_KINGDOMS[0]
  );
  const [simulationSpeed, setSimulationSpeed] = useState<number>(1.0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [time, setTime] = useState<number>(0);

  if (!isKingdomsMapOpen) return null;

  const handleWarp = (targetKingdom: KingdomId) => {
    soundManager.playWarpEffect();
    usePlayerStore.setState((s) => ({
      profile: { ...s.profile, activeKingdomId: targetKingdom },
      position: targetKingdom === 'core-nexus' ? [0, 0.5, 9] : [0, 0.5, 18]
    }));
    enterKingdom(targetKingdom);
    toggleKingdomsMap();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none bg-slate-950/95 pointer-events-auto animate-in fade-in duration-300">
      {/* 3D Real-Time WebGL Orrery Viewport */}
      <div className="absolute inset-0">
        <Canvas shadows camera={{ position: [0, 55, 65], fov: 48 }}>
          <color attach="background" args={['#030712']} />
          <ambientLight intensity={0.4} color="#38bdf8" />

          {/* Deep Space Starfield Sphere */}
          <mesh>
            <sphereGeometry args={[200, 32, 24]} />
            <meshBasicMaterial color="#020617" side={THREE.BackSide} />
          </mesh>

          {/* Central Core Nexus Sun Crystal */}
          <SunCrystalStar
            isFocused={selectedNode === null}
            onClick={() => {
              soundManager.playSelectSound();
              setSelectedNode(null);
            }}
          />

          {/* Concentric Orbital Tracks */}
          {ORBIT_KINGDOMS.map((k) => (
            <OrbitalTrack
              key={`orbit-${k.id}`}
              radius={k.orbitRadius}
              color={k.color}
              isHighlighted={selectedNode?.id === k.id}
            />
          ))}

          {/* 8 Orbiting Kingdom Realms */}
          {ORBIT_KINGDOMS.map((k) => (
            <PlanetaryRealm
              key={k.id}
              node={k}
              time={time}
              isSelected={selectedNode?.id === k.id}
              onSelect={(node) => {
                soundManager.playSelectSound();
                setSelectedNode(node);
              }}
            />
          ))}

          {/* Orrery Camera Swoop Controller */}
          <OrreryCameraController selectedNode={selectedNode} time={time} />

          {/* Real-time Ticker for celestial orbits */}
          <TickerEffect
            isPaused={isPaused}
            speed={simulationSpeed}
            onTick={(delta) => setTime((t) => t + delta)}
          />

          {/* Enable Orbit Controls only when in full system view */}
          {!selectedNode && <OrbitControls maxDistance={140} minDistance={25} enablePan={true} />}
        </Canvas>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TOP HEADER: Celestial Matrix Title & Quick Controls */}
      {/* ------------------------------------------------------------- */}
      <header className="relative z-10 flex items-center justify-between w-full px-6 py-5 md:px-12 pointer-events-none">
        <div className="flex items-center gap-3.5 pointer-events-auto">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 border border-white/20">
            <Globe className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-widest text-cyan-300 font-mono">
                SOLAR CELESTIAL ORRERY
              </span>
              <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded-full font-mono">
                Interactive Matrix Model
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-black text-white tracking-wide">
              The Eight Kingdoms of CODEVERSE
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 pointer-events-auto">
          {/* Simulation Play/Pause */}
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="glass-panel px-3.5 py-2.5 rounded-2xl border border-white/10 text-cyan-300 hover:text-white hover:border-cyan-400 flex items-center gap-1.5 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-xl bg-slate-950/80 backdrop-blur-md"
            title={isPaused ? 'Resume Orbit Simulation' : 'Pause Orbit Simulation'}
          >
            {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
            <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          {/* Simulation Speed Cycle */}
          <button
            onClick={() => setSimulationSpeed((s) => (s === 1.0 ? 2.5 : s === 2.5 ? 0.5 : 1.0))}
            className="glass-panel px-3.5 py-2.5 rounded-2xl border border-white/10 text-cyan-300 hover:text-white hover:border-cyan-400 flex items-center gap-1.5 text-xs font-mono font-bold transition-all hover:scale-105 active:scale-95 shadow-xl bg-slate-950/80 backdrop-blur-md"
            title="Cycle Orbit Simulation Speed (0.5x, 1x, 2.5x)"
          >
            <span>{simulationSpeed}x Speed</span>
          </button>

          {/* Zoom Out to System View Button */}
          {selectedNode && (
            <button
              onClick={() => {
                soundManager.playSelectSound();
                setSelectedNode(null);
              }}
              className="glass-panel px-4 py-2.5 rounded-2xl border border-cyan-500/40 text-cyan-300 hover:text-white hover:border-cyan-400 flex items-center gap-2 text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-xl bg-slate-950/80 backdrop-blur-md"
            >
              <RotateCcw className="w-4 h-4 text-cyan-400" />
              <span>Full System View</span>
            </button>
          )}

          {/* Close Orrery Button */}
          <button
            onClick={toggleKingdomsMap}
            className="glass-panel p-2.5 rounded-2xl border border-white/10 text-slate-400 hover:text-white hover:border-rose-400 transition-all hover:scale-105 active:scale-95 shadow-xl bg-slate-950/80 backdrop-blur-md"
            title="Return to Game"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* ------------------------------------------------------------- */}
      {/* BOTTOM CAROUSEL / DOSSIER PANEL */}
      {/* ------------------------------------------------------------- */}
      <footer className="relative z-10 w-full px-6 pb-6 md:px-12 pointer-events-none flex flex-col md:flex-row items-end justify-between gap-6">
        {/* LEFT: Quick Kingdom Planet Bar */}
        <div className="pointer-events-auto flex items-center gap-2 overflow-x-auto max-w-full pb-2 md:pb-0 scrollbar-none">
          {ORBIT_KINGDOMS.map((k) => {
            const isSelected = selectedNode?.id === k.id;
            const isCurrent = currentKingdom === k.id;

            return (
              <button
                key={k.id}
                onClick={() => {
                  soundManager.playSelectSound();
                  setSelectedNode(k);
                }}
                className={`px-3 py-2 rounded-2xl border transition-all flex items-center gap-2 shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 border-cyan-400 text-white shadow-lg shadow-cyan-500/20 scale-105'
                    : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
                }`}
              >
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: k.color }} />
                <span className="text-xs font-bold">{k.name}</span>
                {isCurrent && (
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                )}
              </button>
            );
          })}
        </div>

        {/* RIGHT: Detailed Kingdom Dossier Card */}
        {selectedNode && (
          <div className="pointer-events-auto w-full md:w-[440px] glass-panel rounded-3xl p-6 border-2 border-cyan-500/40 bg-slate-950/95 shadow-2xl backdrop-blur-xl animate-in slide-in-from-right-4 duration-300">
            {/* Header info */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-slate-950 text-base shadow"
                  style={{ backgroundColor: selectedNode.color }}
                >
                  {selectedNode.name[0]}
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">{selectedNode.name}</h3>
                  <span className="text-xs font-mono text-cyan-400">{selectedNode.topic}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-[11px] font-mono font-medium text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Unlocked</span>
              </div>
            </div>

            {/* Kingdom Lore */}
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed my-3">
              {selectedNode.description}
            </p>

            {/* Curriculum Focus Badges */}
            <div className="mb-4">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                Core Computational Curriculum
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedNode.curriculum.map((c, i) => (
                  <span
                    key={i}
                    className="text-[10px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-mono"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
              {currentKingdom === selectedNode.id ? (
                <button
                  disabled
                  className="flex-1 py-3 rounded-2xl bg-slate-800/80 text-slate-400 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-default"
                >
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>Currently Exploring This Realm</span>
                </button>
              ) : (
                <button
                  onClick={() => handleWarp(selectedNode.id)}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95 shadow-xl shadow-cyan-500/25"
                >
                  <Zap className="w-4 h-4 text-slate-950 fill-current" />
                  <span>Warp to {selectedNode.name}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </footer>
    </div>
  );
};

// Helper component to handle frame time tick
const TickerEffect: React.FC<{
  isPaused: boolean;
  speed: number;
  onTick: (delta: number) => void;
}> = ({ isPaused, speed, onTick }) => {
  useFrame((_, delta) => {
    if (!isPaused) {
      onTick(delta * speed);
    }
  });
  return null;
};

export default CelestialKingdomOrrery;
