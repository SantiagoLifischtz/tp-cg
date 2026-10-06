import * as THREE from 'three';
import { clamp } from 'three/src/math/MathUtils.js';

const boxCount = 5;
const boxHeight = 2;
const maxSize = 2;
const minSize = 1.5;

const forearmSize = new THREE.Vector3(0.5, 4, 1);

export class Claw {

    object;
    boxes = [];

    constructor() {
        
        this.object = new THREE.Group();

        const armMaterial = new THREE.MeshStandardMaterial({
            color: 0xbfbfbf,
            metalness: 1,
        })

        const arm = new THREE.Group();
        this.object.add(arm);

        for (let i = 0; i < boxCount; i++) {
            
            const t = i/boxCount;
            const size = (1-t)*maxSize + t*minSize;

            const box = new THREE.Mesh(new THREE.BoxGeometry(size, boxHeight, size), armMaterial);
            if (this.boxes.length > 0) {
                this.boxes.at(-1).add(box);
            }
            else {
                arm.add(box);
            }
            this.boxes.push(box);
        }
        this.boxes.shift();

        const ball1 = new THREE.Mesh(new THREE.SphereGeometry(minSize/2), armMaterial);
        const ball2 = ball1.clone();
        ball1.position.setY(-boxHeight/2);
        this.boxes.at(-1).add(ball1);

        const forearm = new THREE.Mesh(new THREE.BoxGeometry(forearmSize.x, forearmSize.y, forearmSize.z), armMaterial);
        forearm.position.setY(-forearmSize.y/2);
        ball1.add(forearm);

        forearm.add(ball2);
        ball2.position.setY(-forearmSize.y/2);

        this.setExtension(0.5);
    }

    setExtension(t) {
        t = clamp(t, 0, 1);
        
        this.boxes.forEach(box => {
            box.position.setY(-t*boxHeight);
        })
    }
}