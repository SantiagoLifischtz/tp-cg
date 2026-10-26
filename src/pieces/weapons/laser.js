import * as THREE from 'three';
import { ParametricGeometry } from 'three/examples/jsm/Addons.js';

export function getLaser(radius, length, material) {

    const barrelLength = length-2*radius;

    const func = getSamplingFunction(radius, barrelLength/2, barrelLength/2);
    const geometry = new ParametricGeometry(func, 50, 50);

    return new THREE.Mesh(geometry, material);
}

function getSamplingFunction(radius, diamondLength, tubeLength) {

    const diamond = new THREE.Shape()
        .moveTo(0, radius)
        .lineTo(radius, 0)
        .lineTo(0, -radius)
        .lineTo(-radius, 0)
        .closePath();

    const length = radius+diamondLength+tubeLength;
    const coneEnd = radius/length;
    const diamondEnd = (radius+diamondLength)/length;

    return function(u,v,target) {
        const z = v*length;
        const shapePos = diamond.getPointAt(u);

        if (v <= diamondEnd) {
            const radiusFactor = v <= coneEnd ? v/coneEnd : 1;
            target.set(shapePos.x * radiusFactor, shapePos.y * radiusFactor, z);
        } else {
            const linearLerp = (v-diamondEnd)/(1-diamondEnd);
            const lerpFactor = 1-(1-linearLerp)**4;
            
            const theta = u*2*Math.PI;
            const circlePos = new THREE.Vector2(radius * Math.cos(theta), radius * Math.sin(theta))
            const pos = shapePos.lerp(circlePos, lerpFactor);
            target.set(pos.x, pos.y, z);
        }
    }
}