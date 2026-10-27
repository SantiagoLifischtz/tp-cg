import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/Addons.js';
import { Piece } from '../piece.js';

export class Minigun extends Piece {

    constructor(length, radius, barrelLength, material, barrelMaterial) {
        super(
            { point: new THREE.Vector3(0, -radius, length/2), direction: new THREE.Vector3(0, -1, 0) },
            { point: new THREE.Vector3(0, radius, length/2), direction: new THREE.Vector3(0, -1, 0), grip: 0.5 }
        );

        const width = 0.5;
        const coverGeometry = getTubeGeometry(length, Math.min(radius-width, 0), radius);
        const cover = new THREE.Mesh(coverGeometry, material);
        this.object.add(cover);

        const barrelRadius = radius/3;
        const barrelWidth = 0.1;
        const barrelGeometry = getTubeGeometry(barrelLength+length, Math.min(barrelRadius-barrelWidth, 0), barrelRadius);

        const barrels = new THREE.Group();
        this.object.add(barrels);

        const baseBarrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
        const barrelCenterDistance = 2*barrelRadius;
        for (let i = 0; i < 6; i++) {

            const angle = i * Math.PI/3;
            const barrel = i > 0 ? baseBarrel.clone() : baseBarrel;
            barrel.position.set(barrelCenterDistance * Math.cos(angle), barrelCenterDistance * Math.sin(angle), 0);
            barrels.add(barrel);
        }
    }
}

function getTubeGeometry(length, innerRadius, outerRadius) {
    
    const shape = new THREE.Shape()
        .moveTo(innerRadius, 0)
        .lineTo(outerRadius, 0)
        .lineTo(outerRadius, length)
        .lineTo(innerRadius, length)
        .closePath();

    const tube = new THREE.LatheGeometry(shape.extractPoints(30).shape, 20);
    
    const cover1 = new THREE.RingGeometry(innerRadius, outerRadius);
    const cover2 = new THREE.RingGeometry(innerRadius, outerRadius);
    cover2.rotateX(Math.PI);
    cover2.translate(0, length, 0);

    const geometry = BufferGeometryUtils.mergeGeometries([tube, cover1, cover2]);
    geometry.rotateX(Math.PI/2);
    return geometry;
}
