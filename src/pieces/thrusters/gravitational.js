import * as THREE from 'three';

export function buildGravThruster(smallRadius, smallHeight, bigRadius, bigHeight, width) {

    bigRadius = Math.max(bigRadius, smallRadius + width);
    bigHeight = Math.max(bigHeight, width);

    const middle = (smallRadius - width + bigRadius) / 2
    const height = smallHeight + bigHeight;

    const shape = new THREE.Shape()
        .moveTo(smallRadius, 0)
        .quadraticCurveTo(smallRadius, -smallHeight, middle, -smallHeight)
        .quadraticCurveTo(bigRadius, -smallHeight, bigRadius, -height)
        .quadraticCurveTo(bigRadius, -height-width/2, bigRadius-width/2, -height-width/2)
        .quadraticCurveTo(bigRadius-width, -height-width/2, bigRadius-width, -height)
        .quadraticCurveTo(bigRadius-width, -smallHeight-width, middle, -smallHeight-width)
        .quadraticCurveTo(smallRadius-width, -smallHeight-width, smallRadius-width, 0)
        .lineTo(smallRadius, 0)
        .closePath();

    return new THREE.LatheGeometry(shape.extractPoints(30).shape, 50);
}