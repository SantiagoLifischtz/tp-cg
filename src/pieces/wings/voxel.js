import * as THREE from 'three'
import { BufferGeometryUtils } from 'three/examples/jsm/Addons.js';
import { seededRandom } from 'three/src/math/MathUtils.js';
import { Piece } from '../piece.js';

let randomSeed = Math.random()*0xFFFFFFFF;

export class VoxelWing extends Piece {

    constructor(cubeScale, yVariation, xSeparation = 0, zSeparation = 0, material) {
        const { geometry, centers } = createWing(cubeScale, yVariation, xSeparation, zSeparation);
        const root = centers.get('0,0').clone();
        root.x -= cubeScale.x/2;
        const top = centers.get('2,2').clone();
        top.y += cubeScale.y/2;
        const bottom = centers.get('2,2').clone();
        bottom.y -= cubeScale.y/2;
        const weapon = centers.get('5,3').clone();
        weapon.y += cubeScale.y/2;
        const grabbing = centers.get('3,1').clone();

        super(
            { point: root, direction: new THREE.Vector3(-1, 0, 0) },
            { point: grabbing, direction: new THREE.Vector3(0, 0, -1), grip: 0.8,
                retreatMotion: new THREE.Vector3(0, 0, -2) },
            new Map([
                ['thrusterTop', { point: top, direction: new THREE.Vector3(0, -1, 0) }],
                ['thrusterBottom', { point: bottom, direction: new THREE.Vector3(0, 1, 0),
                    waypoints: [new THREE.Vector3(0, -3, -3), new THREE.Vector3(0, -3, 0)] }],
                ['weapon', { point: weapon, direction: new THREE.Vector3(0, -1, 0) }],
            ])
        );
        this.object.add(new THREE.Mesh(geometry, material));
    }

    static setSeed(seed) {
        randomSeed = seed;
    }
}

function createWing(cubeScale, yVariation, xSeparation, zSeparation) {
    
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
    const centers = new Map();

    for (let i = 0; i < bitmaps.length; i++) {
        let bitmap = bitmaps[i];

        let x = cubeScale.x/2;
        let z = (cubeScale.z + zSeparation) * -i;
        let column = 0;

        while(bitmap > 0) {

            if ((bitmap & 1) != 0) {
                let y = (seededRandom()-0.5) * yVariation;
                const cube = new THREE.BoxGeometry(cubeScale.x, cubeScale.y, cubeScale.z)
                cube.translate(x, y, z);
                cubes.push(cube);
                centers.set(`${column},${i}`, new THREE.Vector3(x, y, z));
            }

            bitmap >>>= 1;
            x += cubeScale.x + xSeparation;
            column++;
        }
    }

    return { geometry: BufferGeometryUtils.mergeGeometries(cubes), centers };
}
