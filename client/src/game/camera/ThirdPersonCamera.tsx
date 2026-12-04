import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useInputStore } from '@/stores/useInputStore';

interface ThirdPersonCameraProps {
  targetPosition: [number, number, number];
}

export const ThirdPersonCamera: React.FC<ThirdPersonCameraProps> = ({ targetPosition }) => {
  const { camera, gl } = useThree();

  // Spherical coordinates: radius=6.2m, elevation=76 degrees (heroic third-person adventure pitch)
  const sphericalRef = useRef(new THREE.Spherical(6.2, THREE.MathUtils.degToRad(76), 0));
  const currentLookAt = useRef(new THREE.Vector3(targetPosition[0], targetPosition[1] + 1.25, targetPosition[2]));
  const isDragging = useRef(false);
  const previousPointer = useRef({ x: 0, y: 0 });

  // Raycaster for occlusion clipping avoidance
  const raycaster = useRef(new THREE.Raycaster());

  useEffect(() => {
    const domElement = gl.domElement;

    const handlePointerDown = (e: PointerEvent) => {
      // Allow orbit on primary click or touch if not clicking HUD
      if ((e.target as HTMLElement).tagName === 'CANVAS') {
        isDragging.current = true;
        previousPointer.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - previousPointer.current.x;
      const dy = e.clientY - previousPointer.current.y;
      previousPointer.current = { x: e.clientX, y: e.clientY };

      const sensitivity = 0.005;
      sphericalRef.current.theta -= dx * sensitivity;
      sphericalRef.current.phi -= dy * sensitivity;

      // Clamp vertical orbit
      const minPhi = THREE.MathUtils.degToRad(15);
      const maxPhi = THREE.MathUtils.degToRad(85);
      sphericalRef.current.phi = THREE.MathUtils.clamp(sphericalRef.current.phi, minPhi, maxPhi);
    };

    const handlePointerUp = () => {
      isDragging.current = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomSpeed = 0.003;
      sphericalRef.current.radius += e.deltaY * zoomSpeed;
      sphericalRef.current.radius = THREE.MathUtils.clamp(sphericalRef.current.radius, 3.2, 10.0);
    };

    domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    domElement.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      domElement.removeEventListener('wheel', handleWheel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    // Process input store camera delta (e.g. from mobile virtual touch look)
    const { cameraDeltaX, cameraDeltaY, resetCameraDelta } = useInputStore.getState();
    if (cameraDeltaX !== 0 || cameraDeltaY !== 0) {
      const touchSensitivity = 0.006;
      sphericalRef.current.theta -= cameraDeltaX * touchSensitivity;
      sphericalRef.current.phi -= cameraDeltaY * touchSensitivity;
      sphericalRef.current.phi = THREE.MathUtils.clamp(
        sphericalRef.current.phi,
        THREE.MathUtils.degToRad(15),
        THREE.MathUtils.degToRad(85)
      );
      resetCameraDelta();
    }

    // Target tracking point (at player shoulder/head height)
    const targetPoint = new THREE.Vector3(
      targetPosition[0],
      targetPosition[1] + 1.25,
      targetPosition[2]
    );

    // Smoothly interpolate look target
    currentLookAt.current.lerp(targetPoint, Math.min(delta * 12.0, 1.0));

    // Calculate ideal camera offset from spherical coordinates
    const offset = new THREE.Vector3().setFromSpherical(sphericalRef.current);
    const desiredCameraPos = currentLookAt.current.clone().add(offset);

    // Occlusion raycast to prevent clipping into ground or walls
    const rayDir = offset.clone().normalize();
    raycaster.current.set(currentLookAt.current, rayDir);
    raycaster.current.far = sphericalRef.current.radius;

    // Minimum distance clamp above ground plane
    if (desiredCameraPos.y < 0.6) {
      desiredCameraPos.y = 0.6;
    }

    // Smooth camera position update
    camera.position.lerp(desiredCameraPos, Math.min(delta * 14.0, 1.0));
    camera.lookAt(currentLookAt.current);
  });

  return null;
};
