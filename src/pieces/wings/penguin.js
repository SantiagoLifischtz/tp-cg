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
    const bulgeIn = 0.25;

    const outerShape = new THREE.Shape()
        .moveTo(-width, middle)
        .bezierCurveTo(-width + width*squish, height, -width*squish, height, 0, height)
        .bezierCurveTo(width*squish, height, width - width*squish, height, width, middle)

        .quadraticCurveTo(width + width*squish*middleHeightFactor, 0, width, middle)

        .bezierCurveTo(width - width*squish, -height, width*squish, -height, 0, -height)
        .bezierCurveTo(-width*squish, -height, width*squish - width, -height, -width, -middle)

        .quadraticCurveTo(-width - width*squish*middleHeightFactor, -width, middle)

    const innerShape = new THREE.Shape()
        .moveTo(-width, middle)
        .bezierCurveTo(-width + width*squish, height, -width*squish, height, 0, height)
        .bezierCurveTo(width*squish, height, width - width*squish, height, width, middle)

        .bezierCurveTo(width, middle/2, width*bulgeIn, middle/2, width*bulgeIn, 0)
        .bezierCurveTo(width*bulgeIn, -middle/2, width, -middle/2, width, -middle)

        .bezierCurveTo(width - width*squish, -height, width*squish, -height, 0, -height)
        .bezierCurveTo(-width*squish, -height, width*squish - width, -height, -width, -middle)

        .bezierCurveTo(-width, -middle/2, -width*bulgeIn, -middle/2, -width*bulgeIn, 0)
        .bezierCurveTo(-width*bulgeIn, middle/2, -width, middle/2, -width, middle)
}