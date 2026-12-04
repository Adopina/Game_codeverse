import { create } from 'zustand';

interface InputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  jump: boolean;
  sprint: boolean;
  interact: boolean;

  // Virtual Joystick input (-1 to 1)
  joystickX: number;
  joystickY: number;

  // Mouse / Touch Look delta
  cameraDeltaX: number;
  cameraDeltaY: number;

  // Setters
  setKey: (key: string, pressed: boolean) => void;
  setJoystick: (x: number, y: number) => void;
  addCameraDelta: (dx: number, dy: number) => void;
  resetCameraDelta: () => void;
  resetAll: () => void;
}

export const useInputStore = create<InputState>((set) => ({
  forward: false,
  backward: false,
  left: false,
  right: false,
  jump: false,
  sprint: false,
  interact: false,

  joystickX: 0,
  joystickY: 0,

  cameraDeltaX: 0,
  cameraDeltaY: 0,

  setKey: (code, pressed) => {
    switch (code) {
      case 'KeyW':
      case 'ArrowUp':
        set({ forward: pressed });
        break;
      case 'KeyS':
      case 'ArrowDown':
        set({ backward: pressed });
        break;
      case 'KeyA':
      case 'ArrowLeft':
        set({ left: pressed });
        break;
      case 'KeyD':
      case 'ArrowRight':
        set({ right: pressed });
        break;
      case 'Space':
        set({ jump: pressed });
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        set({ sprint: pressed });
        break;
      case 'KeyE':
        set({ interact: pressed });
        break;
    }
  },

  setJoystick: (x, y) => set({ joystickX: x, joystickY: y }),

  addCameraDelta: (dx, dy) =>
    set((state) => ({
      cameraDeltaX: state.cameraDeltaX + dx,
      cameraDeltaY: state.cameraDeltaY + dy
    })),

  resetCameraDelta: () => set({ cameraDeltaX: 0, cameraDeltaY: 0 }),

  resetAll: () =>
    set({
      forward: false,
      backward: false,
      left: false,
      right: false,
      jump: false,
      sprint: false,
      interact: false,
      joystickX: 0,
      joystickY: 0,
      cameraDeltaX: 0,
      cameraDeltaY: 0
    })
}));
