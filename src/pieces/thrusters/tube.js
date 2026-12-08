import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { Piece } from '../piece.js';

export class TubeThruster extends Piece {

    timer = new Timer();

    setActive(active) {}

    update() {
        this.timer.update();
    }

    constructor(length, backRadius, middleRadius, frontRadius, width, material, lightMaterial) {
        const tubeHeight = length/4 + middleRadius + width/2;
        super(
            { point: new THREE.Vector3(), direction: new THREE.Vector3(0, -1, 0) },
            {
                point: new THREE.Vector3(0, tubeHeight+(backRadius+middleRadius)/2+width/2, -length*0.75),
                direction: new THREE.Vector3(0, 0, 1),
                grip: 1,
                retreatMotion: new THREE.Vector3(0, 0, -1),
            }
        );

        const geometry = createGeometry(length, backRadius, middleRadius, frontRadius, width);
        const tube = new THREE.Mesh(geometry, material);
        const connector = new THREE.Mesh(new THREE.BoxGeometry(2*width, length/4, 0.75*length), material);
        connector.position.setY(length/8);
        tube.position.setY(tubeHeight);
        this.object.add(tube, connector);

        const lightCircle = new THREE.Mesh(new THREE.CircleGeometry(middleRadius), lightMaterial);
        tube.add(lightCircle);
    }
}

function createGeometry(length, backRadius, middleRadius, frontRadius, width) {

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
