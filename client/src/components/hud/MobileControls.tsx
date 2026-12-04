import React, { useRef, useState, useEffect } from 'react';
import { useInputStore } from '@/stores/useInputStore';
import { ArrowUp, Zap, Radio } from 'lucide-react';

export const MobileControls: React.FC = () => {
  const setJoystick = useInputStore((s) => s.setJoystick);
  const setKey = useInputStore((s) => s.setKey);
  const addCameraDelta = useInputStore((s) => s.addCameraDelta);

  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const joystickBaseRef = useRef<HTMLDivElement>(null);
  const joystickKnobRef = useRef<HTMLDivElement>(null);
  const touchIdRef = useRef<number | null>(null);

  // Look touch tracking
  const lookTouchIdRef = useRef<number | null>(null);
  const lastLookPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    // Detect touch device or mobile screen
    const checkTouch = () => {
      setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 1024);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  if (!isTouchDevice) return null;

  // Virtual Joystick Handlers
  const handleJoystickStart = (e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    touchIdRef.current = touch.identifier;
    updateJoystick(touch.clientX, touch.clientY);
  };

  const handleJoystickMove = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        updateJoystick(touch.clientX, touch.clientY);
        break;
      }
    }
  };

  const handleJoystickEnd = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchIdRef.current) {
        touchIdRef.current = null;
        setJoystick(0, 0);
        if (joystickKnobRef.current) {
          joystickKnobRef.current.style.transform = `translate(0px, 0px)`;
        }
        break;
      }
    }
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    if (!joystickBaseRef.current || !joystickKnobRef.current) return;
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const maxRadius = rect.width / 2;
    const distance = Math.min(Math.sqrt(dx * dx + dy * dy), maxRadius);
    const angle = Math.atan2(dy, dx);

    const clampedX = Math.cos(angle) * distance;
    const clampedY = Math.sin(angle) * distance;

    joystickKnobRef.current.style.transform = `translate(${clampedX}px, ${clampedY}px)`;

    // Normalize to -1 .. 1
    const normX = clampedX / maxRadius;
    const normY = clampedY / maxRadius;
    setJoystick(normX, normY);
  };

  // Right-screen touch camera look handlers
  const handleLookStart = (e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    lookTouchIdRef.current = touch.identifier;
    lastLookPos.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLookMove = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === lookTouchIdRef.current) {
        const dx = touch.clientX - lastLookPos.current.x;
        const dy = touch.clientY - lastLookPos.current.y;
        lastLookPos.current = { x: touch.clientX, y: touch.clientY };
        addCameraDelta(dx, dy);
        break;
      }
    }
  };

  const handleLookEnd = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchIdRef.current) {
        lookTouchIdRef.current = null;
        break;
      }
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden select-none">
      {/* Right-half screen camera look surface */}
      <div
        className="absolute top-1/4 right-0 w-1/2 h-1/2 pointer-events-auto"
        onTouchStart={handleLookStart}
        onTouchMove={handleLookMove}
        onTouchEnd={handleLookEnd}
        onTouchCancel={handleLookEnd}
      />

      {/* Bottom-Left Analog Joystick */}
      <div
        ref={joystickBaseRef}
        onTouchStart={handleJoystickStart}
        onTouchMove={handleJoystickMove}
        onTouchEnd={handleJoystickEnd}
        onTouchCancel={handleJoystickEnd}
        className="pointer-events-auto absolute bottom-8 left-8 w-32 h-32 rounded-full glass-panel border-2 border-cyan-500/40 glow-cyan flex items-center justify-center touch-none"
      >
        <div
          ref={joystickKnobRef}
          className="w-14 h-14 rounded-full bg-gradient-to-tr from-cyan-600 to-cyan-400 border border-white/40 shadow-lg pointer-events-none"
        />
      </div>

      {/* Bottom-Right Action Buttons */}
      <div className="pointer-events-auto absolute bottom-8 right-8 flex flex-col items-end gap-3">
        {/* Interact Button */}
        <button
          onTouchStart={() => setKey('KeyE', true)}
          onTouchEnd={() => setKey('KeyE', false)}
          className="w-14 h-14 rounded-full glass-panel border-2 border-amber-400 text-amber-300 font-bold flex items-center justify-center shadow-lg active:scale-90 active:bg-amber-500 active:text-slate-950 transition-transform"
        >
          <Radio className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-3">
          {/* Sprint Button */}
          <button
            onTouchStart={() => setKey('ShiftLeft', true)}
            onTouchEnd={() => setKey('ShiftLeft', false)}
            className="w-14 h-14 rounded-full glass-panel border-2 border-cyan-400 text-cyan-300 font-bold flex items-center justify-center shadow-lg active:scale-90 active:bg-cyan-500 active:text-slate-950 transition-transform"
          >
            <Zap className="w-6 h-6" />
          </button>

          {/* Jump Button */}
          <button
            onTouchStart={() => setKey('Space', true)}
            onTouchEnd={() => setKey('Space', false)}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-white font-extrabold flex items-center justify-center shadow-xl active:scale-90 transition-transform border border-emerald-300/60"
          >
            <ArrowUp className="w-8 h-8" />
          </button>
        </div>
      </div>
    </div>
  );
};
