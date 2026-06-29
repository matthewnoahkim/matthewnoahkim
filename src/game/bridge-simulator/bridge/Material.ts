export type MaterialType = 'road' | 'beam';

export interface MaterialDef {
  name: string;
  type: MaterialType;
  stiffness: number;
  damping: number;
  nodeMassContribution: number;
  tensionFailureStrain: number;
  compressionFailureStrain: number;
  color: string;
  canTakeCompression: boolean;
  lineWidth: number;
}

export const MATERIALS: Record<MaterialType, MaterialDef> = {
  road: {
    name: 'Road',
    type: 'road',
    stiffness: 8000,
    damping: 50,
    nodeMassContribution: 2,
    tensionFailureStrain: 0.068,
    compressionFailureStrain: 0.05,
    color: '#3d3d3d',
    canTakeCompression: true,
    lineWidth: 5,
  },
  beam: {
    name: 'Beam',
    type: 'beam',
    stiffness: 7000,
    damping: 46,
    nodeMassContribution: 1.5,
    tensionFailureStrain: 0.078,
    compressionFailureStrain: 0.054,
    color: '#8b7355',
    canTakeCompression: true,
    lineWidth: 3,
  },
};

export function getMaterial(type: MaterialType): MaterialDef {
  return MATERIALS[type];
}
