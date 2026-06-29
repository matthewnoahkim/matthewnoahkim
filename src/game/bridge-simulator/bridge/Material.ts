export type MaterialType = 'road' | 'beam' | 'cable';

export interface MaterialDef {
  name: string;
  type: MaterialType;
  /** Spring stiffness k in Hooke's Law F = -k·x */
  stiffness: number;
  /** Member damping coefficient resisting relative velocity */
  damping: number;
  /** Mass added to each connected node (kg in game units) */
  nodeMassContribution: number;
  /** Max tensile strain before failure (fraction of rest length) */
  tensionFailureStrain: number;
  /** Max compressive strain before failure */
  compressionFailureStrain: number;
  /** Cost per pixel of member length */
  costPerPixel: number;
  /** Render color when unstressed */
  color: string;
  /** Cables cannot resist compression meaningfully */
  canTakeCompression: boolean;
  /** Line width multiplier for rendering */
  lineWidth: number;
}

export const MATERIALS: Record<MaterialType, MaterialDef> = {
  road: {
    name: 'Road',
    type: 'road',
    stiffness: 15000,
    damping: 60,
    nodeMassContribution: 2,
    tensionFailureStrain: 0.1,
    compressionFailureStrain: 0.07,
    costPerPixel: 0.08,
    color: '#3d3d3d',
    canTakeCompression: true,
    lineWidth: 5,
  },
  beam: {
    name: 'Beam',
    type: 'beam',
    stiffness: 12000,
    damping: 50,
    nodeMassContribution: 1.5,
    tensionFailureStrain: 0.12,
    compressionFailureStrain: 0.08,
    costPerPixel: 0.04,
    color: '#8b7355',
    canTakeCompression: true,
    lineWidth: 3,
  },
  cable: {
    name: 'Cable',
    type: 'cable',
    stiffness: 12000,
    damping: 30,
    nodeMassContribution: 0.5,
    tensionFailureStrain: 0.15,
    compressionFailureStrain: 0.01,
    costPerPixel: 0.03,
    color: '#c0c0c0',
    canTakeCompression: false,
    lineWidth: 2,
  },
};

export function getMaterial(type: MaterialType): MaterialDef {
  return MATERIALS[type];
}
