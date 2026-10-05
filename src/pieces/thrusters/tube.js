import * as THREE from 'three';

export function buildTubeThruster(length, backRadius, middleRadius, frontRadius, width) {

    const shape = new THREE.Shape()
        .moveTo(frontRadius, length)
        .quadraticCurveTo(middleRadius, length, middleRadius, 0)
        .quadraticCurveTo(middleRadius, -length, backRadius, -length)
        .lineTo(backRadius+width, -length)
        .quadraticCurveTo(middleRadius+width, -length, middleRadius+width, 0)
        .quadraticCurveTo(middleRadius+width, length, frontRadius+width, length)
        .lineTo(frontRadius, length)

    const geometry = new THREE.LatheGeometry(shape.extractPoints(30).shape, 50);
    geometry.rotateX(Math.PI/2);
    return geometry;
}