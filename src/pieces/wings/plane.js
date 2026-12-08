import * as THREE from 'three';
import { ParametricGeometry } from 'three/examples/jsm/Addons.js';
import { Piece } from '../piece.js';
import { clamp } from 'three/src/math/MathUtils.js';

export class PlaneWing extends Piece {

    constructor(length, width, bottom, top, bulgePos, material, coverMaterial = material) {
        bulgePos = clamp(bulgePos, 0, 1);
        const { body, cover } = createWing(length, width, bottom, top, bulgePos);
        const bulgeZ = width*bulgePos/4;
        const topPoint = getSectionPoint(length, 0.65, -bottom, 0);
        const weapon = getSectionPoint(length, 0.55, top, bulgeZ);
        const bottomPoint = getSectionPoint(length, 0.25, -bottom, 0);

        const grabbing = getSectionPoint(length, 0.25, 0, -width/2 + width*0.25);

        super(
            { point: new THREE.Vector3(0, 0, width/2), direction: new THREE.Vector3(-1, 0, 0) },
            { point: grabbing, direction: new THREE.Vector3(0, 0, 1), grip: 1,
                retreatMotion: new THREE.Vector3(0, 0, -2) },
            new Map([
                ['thrusterTop', { point: topPoint, direction: new THREE.Vector3(0, 1, 0),
                    waypoints: [new THREE.Vector3(0, -0.6, -3), new THREE.Vector3(0, -0.6, 0)] }],
                ['thrusterBottom', { point: bottomPoint, direction: new THREE.Vector3(0, 1, 0),
                    waypoints: [new THREE.Vector3(0, -0.6, -3), new THREE.Vector3(0, -0.6, 0)] }],
                ['weapon', { point: weapon, direction: new THREE.Vector3(0, -1, 0) }],
            ])
        );
        this.object.add(new THREE.Mesh(body, material));
        this.object.add(new THREE.Mesh(cover, coverMaterial));
    }
}

function createWing(length, width, bottom, top, bulgePos) {

    width /= 2;

    const shape = getProfileShape(width, bottom, top, bulgePos);
    const func = getSamplingFunction(length, shape);
    const parametric = new ParametricGeometry(func, 100, 100);
    const cover = getCoverGeometry(shape);
    return { body: parametric, cover, sample: func };
}

function getProfileShape(width, bottom, top, bulgePos) {

    const bulgePoint = new THREE.Vector2(0, top).lerp(new THREE.Vector2(width/2, top), bulgePos);
    const bulgeLeft = bulgePoint.clone().add(new THREE.Vector2(-width/2, 0));
    const bulgeRight = bulgePoint.clone().add(new THREE.Vector2(width/2, 0));

    return new THREE.Shape()
        .moveTo(width, 0)
        .quadraticCurveTo(width, -bottom, 0, -bottom)
        .quadraticCurveTo(-width, -bottom, -width, 0)
        .bezierCurveTo(-width, bottom, bulgeLeft.x, bulgeLeft.y, bulgePoint.x, bulgePoint.y)
        .bezierCurveTo(bulgeRight.x, bulgeRight.y, width, bottom, width, 0);
}

function getSamplingFunction(length, shape) {
    return function(u,v,target) {

        const shapePos = shape.getPointAt(u);
        getSectionPoint(length, v, shapePos.y, shapePos.x, target);
    }
}

function getCoverGeometry(shape) {
    return new THREE.ShapeGeometry(shape, 100).rotateY(-Math.PI/2);
}

function getSectionPoint(length, v, y, z, target = new THREE.Vector3()) {
    return target.set(v*length, y*(1-v), z-v*length/4);
}
