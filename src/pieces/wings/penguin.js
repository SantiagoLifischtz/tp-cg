import * as THREE from 'three';
import { ParametricGeometry } from 'three/examples/jsm/Addons.js';
import { clamp } from 'three/src/math/MathUtils.js';
import { Piece } from '../piece.js';

export class PenguinWing extends Piece {

    constructor(length, width, height, frequency, material, coverMaterial = material) {
        const { body, cover, sample } = createWing(length, width, height, frequency);
        const top = new THREE.Vector3();
        const weapon = new THREE.Vector3();
        sample(0.125, 0.25, top);
        sample(0.125, 0.65, weapon);
        const bottom = top.clone();
        bottom.y *= -1;

        const grabA = new THREE.Vector3();
        const grabB = new THREE.Vector3();
        sample(0.25, 0.5, grabA);
        sample(0.5, 0.5, grabB);
        const grabbing = grabA.lerp(grabB, 0.5);

        super(
            { point: new THREE.Vector3(0, 0, width/2), direction: new THREE.Vector3(-1, 0, 0) },
            { point: grabbing, direction: new THREE.Vector3(0, 0, -1), grip: 0.9,
                retreatMotion: new THREE.Vector3(0, 0, -2) },
            new Map([
                ['thrusterTop', { point: top, direction: new THREE.Vector3(0, -1, 0) }],
                ['thrusterBottom', { point: bottom, direction: new THREE.Vector3(0, 1, 0),
                    waypoints: [new THREE.Vector3(0, -0.6, -3), new THREE.Vector3(0, -0.6, 0)] }],
                ['weapon', { point: weapon, direction: new THREE.Vector3(0, -1, 0) }],
            ])
        );
        this.object.add(new THREE.Mesh(body, material));
        this.object.add(new THREE.Mesh(cover, coverMaterial));
    }
}

function createWing(length, width, height, frequency) {

    height /= 2;
    width /= 2;
    const squish = 0.2;
    const bulgeIn = 0.25;
    const middleHeightFactor = 2.5;

    const func = getSamplingFunction(length, width, height, frequency, squish, bulgeIn, middleHeightFactor);
    const parametric = new ParametricGeometry(func, 100, 100);
    const cover = getCoverGeometry(width, height, squish, middleHeightFactor);

    return { body: parametric, cover, sample: func };
}


function getSamplingFunction(length, width, height, frequency, squish, bulgeIn, middleHeightFactor) {

    const outerHeight = height/(1+middleHeightFactor)
    const middle = height - outerHeight;

    const topCurve = new THREE.Shape()
        .moveTo(-width, middle)
        .bezierCurveTo(-width + width*squish, height, -width*squish, height, 0, height)
        .bezierCurveTo(width*squish, height, width - width*squish, height, width, middle)

    const bottomCurve = new THREE.Shape()
        .moveTo(width, -middle)
        .bezierCurveTo(width - width*squish, -height, width*squish, -height, 0, -height)
        .bezierCurveTo(-width*squish, -height, width*squish - width, -height, -width, -middle)

    const rightCurve = new THREE.Shape()
        .moveTo(width, middle)
        .quadraticCurveTo(width + width*squish*middleHeightFactor, 0, width, -middle)

    const leftCurve = new THREE.Shape()
        .moveTo(-width, -middle)
        .quadraticCurveTo(-width - width*squish*middleHeightFactor, 0, -width, middle)
    
    const rightInward = new THREE.Shape()
        .moveTo(width, middle)
        .bezierCurveTo(width, middle/2, width*bulgeIn, middle/2, width*bulgeIn, 0)
        .bezierCurveTo(width*bulgeIn, -middle/2, width, -middle/2, width, -middle)
    
    const leftInward = new THREE.Shape()
        .moveTo(-width, -middle)
        .bezierCurveTo(-width, -middle/2, -width*bulgeIn, -middle/2, -width*bulgeIn, 0)
        .bezierCurveTo(-width*bulgeIn, middle/2, -width, middle/2, -width, middle)

    const curve = (t, inward) => {
        t = clamp(t, 0, 1);
        inward = clamp(inward, 0, 1);

        if (t <= 0.25) {
            // 0 - 0.25
            const t0 = 4*t;
            return topCurve.getPointAt(t0);
        }
        if (t <= 0.5) {
            // 0.25 - 0.5
            const t1 = 4*t-1;
            return rightCurve.getPointAt(t1).lerp(rightInward.getPointAt(t1), inward);
        }
        if (t <= 0.75) {
            // 0.5 - 0.75
            const t2 = 4*t-2;
            return bottomCurve.getPointAt(t2);
        }
        // 0.75 - 1
        const t3 = 4*t-3;
        return leftCurve.getPointAt(t3).lerp(leftInward.getPointAt(t3), inward);
    }

    return function (u,v,target) {

        const lengthFactor = Math.pow(Math.max(1-v, 1e-10), 1/3);

        const sine = Math.sin(frequency*v*Math.PI);
        const inwardFactor = Math.pow(sine, 4);
        const shapePos = curve(u, inwardFactor);

        const x = length*v;
        const y = shapePos.y * lengthFactor;
        const z = shapePos.x * lengthFactor;

        target.set(x,y,z);
    }
}

function getCoverGeometry(width, height, squish, middleHeightFactor) {

    const outerHeight = height/(1+middleHeightFactor)
    const middle = height - outerHeight;

    const shape = new THREE.Shape()
        .moveTo(-width, middle)
        .bezierCurveTo(-width + width*squish, height, -width*squish, height, 0, height)
        .bezierCurveTo(width*squish, height, width - width*squish, height, width, middle)
        .quadraticCurveTo(width + width*squish*middleHeightFactor, 0, width, -middle)
        .bezierCurveTo(width - width*squish, -height, width*squish, -height, 0, -height)
        .bezierCurveTo(-width*squish, -height, width*squish - width, -height, -width, -middle)
        .quadraticCurveTo(-width - width*squish*middleHeightFactor, 0, -width, middle)

    return new THREE.ShapeGeometry(shape).rotateY(-Math.PI/2);
}
