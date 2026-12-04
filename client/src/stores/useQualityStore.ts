import { create } from 'zustand';

export type QualityPreset = 'low' | 'medium' | 'high';

export interface QualitySettings {
  preset: QualityPreset;
  shadowResolution: number;
  maxParticles: number;
  dpr: number; // Device pixel ratio cap
  enableShadows: boolean;
  enableFog: boolean;
  viewDistance: number;
}

const PRESET_CONFIGS: Record<QualityPreset, Omit<QualitySettings, 'preset'>> = {
  low: {
    shadowResolution: 512,
    maxParticles: 8,
    dpr: 1.0,
    enableShadows: false,
    enableFog: true,
    viewDistance: 120
  },
  medium: {
    shadowResolution: 1024,
    maxParticles: 20,
    dpr: 1.25,
    enableShadows: true,
    enableFog: true,
    viewDistance: 180
  },
  high: {
    shadowResolution: 2048,
    maxParticles: 40,
    dpr: 1.5,
    enableShadows: true,
    enableFog: true,
    viewDistance: 260
  }
};

interface QualityState extends QualitySettings {
  setPreset: (preset: QualityPreset) => void;
  autoDetectQuality: () => void;
}

const getSavedPreset = (): QualityPreset => {
  if (typeof window === 'undefined') return 'medium';
  try {
    const saved = localStorage.getItem('codeverse_quality_preset') as QualityPreset;
    if (saved && PRESET_CONFIGS[saved]) return saved;
  } catch {
    // fallback
  }
  return 'medium';
};

const initialPreset = getSavedPreset();

export const useQualityStore = create<QualityState>((set) => ({
  preset: initialPreset,
  ...PRESET_CONFIGS[initialPreset],

  setPreset: (preset) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('codeverse_quality_preset', preset);
      } catch {
        // safe fallback
      }
    }
    set({
      preset,
      ...PRESET_CONFIGS[preset]
    });
  },

  autoDetectQuality: () => {
    if (typeof window === 'undefined') return;
    try {
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const cores = navigator.hardwareConcurrency || 4;
      const mem = (navigator as any).deviceMemory || 4;

      let detected: QualityPreset = 'medium';
      if (isMobile || cores <= 2 || mem <= 2) {
        detected = 'low';
      } else if (cores >= 8 && mem >= 8) {
        detected = 'high';
      }

      set({
        preset: detected,
        ...PRESET_CONFIGS[detected]
      });
    } catch {
      // safe fallback
    }
  }
}));
