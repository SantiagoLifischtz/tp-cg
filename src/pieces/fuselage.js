import * as THREE from 'three';
import { BufferGeometryUtils, ParametricGeometry } from 'three/examples/jsm/Addons.js';

export function fuselageGeometry(backLength, middleSize) {

    middleSize.x /= 2;
    middleSize.y /= 2;
    
    const backShape = new THREE.Shape()
        .moveTo(middleSize.x, middleSize.y)
        .absarc(0, middleSize.y, middleSize.x, 0, Math.PI, false)
        .lineTo(-middleSize.x, -middleSize.y)
        .absarc(0, -middleSize.y, middleSize.x, Math.PI, 0, false)
        .closePath();

    const backFinalShape = new THREE.Shape()
        .moveTo(middleSize.x, middleSize.y)
        .absarc(0, middleSize.y, middleSize.x, 0, Math.PI, false)
        .lineTo(-middleSize.x, -middleSize.y)
        .absarc(0, -middleSize.y, middleSize.x, Math.PI, 0, false)
        .closePath();
    
    const func1 = getBackSamplingFunction(backShape, backFinalShape, backLength);
    const func2 = getMiddleSamplingFunction(middleSize);
    
    const back = new ParametricGeometry(func1, 64, 64);
    const middle = new ParametricGeometry(func2, 64, 64);

    middle.translate(0, 0, backLength);

    const backCover = new THREE.ShapeGeometry(backShape);
    backCover.rotateY(Math.PI);
    const middleCover = new THREE.ShapeGeometry(backFinalShape);
    middleCover.translate(0, 0, backLength);
    const frontCover = new THREE.CircleGeometry(middleSize.x);
    frontCover.rotateY(Math.PI);
    frontCover.translate(0, 0, backLength + middleSize.z)

    const frontTop = new THREE.SphereGeometry(middleSize.x, 64, 64, 0, Math.PI, 0, Math.PI/2);
    frontTop.translate(0, 0, backLength + middleSize.z);

    const frontMiddle = new THREE.CylinderGeometry(middleSize.x, middleSize.x, middleSize.y, 64, 16, true, -Math.PI/2, Math.PI);
    frontMiddle.translate(0, -middleSize.y/2, backLength + middleSize.z);

    const frontBottom = new THREE.SphereGeometry(middleSize.x, 64, 64, 0, Math.PI, Math.PI/2, Math.PI/2);
    frontBottom.translate(0, -middleSize.y, backLength + middleSize.z);

    const merged = BufferGeometryUtils.mergeGeometries([backCover, back, middleCover, middle, frontTop, frontMiddle, frontBottom, frontCover]);
    merged.translate(0, 0, -(backLength+middleSize.z+middleSize.x)/2);
    return merged;
}

function getBackSamplingFunction(backShape, backFinalShape, backLength) {

    return function(u,v,target) {
        const shapePos = backShape.getPointAt(u).lerp(backFinalShape.getPointAt(u), v);
        target.set(shapePos.x, shapePos.y, v*backLength);
    }
}

function getMiddleSamplingFunction(middleSize) {

    const middleShape = new THREE.Shape()
        .moveTo(middleSize.x, 0)
        .lineTo(-middleSize.x, 0)
        .lineTo(-middleSize.x, -middleSize.y)
        .absarc(0, -middleSize.y, middleSize.x, Math.PI, 0, false)
        .lineTo(middleSize.x, 0)
        .closePath();

    return function(u,v,target) {
        const shapePos = middleShape.getPointAt(u);
        target.set(shapePos.x, shapePos.y, v*middleSize.z)
    }
}

export function getFuselage(material) {

    const geometry = fuselageGeometry(6, new THREE.Vector3(4, 2, 4));
    return new THREE.Mesh(geometry, material);
}