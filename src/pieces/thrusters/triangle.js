import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { BufferGeometryUtils, ParametricGeometry } from 'three/examples/jsm/Addons.js';
import { Piece } from '../piece.js';

export class TriangleThruster extends Piece {

    timer = new Timer();

    setActive(active) {}

    update() {
        this.timer.update();
    }

    constructor(length, width, height, startScale, material, clawGrip = 0.8) {
        super(
            { point: new THREE.Vector3(), direction: new THREE.Vector3(0, 0, 1) },
            {
                point: new THREE.Vector3(0, 0, -length/2),
                direction: new THREE.Vector3(0, 0, 1),
                grip: clawGrip,
                retreatMotion: new THREE.Vector3(0, 0, -1),
            }
        );
        this.object.add(new THREE.Mesh(createGeometry(length, width, height, startScale), material));
    }
}

function createGeometry(length, width, height, startScale) {
    
    width /= 2;
    height /= 2;
    
    const triangle = new THREE.Shape()
        .moveTo(-width, height)
        .lineTo(width, height)
        .lineTo(0, -height)
        .lineTo(-width, height)

    const func = getSamplingFunction(length, triangle, startScale);
    
    const borders = new ParametricGeometry(func, 90, 50);

    const cover = new THREE.ShapeGeometry(triangle);
    cover.scale(startScale, startScale, startScale);

    return BufferGeometryUtils.mergeGeometries([borders, cover]);
}

function getSamplingFunction(length, shape, startScale) {
    return function (u,v,target) {

        const pos = shape.getPointAt(u).multiplyScalar((1-v)*startScale + v);
        target.set(pos.x, pos.y, -v*length);
    }
}
