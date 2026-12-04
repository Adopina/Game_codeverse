import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface ArrivalCameraProps {
  onComplete: () => void;
}

export const ArrivalCamera: React.FC<ArrivalCameraProps> = ({ onComplete }) => {
  const { camera } = useThree();
  const timeRef = useRef(0);
  const completedRef = useRef(false);

  // Bezier waypoint curves
  const p0 = useRef(new THREE.Vector3(0, 26, 34)); // High establishing shot
  const p1 = useRef(new THREE.Vector3(0, 14, 22)); // Mid sweep past Sun-Crystal
  const p2 = useRef(new THREE.Vector3(0, 4.2, 14.8)); // Descended into Concourse

  const target0 = useRef(new THREE.Vector3(0, 10, 0)); // Looking at floating crystal
  const target1 = useRef(new THREE.Vector3(0, 4.5, 3)); // Tilting down to plaza
  const target2 = useRef(new THREE.Vector3(0, 1.8, 8)); // Looking at Professor Byte & Player

  const currentLookAt = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (completedRef.current) return;

    timeRef.current += delta / 3.8; // 3.8 seconds duration
    const progress = Math.min(timeRef.current, 1);

    // Smooth cubic ease-in-out
    const ease =
      progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    // Quadratic Bezier interpolation for camera position
    const oneMinusT = 1 - ease;
    const posX =
      oneMinusT * oneMinusT * p0.current.x +
      2 * oneMinusT * ease * p1.current.x +
      ease * ease * p2.current.x;
    const posY =
      oneMinusT * oneMinusT * p0.current.y +
      2 * oneMinusT * ease * p1.current.y +
      ease * ease * p2.current.y;
    const posZ =
      oneMinusT * oneMinusT * p0.current.z +
      2 * oneMinusT * ease * p1.current.z +
      ease * ease * p2.current.z;

    camera.position.set(posX, posY, posZ);

    // Interpolate LookAt
    currentLookAt.current.lerpVectors(
      target0.current,
      progress > 0.5 ? target2.current : target1.current,
      ease
    );
    camera.lookAt(currentLookAt.current);

    if (progress >= 1 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  });

  return null;
};
export default ArrivalCamera;
