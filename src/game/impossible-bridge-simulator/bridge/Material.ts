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
    stiffness: 7000,
    damping: 46,
    nodeMassContribution: 2,
    tensionFailureStrain: 0.055,
    compressionFailureStrain: 0.04,
    color: '#3d3d3d',
    canTakeCompression: true,
    lineWidth: 5,
  },
  beam: {
    name: 'Beam',
    type: 'beam',
    stiffness: 6000,
    damping: 42,
    nodeMassContribution: 1.5,
    tensionFailureStrain: 0.063,
    compressionFailureStrain: 0.044,
    color: '#8b7355',
    canTakeCompression: true,
    lineWidth: 3,
  },
};

export function getMaterial(type: MaterialType): MaterialDef {
  return MATERIALS[type];
}
