import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useGameStore } from '@/stores/useGameStore';
import { CharacterModel } from '@/game/characters/CharacterModel';
import { soundManager } from '@/utils/audio';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Terminal,
  Activity
} from 'lucide-react';
import type { CharacterId } from '@shared/types/player';

// ---------------------------------------------------------------------------
// 3D SELECTION CHAMBER WITH DYNAMIC CAMERA CHOREOGRAPHY
// ---------------------------------------------------------------------------
const SelectionChamber3D: React.FC<{ selected: CharacterId; onSelect: (c: CharacterId) => void }> = ({
  selected,
  onSelect
}) => {
  const isLeo = selected === 'leo';
  const spotlightRef = useRef<THREE.SpotLight>(null);
  const chamberGroupRef = useRef<THREE.Group>(null);

  // Floating cyber-embers
  const particlePositions = React.useMemo(() => {
    const arr = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = Math.random() * 8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    return arr;
  }, []);

  useFrame(({ camera }, delta) => {

    // 1. Smooth dynamic camera framing: lerp camera position and target toward selected character
    const targetCamX = isLeo ? -0.85 : 0.85;
    const targetLookX = isLeo ? -1.8 : 1.8;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 5.0, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.45, 5.0, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 4.2, 5.0, delta);
    camera.lookAt(targetLookX, 1.05, 0);

    // 2. Smooth spotlight tracking
    if (spotlightRef.current) {
      const spotX = isLeo ? -2.0 : 2.0;
      spotlightRef.current.position.x = THREE.MathUtils.damp(spotlightRef.current.position.x, spotX, 6.0, delta);
      spotlightRef.current.target.position.x = spotX;
      spotlightRef.current.target.updateMatrixWorld();
    }
  });

  return (
    <group ref={chamberGroupRef}>
      {/* Daylight & Ambient Chamber Fill Lighting */}
      <ambientLight intensity={1.5} color="#e0f2fe" />
      <directionalLight position={[10, 16, 12]} intensity={2.8} castShadow color="#fffbeb" />
      <directionalLight position={[-10, 10, -6]} intensity={1.6} color="#7dd3fc" />

      {/* Dynamic Dramatic Spotlight on Active Hero */}
      <spotLight
        ref={spotlightRef}
        position={[-2.0, 9, 3]}
        intensity={14.0}
        angle={0.42}
        penumbra={0.65}
        color={isLeo ? '#38bdf8' : '#c084fc'}
        distance={22}
      />

      {/* Front Accent Lights for Leo and Clara */}
      <pointLight position={[-2.0, 1.4, 2.4]} intensity={2.6} distance={6} color="#38bdf8" />
      <pointLight position={[2.0, 1.4, 2.4]} intensity={2.6} distance={6} color="#e879f9" />

      {/* Chamber Sky Void */}
      <mesh position={[0, 0, -25]}>
        <sphereGeometry args={[35, 24, 16]} />
        <meshBasicMaterial color="#030712" side={THREE.BackSide} />
      </mesh>

      {/* Monolithic Background Columns & Architectural Ribs */}
      {[-8, -4, 4, 8].map((cx, idx) => (
        <group key={idx} position={[cx, 0, -10]}>
          <mesh position={[0, 6, 0]}>
            <cylinderGeometry args={[0.9, 1.2, 14, 8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.4} />
          </mesh>
          {/* Glowing vertical energy conduit on column */}
          <mesh position={[0, 6, 0.95]}>
            <boxGeometry args={[0.15, 13.5, 0.1]} />
            <meshStandardMaterial
              color={cx < 0 ? '#00f0ff' : '#c084fc'}
              emissive={cx < 0 ? '#00f0ff' : '#c084fc'}
              emissiveIntensity={2.5}
            />
          </mesh>
        </group>
      ))}

      {/* Central Distant Floating Crystal */}
      <mesh position={[0, 6.5, -8]} rotation={[0, 0, Math.PI / 4]}>
        <octahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={3.0} />
      </mesh>

      {/* Chamber Floor Ground (Dark Indigo Reflective Hexagonal Base) */}
      <mesh position={[0, -0.6, 0]} receiveShadow>
        <cylinderGeometry args={[11, 12, 0.4, 32]} />
        <meshStandardMaterial color="#090d16" roughness={0.35} metalness={0.6} />
      </mesh>

      {/* ------------------------------------------------------------- */}
      {/* LEO PEDESTAL DAIS (Left, X = -2.0) */}
      {/* ------------------------------------------------------------- */}
      <group
        position={[-2.0, -0.35, 0]}
        onClick={() => onSelect('leo')}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        {/* Tier 1 Base Plinth */}
        <mesh receiveShadow position={[0, 0, 0]}>
          <cylinderGeometry args={[1.65, 1.8, 0.25, 32]} />
          <meshStandardMaterial
            color={isLeo ? '#0284c7' : '#1e293b'}
            roughness={0.4}
            metalness={isLeo ? 0.6 : 0.2}
          />
        </mesh>

        {/* Tier 2 White Marble Platform */}
        <mesh receiveShadow position={[0, 0.18, 0]}>
          <cylinderGeometry args={[1.45, 1.55, 0.16, 32]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>

        {/* Inlaid Cyan Rune Ring */}
        <mesh position={[0, 0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.05, 1.35, 32]} />
          <meshBasicMaterial
            color={isLeo ? '#38bdf8' : '#475569'}
            transparent
            opacity={isLeo ? 0.95 : 0.3}
          />
        </mesh>

        {/* Floating Pulsing Aura Ring when selected */}
        {isLeo && (
          <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.38, 1.48, 32]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} />
          </mesh>
        )}
      </group>

      {/* 3D Model: Leo on Left Pedestal */}
      <group
        position={[-2.0, -0.08, 0]}
        rotation={[0, Math.PI / 10, 0]}
        onClick={() => onSelect('leo')}
      >
        <CharacterModel characterId="leo" movementState="IDLE" />
      </group>

      {/* ------------------------------------------------------------- */}
      {/* CLARA PEDESTAL DAIS (Right, X = 2.0) */}
      {/* ------------------------------------------------------------- */}
      <group
        position={[2.0, -0.35, 0]}
        onClick={() => onSelect('clara')}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        {/* Tier 1 Base Plinth */}
        <mesh receiveShadow position={[0, 0, 0]}>
          <cylinderGeometry args={[1.65, 1.8, 0.25, 32]} />
          <meshStandardMaterial
            color={!isLeo ? '#7c3aed' : '#1e293b'}
            roughness={0.4}
            metalness={!isLeo ? 0.6 : 0.2}
          />
        </mesh>

        {/* Tier 2 White Marble Platform */}
        <mesh receiveShadow position={[0, 0.18, 0]}>
          <cylinderGeometry args={[1.45, 1.55, 0.16, 32]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>

        {/* Inlaid Violet Rune Ring */}
        <mesh position={[0, 0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.05, 1.35, 32]} />
          <meshBasicMaterial
            color={!isLeo ? '#c084fc' : '#475569'}
            transparent
            opacity={!isLeo ? 0.95 : 0.3}
          />
        </mesh>

        {/* Floating Pulsing Aura Ring when selected */}
        {!isLeo && (
          <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.38, 1.48, 32]} />
            <meshBasicMaterial color="#c084fc" transparent opacity={0.8} />
          </mesh>
        )}
      </group>

      {/* 3D Model: Clara on Right Pedestal */}
      <group
        position={[2.0, -0.08, 0]}
        rotation={[0, -Math.PI / 10, 0]}
        onClick={() => onSelect('clara')}
      >
        <CharacterModel characterId="clara" movementState="IDLE" />
      </group>

      {/* Ambient Floating Cyber Dust Particles */}
      <points position={[0, 0, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.06} color="#7dd3fc" transparent opacity={0.65} />
      </points>
    </group>
  );
};

