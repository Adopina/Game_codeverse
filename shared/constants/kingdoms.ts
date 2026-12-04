import type { IKingdomDefinition } from '../types/kingdom.ts';

export const KINGDOMS: Record<string, IKingdomDefinition> = {
  'core-nexus': {
    id: 'core-nexus',
    name: 'Core Nexus',
    subtitle: 'The Gateway to the Digital Universe',
    topic: 'Central Navigation & Dimensional Hub',
    mentorName: 'Professor Byte',
    mentorTitle: 'Architect of the Core',
    prerequisites: [],
    isAvailableInMvp: true,
    regions: [
      {
        id: 'nexus-plaza',
        name: 'Grand Concourse',
        description: 'The monumental assembly plaza connecting all dimensional gates.',
        spawnPoint: [0, 0.5, 9],
        missionCount: 1
      }
    ],
    portalCoordinates: [0, 0, 0],
    themeColors: {
      primary: '#00f0ff',
      ambient: '#0b1329',
      fog: '#060a17'
    }
  },
  'logical-forest': {
    id: 'logical-forest',
    name: 'Logical Forest',
    subtitle: 'The Sanctuary of Computational Thought',
    topic: 'Numbers, Variables & Sequential Foundations',
    mentorName: 'Professor Byte & Lumi',
    mentorTitle: 'Forest Guardians',
    prerequisites: ['core-nexus'],
    isAvailableInMvp: true,
    regions: [
      {
        id: 'number-village',
        name: 'Number Village',
        description: 'A damaged settlement whose counting bridge and number lanterns have lost power.',
        spawnPoint: [0, 0.5, -12],
        missionCount: 5
      },
      {
        id: 'variable-valley',
        name: 'Variable Valley',
        description: 'The crystal reservoir where memory values and named containers are stored.',
        spawnPoint: [0, 0.5, 30],
        missionCount: 5
      }
    ],
    portalCoordinates: [0, 0, -18],
    themeColors: {
      primary: '#10b981',
      ambient: '#06261c',
      fog: '#03140f'
    }
  },
  'java-kingdom': {
    id: 'java-kingdom',
    name: 'Java Kingdom',
    subtitle: 'Realm of Structural Resilience',
    topic: 'Object-Oriented Programming & Strict Types',
    mentorName: 'Professor Bora',
    mentorTitle: 'Grand Architect',
    prerequisites: ['logical-forest'],
    isAvailableInMvp: false,
    regions: [],
    portalCoordinates: [13, 0, -13],
    themeColors: { primary: '#f97316', ambient: '#2b1406', fog: '#170902' }
  },
  'python-wilds': {
    id: 'python-wilds',
    name: 'Python Wilds',
    subtitle: 'The Dynamic Wilderness',
    topic: 'Dynamic Scripting, Data Structures & Automation',
    mentorName: 'Professor Py & Pip',
    mentorTitle: 'Wilderness Guides',
    prerequisites: ['logical-forest'],
    isAvailableInMvp: false,
    regions: [],
    portalCoordinates: [18, 0, 0],
    themeColors: { primary: '#3b82f6', ambient: '#0a1d37', fog: '#040d1a' }
  },
  'webcity': {
    id: 'webcity',
    name: 'WebCity',
    subtitle: 'The Hypertext Metropolis',
    topic: 'Frontend, APIs & Full-Stack Deployment',
    mentorName: 'Devon Wire',
    mentorTitle: 'Chief Network Engineer',
    prerequisites: ['logical-forest'],
    isAvailableInMvp: false,
    regions: [],
    portalCoordinates: [13, 0, 13],
    themeColors: { primary: '#ec4899', ambient: '#2c071d', fog: '#16020e' }
  },
  'data-district': {
    id: 'data-district',
    name: 'Data District',
    subtitle: 'The Forensic Archive',
    topic: 'SQL, Relational Modeling & Forensics',
    mentorName: 'DAX',
    mentorTitle: 'Forensic Query Specialist',
    prerequisites: ['logical-forest'],
    isAvailableInMvp: false,
    regions: [],
    portalCoordinates: [0, 0, 18],
    themeColors: { primary: '#8b5cf6', ambient: '#1e0f3b', fog: '#0f0620' }
  },
  'cloud-skywalker': {
    id: 'cloud-skywalker',
    name: 'Cloud Skywalker',
    subtitle: 'The Stratospheric Grid',
    topic: 'Cloud Infrastructure & Distributed Systems',
    mentorName: 'Cloudera',
    mentorTitle: 'Skyward Systems Guardian',
    prerequisites: ['data-district'],
    isAvailableInMvp: false,
    regions: [],
    portalCoordinates: [-13, 0, 13],
    themeColors: { primary: '#06b6d4', ambient: '#041f27', fog: '#010c10' }
  },
  'cyber-fortress': {
    id: 'cyber-fortress',
    name: 'Cyber Fortress',
    subtitle: 'The Bastion of Integrity',
    topic: 'Cybersecurity, Cryptography & Network Defense',
    mentorName: 'Alex Morgan',
    mentorTitle: 'Security Defense Lead',
    prerequisites: ['cloud-skywalker'],
    isAvailableInMvp: false,
    regions: [],
    portalCoordinates: [-18, 0, 0],
    themeColors: { primary: '#ef4444', ambient: '#2b0707', fog: '#140202' }
  },
  'ai-laboratory': {
    id: 'ai-laboratory',
    name: 'AI Laboratory',
    subtitle: 'The Neural Crucible',
    topic: 'Machine Learning, Neural Networks & Ethics',
    mentorName: 'AURA',
    mentorTitle: 'Autonomous Research Intelligence',
    prerequisites: ['python-wilds', 'data-district'],
    isAvailableInMvp: false,
    regions: [],
    portalCoordinates: [-13, 0, -13],
    themeColors: { primary: '#a855f7', ambient: '#260a3b', fog: '#12041e' }
  }
};
