export type KingdomId = 
  | 'core-nexus'
  | 'logical-forest'
  | 'java-kingdom'
  | 'python-wilds'
  | 'webcity'
  | 'data-district'
  | 'cloud-skywalker'
  | 'cyber-fortress'
  | 'ai-laboratory';

export interface IRegionDefinition {
  id: string;
  name: string;
  description: string;
  spawnPoint: [number, number, number];
  missionCount: number;
}

export interface IKingdomDefinition {
  id: KingdomId;
  name: string;
  subtitle: string;
  topic: string;
  mentorName: string;
  mentorTitle: string;
  prerequisites: KingdomId[];
  isAvailableInMvp: boolean;
  regions: IRegionDefinition[];
  portalCoordinates: [number, number, number];
  themeColors: {
    primary: string;
    ambient: string;
    fog: string;
  };
}
