import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { BufferGeometryUtils, ParametricGeometry } from 'three/examples/jsm/Addons.js';
import { Piece } from '../piece.js';

const shrinkFactor = 0.75;

export class Laser extends Piece {

    timer = new Timer();

    setActive(active) {}

    update() {
        this.timer.update();
    }

    constructor(radius, length, borderWidth, material, lightMaterial) {
        const barrelLength = length-2*radius;
        const mountZ = radius + barrelLength/4;
        super(
            { point: new THREE.Vector3(0, -radius, mountZ), direction: new THREE.Vector3(0, -1, 0) },
            { point: new THREE.Vector3(0, 0, mountZ), direction: new THREE.Vector3(-1e-4, -1, 0), grip: 0.8 }
        );

        const func = getSamplingFunction(radius, barrelLength/2, barrelLength/2);
        const parametric = new ParametricGeometry(func, 50, 50);

        const circleRadius = radius*shrinkFactor;
        const ring = new THREE.RingGeometry(circleRadius-borderWidth, circleRadius, 64);
        ring.translate(0, 0, radius+barrelLength);
        const geometry = BufferGeometryUtils.mergeGeometries([parametric, ring]);

        this.object.add(new THREE.Mesh(geometry, material));

        const lightCylinder = new THREE.Mesh(new THREE.CylinderGeometry(circleRadius-borderWidth/2, circleRadius-borderWidth/2, barrelLength*0.1), lightMaterial);
        lightCylinder.position.setZ(radius+barrelLength-barrelLength*0.05-1e-3);
        lightCylinder.rotation.set(Math.PI/2, 0, 0);
        this.object.add(lightCylinder);
    }
}

function getSamplingFunction(radius, diamondLength, tubeLength) {

    const diamond = new THREE.Shape()
        .moveTo(radius, 0)
        .lineTo(0, radius)
        .lineTo(-radius, 0)
        .lineTo(0, -radius)
        .closePath();

    const length = radius+diamondLength+tubeLength;
    const coneEnd = radius/length;
    const diamondEnd = (radius+diamondLength)/length;

    return function(u,v,target) {
        const z = v*length;
        const shapePos = diamond.getPointAt(u);
        const circleRadius = radius * shrinkFactor;

        if (v <= diamondEnd) {
            const radiusFactor = v <= coneEnd ? Math.max(v/coneEnd, 1e-8) : 1;
            target.set(shapePos.x * radiusFactor, shapePos.y * radiusFactor, z);
        } else {
            const linearLerp = (v-diamondEnd)/(1-diamondEnd);
            const lerpFactor = 1-(1-linearLerp)**4;
            
            const theta = u*2*Math.PI;
            const circlePos = new THREE.Vector2(circleRadius * Math.cos(theta), circleRadius * Math.sin(theta))
            const pos = shapePos.lerp(circlePos, lerpFactor);
            target.set(pos.x, pos.y, z);
        }
    }
}
