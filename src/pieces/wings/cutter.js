import * as THREE from 'three';
import { ParametricGeometry } from 'three/examples/jsm/Addons.js';
import { lerp } from 'three/src/math/MathUtils.js';
import { Piece } from '../piece.js';

export class CutterWing extends Piece {

    constructor(length, width, height, depth, material, coverMaterial = material) {
        const { body, cover, sample } = createWing(length, width, height, depth);
        const top = new THREE.Vector3();
        const weapon = new THREE.Vector3();
        const grabbing = new THREE.Vector3();
        sample(0.225, 0.25, top);
        sample(0.225, 0.65, weapon);
        sample(0.45, 0.15, grabbing);
        grabbing.add(new THREE.Vector3(0, 0, -width*0.2));
        const bottom = top.clone();
        bottom.y *= -1;

        super(
            { point: new THREE.Vector3(0, 0, width/2), direction: new THREE.Vector3(-1, 0, 0) },
            { point: grabbing, direction: new THREE.Vector3(0, 0, -1), grip: 1,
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

function createWing(length, width, height, depth) {

    const profileShape = new THREE.Shape()
        .moveTo(-width/2, height/2)
        .quadraticCurveTo(0, height/2, width/2, 0)
        .quadraticCurveTo(0, -height/2, -width/2, -height/2)
        .lineTo(-width/2, height/2)
        .closePath();

    const func = getSamplingFunction(length, width, profileShape, depth);

    const parametric = new ParametricGeometry(func, 50, 50);
    const cover = new THREE.ShapeGeometry(profileShape, 50).rotateY(-Math.PI/2);
    return { body: parametric, cover, sample: func };
}

function getSamplingFunction(length, width, profileShape, depth) {

    const curvature = depth/length;
    const middleLength = length-width/2
    const controlX = Math.min((middleLength+depth)/2, middleLength);
    const endX = lerp(length, middleLength, curvature);
    
    const p0 = new THREE.Vector3(0, 0, 0);
    const p1 = new THREE.Vector3(controlX, 0, 0);
    const p2 = new THREE.Vector3(endX, 0, -(depth - (width/2) * (curvature)));
    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);

    const binormal = new THREE.Vector3(0, 1, 0);

    return function(u,v,target) {
        
        const shapePos = profileShape.getPointAt(u);
        shapePos.y *= 1-v*v;
        
        const pos = curve.getPointAt(v);
        const tangent = curve.getTangentAt(v);
        const normal = new THREE.Vector3().copy(tangent).cross(binormal);

        const matrix = new THREE.Matrix4(
            normal.x, binormal.x, tangent.x, pos.x,
            normal.y, binormal.y, tangent.y, pos.y,
            normal.z, binormal.z, tangent.z, pos.z,
            0, 0, 0, 1
        );

        const finalPos = new THREE.Vector3(shapePos.x, shapePos.y, 0).applyMatrix4(matrix);
        target.set(finalPos.x, finalPos.y, finalPos.z);
    }
}
