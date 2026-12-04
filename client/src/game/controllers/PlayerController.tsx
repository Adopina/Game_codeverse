import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useInputStore } from '@/stores/useInputStore';
import { usePlayerStore, MovementState } from '@/stores/usePlayerStore';
import { useProgressionStore } from '@/stores/useProgressionStore';
import { CharacterModel } from '../characters/CharacterModel';
import { Byte7Drone } from '../characters/Byte7Drone';
import { KINGDOMS } from '@shared/constants/kingdoms';

export const PlayerController: React.FC = () => {
  const playerRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  const selectedCharacter = usePlayerStore((s) => s.selectedCharacter);
  const position = usePlayerStore((s) => s.position);
  const rotationY = usePlayerStore((s) => s.rotationY);
  const movementState = usePlayerStore((s) => s.movementState);
  const updatePosition = usePlayerStore((s) => s.updatePosition);
  const setInteractable = usePlayerStore((s) => s.setInteractable);
  const teleportTarget = usePlayerStore((s) => s.teleportTarget);
  const clearTeleport = usePlayerStore((s) => s.clearTeleport);

  // Velocity and physics state
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const isGrounded = useRef(true);
  const currentRotation = useRef(rotationY);

  useFrame((_, delta) => {
    if (!playerRef.current) return;

    // Handle instant teleportation requests (kingdom transitions, waypoints)
    if (teleportTarget) {
      playerRef.current.position.set(teleportTarget[0], teleportTarget[1], teleportTarget[2]);
      velocity.current.set(0, 0, 0);
      clearTeleport();
    }

    const dt = Math.min(delta, 0.1);
    const input = useInputStore.getState();

    // 1. Gather directional input (keyboard + virtual joystick)
    let moveZ = 0;
    let moveX = 0;

    if (input.forward) moveZ -= 1;
    if (input.backward) moveZ += 1;
    if (input.left) moveX -= 1;
    if (input.right) moveX += 1;

    // Add joystick axis
    if (input.joystickY !== 0) moveZ += input.joystickY;
    if (input.joystickX !== 0) moveX += input.joystickX;

    const inputVector = new THREE.Vector2(moveX, moveZ);
    const hasInput = inputVector.lengthSq() > 0.01;
    if (hasInput) inputVector.normalize();

    // 2. Compute camera-relative forward and right vectors projected onto horizontal plane
    const camForward = new THREE.Vector3();
    camera.getWorldDirection(camForward);
    camForward.y = 0;
    camForward.normalize();

    const camRight = new THREE.Vector3();
    camRight.crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();

    // Movement direction vector
    const moveDir = new THREE.Vector3();
    if (hasInput) {
      moveDir.addScaledVector(camRight, inputVector.x);
      moveDir.addScaledVector(camForward, -inputVector.y);
      moveDir.normalize();
    }

    // 3. Speed calculation (Walk / Sprint)
    const isRunning = input.sprint;
    const targetSpeed = hasInput ? (isRunning ? 7.5 : 4.0) : 0;
    const accel = hasInput ? 18.0 : 22.0;

    // Horizontal velocity dampening & acceleration
    const currentSpeed = new THREE.Vector2(velocity.current.x, velocity.current.z).length();
    const newSpeed = THREE.MathUtils.lerp(currentSpeed, targetSpeed, dt * accel);

    if (hasInput) {
      velocity.current.x = moveDir.x * newSpeed;
      velocity.current.z = moveDir.z * newSpeed;

      // Smooth model rotation towards movement direction
      const targetAngle = Math.atan2(moveDir.x, moveDir.z);
      // Angular shortest distance lerp
      let diff = targetAngle - currentRotation.current;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      currentRotation.current += diff * Math.min(dt * 14.0, 1.0);
    } else {
      velocity.current.x = THREE.MathUtils.lerp(velocity.current.x, 0, dt * accel);
      velocity.current.z = THREE.MathUtils.lerp(velocity.current.z, 0, dt * accel);
    }

    // 4. Vertical Jump & Gravity
    const gravity = -24.0;
    const groundY = 0.0;

    if (isGrounded.current) {
      if (input.jump) {
        velocity.current.y = 8.5;
        isGrounded.current = false;
      } else {
        velocity.current.y = 0;
      }
    } else {
      velocity.current.y += gravity * dt;
    }

    // 5. Apply displacement
    const currentPos = playerRef.current.position;
    currentPos.x += velocity.current.x * dt;
    currentPos.z += velocity.current.z * dt;
    currentPos.y += velocity.current.y * dt;

    // Simple ground constraint
    if (currentPos.y <= groundY) {
      currentPos.y = groundY;
      velocity.current.y = 0;
      isGrounded.current = true;
    }

    // Central core and arena bounds
    const distFromOrigin = Math.sqrt(currentPos.x * currentPos.x + currentPos.z * currentPos.z);
    const activeKingdom = useProgressionStore.getState().currentKingdom;
    
    // Central core collision pushback (radius ~4.2m around origin) - only in Core Nexus
    if (activeKingdom === 'core-nexus' && distFromOrigin < 4.4) {
      const angle = Math.atan2(currentPos.z, currentPos.x);
      currentPos.x = Math.cos(angle) * 4.4;
      currentPos.z = Math.sin(angle) * 4.4;
    }

    // Arena boundary clamp (Radius of Nexus platform = 28m, Forest island = 56m)
    const maxRadius = activeKingdom === 'logical-forest' ? 56.0 : 26.5;
    if (distFromOrigin > maxRadius) {
      const angle = Math.atan2(currentPos.z, currentPos.x);
      currentPos.x = Math.cos(angle) * maxRadius;
      currentPos.z = Math.sin(angle) * maxRadius;
    }

    // 6. Movement State Machine
    let state: MovementState = 'IDLE';
    if (!isGrounded.current) {
      state = velocity.current.y > 0 ? 'JUMP' : 'FALL';
    } else if (hasInput) {
      state = isRunning ? 'RUN' : 'WALK';
    }

    // Update player rotation
    playerRef.current.rotation.y = currentRotation.current;

    // Update global store
    updatePosition([currentPos.x, currentPos.y, currentPos.z], currentRotation.current, state);

    // 7. Check Proximity to Interactables
    if (activeKingdom === 'core-nexus') {
      // Professor Byte NPC at (0, 0, -4.5)
      const distToByte = currentPos.distanceTo(new THREE.Vector3(0, 0, -4.5));

      // All 8 Dimensional Portals at radius=22m
      const ALL_PORTALS: Array<{ id: string; angle: number }> = [
        { id: 'logical-forest', angle: 0 },
        { id: 'java-kingdom', angle: Math.PI * 0.25 },
        { id: 'python-wilds', angle: Math.PI * 0.5 },
        { id: 'webcity', angle: Math.PI * 0.75 },
        { id: 'data-district', angle: Math.PI * 1.0 },
        { id: 'cloud-skywalker', angle: Math.PI * 1.25 },
        { id: 'cyber-fortress', angle: Math.PI * 1.5 },
        { id: 'ai-laboratory', angle: Math.PI * 1.75 }
      ];

      let nearestPortal: { id: string; name: string } | null = null;
      for (const p of ALL_PORTALS) {
        const px = Math.sin(p.angle) * 22;
        const pz = -Math.cos(p.angle) * 22;
        const dist = currentPos.distanceTo(new THREE.Vector3(px, 0, pz));
        if (dist < 4.8) {
          nearestPortal = { id: p.id, name: KINGDOMS[p.id]?.name || p.id };
          break;
        }
      }

      if (distToByte < 2.8) {
        setInteractable({
          id: 'npc-byte',
          type: 'npc',
          title: 'Professor Byte',
          actionPrompt: 'Talk to Professor Byte'
        });
      } else if (nearestPortal) {
        setInteractable({
          id: `portal-${nearestPortal.id}`,
          type: 'portal',
          title: nearestPortal.name,
          actionPrompt: `Enter ${nearestPortal.name}`,
          data: { kingdomId: nearestPortal.id }
        });
      } else {
        // Only clear if not on a terminal/puzzle
        if (usePlayerStore.getState().activeInteractable?.type !== 'terminal') {
          setInteractable(null);
        }
      }
    } else {
      // In Any Other Kingdom: Check proximity to return portal at (0, 0, 22)
      const distToNexusPortal = currentPos.distanceTo(new THREE.Vector3(0, 0, 22));
      if (distToNexusPortal < 4.5) {
        setInteractable({
          id: 'portal-nexus',
          type: 'portal',
          title: 'Core Nexus',
          actionPrompt: 'Return to Core Nexus',
          data: { kingdomId: 'core-nexus' }
        });
      }
    }
  });

  return (
    <>
      <group ref={playerRef} position={position}>
        <CharacterModel
          characterId={selectedCharacter}
          movementState={movementState}
          speed={new THREE.Vector2(velocity.current.x, velocity.current.z).length()}
        />
        {/* Soft fill light on character */}
        <pointLight position={[0, 1.8, 0.5]} intensity={0.6} distance={4} color="#e0f2fe" />
      </group>

      {/* Persistent Companion Drone */}
      <Byte7Drone
        playerPosition={position}
        playerRotationY={rotationY}
      />
    </>
  );
};
