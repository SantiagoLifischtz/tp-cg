import * as THREE from 'three';
import { Fuselage } from './fuselage.js';
import { CutterWing } from './wings/cutter.js';
import { VoxelWing } from './wings/voxel.js';
import { PenguinWing } from './wings/penguin.js';
import { PlaneWing } from './wings/plane.js';
import { TriangleThruster } from './thrusters/triangle.js';
import { TubeThruster } from './thrusters/tube.js';
import { GravitationalThruster } from './thrusters/gravitational.js';
import { Minigun } from './weapons/minigun.js';
import { Laser } from './weapons/laser.js';

export const fuselageDimensions = { backLength: 6, width: 4, height: 0, length: 4 };

export const wingParameters = {
    cutter: { name: 'curvature', min: 0, max: 1, step: 0.01, default: 0 },
    voxel: { name: 'maxHeightVariation', min: 0, max: 1, step: 0.01, default: 0 },
    penguin: { name: 'holeFrequency', min: 0, max: 10, step: 0.1, default: 0 },
    plane: { name: 'bulgePos', min: 0, max: 1, step: 0.01, default: 0 },
};

export const defaultPieceParameters = Object.fromEntries(
    Object.values(wingParameters).map(parameter => [parameter.name, parameter.default])
);

export const pieceDefinitions = {
    fuselage: {
        name: 'Fuselage',
        create: materials => {
            const { backLength, width, height, length } = fuselageDimensions;
            return new Fuselage(backLength, new THREE.Vector3(width, height, length), materials);
        },
    },
    cutter: {
        name: 'Cutter wing',
        create: (materials, params) => new CutterWing(6, 3, 0.6, 6*THREE.MathUtils.clamp(params.curvature, 0, 1), materials.base, materials.cover),
    },
    voxel: {
        name: 'Voxel wing',
        create: (materials, params) => new VoxelWing(new THREE.Vector3(1, 1, 1), params.maxHeightVariation, 0.1, 0.1, materials.base),
    },
    penguin: {
        name: 'Penguin wing',
        create: (materials, params) => new PenguinWing(6, 3, 1, params.holeFrequency, materials.base, materials.cover),
    },
    plane: {
        name: 'Plane wing',
        create: (materials, params) => new PlaneWing(8, 3, 0.2, 0.8, params.bulgePos, materials.base, materials.cover),
    },
    triangle: {
        name: 'Triangle thruster',
        create: materials => new TriangleThruster(2, 1.6, 1.6, 0.3, materials.base, 0.75),
    },
    tube: {
        name: 'Tube thruster',
        create: materials => new TubeThruster(1.5, 0.65, 0.5, 0.35, 0.25, materials.base, materials.light),
    },
    gravitational: {
        name: 'Gravitational thruster',
        create: materials => new GravitationalThruster(1, 0.5, 2, 0.5, 0.1, materials.base),
    },
    minigun: {
        name: 'Minigun',
        create: materials => new Minigun(2, 0.5, 2, materials.base, materials.barrel),
    },
    lasers: {
        name: 'Laser',
        create: materials => new Laser(0.75, 5, 0.3, materials.base, materials.light),
    },
};

export function createPiece(type, materials, params = defaultPieceParameters) {
    return pieceDefinitions[type].create(materials, params);
}
