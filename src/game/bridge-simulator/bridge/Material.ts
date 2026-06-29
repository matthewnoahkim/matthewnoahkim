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
    stiffness: 7300,
    damping: 48,
    nodeMassContribution: 2,
    tensionFailureStrain: 0.057,
    compressionFailureStrain: 0.041,
    color: '#3d3d3d',
    canTakeCompression: true,
    lineWidth: 5,
  },
  beam: {
    name: 'Beam',
    type: 'beam',
    stiffness: 6300,
    damping: 44,
    nodeMassContribution: 1.5,
    tensionFailureStrain: 0.067,
    compressionFailureStrain: 0.045,
    color: '#8b7355',
    canTakeCompression: true,
    lineWidth: 3,
  },
};

export function getMaterial(type: MaterialType): MaterialDef {
  return MATERIALS[type];
}