// ---------------------------------------------------------------------------
// MAIN CHARACTER SELECTION SCENE OVERLAY
// ---------------------------------------------------------------------------
export const CharacterSelectScene: React.FC = () => {
  const selectedCharacter = usePlayerStore((s) => s.selectedCharacter);
  const setCharacter = usePlayerStore((s) => s.setCharacter);
  const confirmCharacterSelection = useGameStore((s) => s.confirmCharacterSelection);

  const [isEmbarking, setIsEmbarking] = useState(false);

  // Play ambient chamber sound on load
  useEffect(() => {
    soundManager.playChamberHum();
  }, []);

  const handleSelect = (char: CharacterId) => {
    soundManager.playSelectSound();
    setCharacter(char);
  };

  const handleConfirm = () => {
    if (isEmbarking) return;
    setIsEmbarking(true);
    soundManager.playWarpEffect();
    soundManager.playCelestialChime();

    setTimeout(() => {
      confirmCharacterSelection(selectedCharacter);
    }, 600);
  };

  const isLeo = selectedCharacter === 'leo';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none bg-slate-950 transition-opacity duration-700 ${isEmbarking ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
        }`}
    >
      {/* Real-time 3D Viewport Canvas */}
      <div className="absolute inset-0 -z-10">
        <Canvas shadows camera={{ position: [0, 1.4, 4.6], fov: 46 }}>
          <Suspense fallback={null}>
            <SelectionChamber3D selected={selectedCharacter} onSelect={handleSelect} />
          </Suspense>
        </Canvas>
      </div>

      {/* Atmospheric Vignette & Contrast Gradients */}
      <div className="absolute inset-0 -z-5 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_40%,_rgba(2,6,23,0.8)_100%)]" />

      {/* ------------------------------------------------------------- */}
      {/* 1. TOP HEADER: Title & Parity Verification Badge */}
      {/* ------------------------------------------------------------- */}
      <header className="flex flex-col items-center pt-7 px-6 z-10 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-950/80 border border-cyan-400/30 shadow-xl backdrop-blur-md mb-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-[11px] font-mono tracking-widest text-emerald-300 uppercase font-semibold">
            100% Mechanical Parity • Equivalent Learning Journey
          </span>
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] font-sans">
          CHOOSE YOUR RESTORER
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-lg mt-1 font-medium">
          Select your champion to restore the synchronization matrices across CODEVERSE.
        </p>
      </header>

      {/* ------------------------------------------------------------- */}
      {/* 2. CENTER: Interactive Hero Cards (Click to Select) */}
      {/* ------------------------------------------------------------- */}
      <div className="w-full px-6 md:px-14 z-10 flex items-center justify-between pointer-events-none max-w-7xl mx-auto my-auto">
        {/* LEO DOSSIER CARD (LEFT) */}
        <div
          onClick={() => handleSelect('leo')}
          className={`pointer-events-auto cursor-pointer transition-all duration-300 w-full max-w-[320px] rounded-3xl p-5 border backdrop-blur-xl ${isLeo
            ? 'bg-slate-950/90 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.4)] scale-105'
            : 'bg-slate-950/50 border-slate-800 hover:border-slate-700 opacity-80 hover:opacity-100 hover:scale-100'
            }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-black text-slate-950 text-lg shadow-md">
                L
              </div>
              <div>
                <h3 className="text-xl font-black text-white uppercase tracking-wider">LEO</h3>
                <span className="text-[11px] font-mono text-cyan-300 font-semibold">
                  Explorer & Technologist
                </span>
              </div>
            </div>

            {isLeo && (
              <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                Selected
              </span>
            )}
          </div>

          <p className="text-xs text-slate-300 mt-3 leading-relaxed">
            Curious, brave, and inventive. Leo decodes structural logic and navigates mechanical pathways with swift intuition.
          </p>

          {/* Stats & Capabilities */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col gap-1.5 font-mono text-[11px]">
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <Activity className="w-3.5 h-3.5" /> Speed:
              </span>
              <span className="font-bold text-white">100%</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <Zap className="w-3.5 h-3.5" /> Jump Velocity:
              </span>
              <span className="font-bold text-white">100%</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <Terminal className="w-3.5 h-3.5" /> Coding Engine:
              </span>
              <span className="font-bold text-white">Level 1 Ready</span>
            </div>
          </div>
        </div>

        {/* CLARA DOSSIER CARD (RIGHT) */}
        <div
          onClick={() => handleSelect('clara')}
          className={`pointer-events-auto cursor-pointer transition-all duration-300 w-full max-w-[320px] rounded-3xl p-5 border backdrop-blur-xl ${!isLeo
            ? 'bg-slate-950/90 border-purple-400 shadow-[0_0_30px_rgba(192,132,252,0.4)] scale-105'
            : 'bg-slate-950/50 border-slate-800 hover:border-slate-700 opacity-80 hover:opacity-100 hover:scale-100'
            }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-fuchsia-400 to-purple-600 flex items-center justify-center font-black text-slate-950 text-lg shadow-md">
                C
              </div>
              <div>
                <h3 className="text-xl font-black text-white uppercase tracking-wider">CLARA</h3>
                <span className="text-[11px] font-mono text-purple-300 font-semibold">
                  Architect & Ciphermage
                </span>
              </div>
            </div>

            {!isLeo && (
              <span className="text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-400/40 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                Selected
              </span>
            )}
          </div>

          <p className="text-xs text-slate-300 mt-3 leading-relaxed">
            Analytical, observant, and determined. Clara analyzes algorithmic matrices and reconstructs broken data architectures.
          </p>

          {/* Stats & Capabilities */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col gap-1.5 font-mono text-[11px]">
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 text-purple-400">
                <Activity className="w-3.5 h-3.5" /> Speed:
              </span>
              <span className="font-bold text-white">100%</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 text-purple-400">
                <Zap className="w-3.5 h-3.5" /> Jump Velocity:
              </span>
              <span className="font-bold text-white">100%</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 text-purple-400">
                <Terminal className="w-3.5 h-3.5" /> Coding Engine:
              </span>
              <span className="font-bold text-white">Level 1 Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 3. BOTTOM ACTION BAR: CONFIRM CHARACTER BUTTON */}
      {/* ------------------------------------------------------------- */}
      <footer className="w-full px-6 pb-8 md:px-14 md:pb-10 z-10 flex flex-col items-center gap-3">
        {/* Large Confirm Character Button */}
        <div className="relative group cursor-pointer" onClick={handleConfirm}>
          <div
            className={`absolute -inset-2.5 rounded-full blur-xl opacity-80 group-hover:opacity-100 transition duration-500 animate-pulse ${isLeo
              ? 'bg-gradient-to-r from-cyan-400 to-blue-600'
              : 'bg-gradient-to-r from-purple-400 to-fuchsia-600'
              }`}
          />
          <button
            onClick={handleConfirm}
            onMouseEnter={() => soundManager.playHoverSound()}
            disabled={isEmbarking}
            className="relative px-12 py-5 sm:px-16 sm:py-5 bg-gradient-to-r from-cyan-500 via-sky-600 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-lg sm:text-xl rounded-full shadow-2xl flex items-center gap-3 border-2 border-white/50 transform group-hover:scale-105 active:scale-95 transition-all duration-300 uppercase tracking-widest"
          >
            <Sparkles className="w-5 h-5 text-white animate-spin" style={{ animationDuration: '8s' }} />
            <span className="drop-shadow">
              {isEmbarking
                ? 'Entering Core Nexus...'
                : `EMBARK AS ${selectedCharacter.toUpperCase()}`}
            </span>
            <ArrowRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Subtitle Parity Assurance */}
        <p className="text-[11px] font-mono text-slate-400 text-center max-w-md">
          Both characters retain identical movement physics, coding altars, and world interactions.
        </p>
      </footer>
    </div>
  );
};
export default CharacterSelectScene;
