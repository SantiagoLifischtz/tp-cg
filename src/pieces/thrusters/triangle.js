import * as THREE from 'three';
import { BufferGeometryUtils, ParametricGeometry } from 'three/examples/jsm/Addons.js';

export function buildTriangleThruster(length, width, height, startScale) {
    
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