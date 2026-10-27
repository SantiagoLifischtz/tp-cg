import * as THREE from 'three';
import { BufferGeometryUtils, ParametricGeometry } from 'three/examples/jsm/Addons.js';
import { Piece } from './piece.js';

export class Fuselage extends Piece {

    constructor(backLength, middleSize, material) {
        const radius = middleSize.x/2;
        const halfHeight = middleSize.y/2;
        const backZ = -(backLength+middleSize.z+radius)/2;
        const wingZ = backZ + backLength;
        const sideX = radius/2;
        const sideY = halfHeight + Math.sqrt(radius*radius-sideX*sideX);
        const weaponZ = backZ + backLength*0.75;

        super(
            null,
            null,
            new Map([
                ['wingLeft', { point: new THREE.Vector3(-radius, 0, wingZ), direction: new THREE.Vector3(1, 0, 0) }],
                ['wingRight', { point: new THREE.Vector3(radius, 0, wingZ), direction: new THREE.Vector3(-1, 0, 0) }],
                ['triangleBottom', { point: new THREE.Vector3(0, -(halfHeight+radius)*0.65, backZ-1e-4), direction: new THREE.Vector3(0, 0, 1) }],
                ['triangleMiddle', { point: new THREE.Vector3(0, (halfHeight+radius)*0.1, backZ-1e-4), direction: new THREE.Vector3(0, 0, 1) }],
                ['triangleTop', { point: new THREE.Vector3(0, (halfHeight+radius)*0.75, backZ-1e-4), direction: new THREE.Vector3(0, 0, 1) }],
                ['gravitationalLeft', { point: new THREE.Vector3(-sideX, -sideY, wingZ), direction: new THREE.Vector3(0, 1, 0) }],
                ['gravitationalRight', { point: new THREE.Vector3(sideX, -sideY, wingZ), direction: new THREE.Vector3(0, 1, 0) }],
                ['weaponLeft', { point: new THREE.Vector3(-sideX, sideY, weaponZ), direction: new THREE.Vector3(0, -1, 0) }],
                ['weaponRight', { point: new THREE.Vector3(sideX, sideY, weaponZ), direction: new THREE.Vector3(0, -1, 0) }],
            ])
        );
        this.object.add(new THREE.Mesh(createGeometry(backLength, middleSize), material));
    }
}

function createGeometry(backLength, middleSize) {

    middleSize = middleSize.clone();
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
