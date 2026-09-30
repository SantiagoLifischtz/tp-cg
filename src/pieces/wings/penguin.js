import * as THREE from 'three';

export function buildPenguinWing(length, width, height, frequency) {


}

const middleHeightFactor = 0.6;

function getSamplingFunction(length, width, height, frequency) {

    height /= 2;
    width /= 2;

    const outerHeight = height/(1+middleHeightFactor)
    const middle = height - outerHeight;

    const squish = 0.2;

    const outShape = new THREE.Shape()
        .moveTo(-width, middle)
        .bezierCurveTo(-width + width*squish, height, -width*squish, height, 0, height)
        .bezierCurveTo(width*squish, height, width - width*squish, height, width, middle)
        .quadraticCurveTo(width + width*squish*middleHeightFactor, 0, width, middle)
        .bezierCurveTo(width - width*squish, -height, width*squish, -height, 0, -height)
        .bezierCurveTo(-width*squish, -height, width*squish - width, -height, -width, -middle)
        .quadraticCurveTo(-width - width*squish*middleHeightFactor, -width, middle)
}