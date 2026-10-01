import * as THREE from 'three'
import { BufferGeometryUtils } from 'three/examples/jsm/Addons.js';
import { seededRandom } from 'three/src/math/MathUtils.js';

let randomSeed = Math.random()*0xFFFFFFFF;

export function buildVoxelWing(cubeScale, yVariation, xSeparation = 0, zSeparation = 0) {
    
    seededRandom(randomSeed);

    const bitmaps = [
        0b0000011,
        0b0001111,
        0b0111111,
        0b1111111,
        0b1110000,
        0b1000000
    ];

    const cubes = [];

    for (let i = 0; i < bitmaps.length; i++) {
        let bitmap = bitmaps[i];

        let x = cubeScale.x/2;
        let z = (cubeScale.z + zSeparation) * -i;

        while(bitmap > 0) {

            if ((bitmap & 1) != 0) {
                let y = (seededRandom()-0.5) * yVariation;
                const cube = new THREE.BoxGeometry(cubeScale.x, cubeScale.y, cubeScale.z)
                cube.translate(x, y, z);
                cubes.push(cube);
            }

            bitmap /= 2;
            x += cubeScale.x + xSeparation;
        }
    }

    return BufferGeometryUtils.mergeGeometries(cubes);
}

export function setVoxelSeed(seed) {
    randomSeed = seed;
}