import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { Piece } from '../piece.js';

export class GravitationalThruster extends Piece {

    timer = new Timer();

    setActive(active) {}

    update() {
        this.timer.update();
    }

    constructor(smallRadius, smallHeight, bigRadius, bigHeight, width, material) {
        super(
            { point: new THREE.Vector3(), direction: new THREE.Vector3(0, 1, 0) },
            {
                point: new THREE.Vector3(0, -smallHeight-bigHeight*0.5, -(smallRadius+bigRadius)/2),
                direction: new THREE.Vector3(0, 0, 1),
                grip: 0.95,
                retreatMotion: new THREE.Vector3(0, 0, -1),
            }
        );
        const geometry = createGeometry(smallRadius, smallHeight, bigRadius, bigHeight, width);
        this.object.add(new THREE.Mesh(geometry, material));

        const circle = new THREE.Mesh(new THREE.CircleGeometry(smallRadius), material);
        circle.rotateX(-Math.PI/2);
        circle.position.setY(1e-3);
        this.object.add(circle);

        const blackCircle = new THREE.Mesh(new THREE.CircleGeometry(smallRadius-width+1e-3, 64), new THREE.MeshBasicMaterial({color: 0x000000}));
        blackCircle.rotateX(Math.PI/2);
        this.object.add(blackCircle);
    }
}

function createGeometry(smallRadius, smallHeight, bigRadius, bigHeight, width) {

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

    return new THREE.LatheGeometry(shape.extractPoints(64).shape.reverse(), 32);
}
