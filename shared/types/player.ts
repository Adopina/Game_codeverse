export type CharacterId = 'leo' | 'clara';

export interface CharacterAppearance {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  hairColor: string;
  suitColor: string;
}

export interface PlayerProfile {
  id: string;
  username: string;
  selectedCharacter: CharacterId;
  globalXp: number;
  playerLevel: number;
  rankTitle: string;
  activeKingdomId: string;
  activeRegionId: string;
  unlockedKingdoms: string[];
  badges: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PlayerTransform {
  position: [number, number, number];
  rotationY: number;
  velocity: [number, number, number];
}
