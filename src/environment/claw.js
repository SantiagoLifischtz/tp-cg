import * as THREE from 'three';
import { clamp } from 'three/src/math/MathUtils.js';

const boxCount = 5;
const boxHeight = 2;
const maxSize = 2;
const minSize = 1.5;

const forearmSize = new THREE.Vector3(0.5, 3, 0.8);

export class Claw {

    object;
    boxes = [];
    elbow;
    wrist;

    finger1;
    finger2;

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

        const hand = this.buildHand(armMaterial);
        ball2.add(hand);

        this.elbow = ball1;
        this.wrist = ball2;

        this.setExtension(0.5);
    }

    buildHand(material) {
        const hand = new THREE.Group();

        const finger1 = new THREE.Group();
        const box1 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.3), material);
        const box2 = box1.clone();
        box1.rotateX(Math.PI/4)
        box1.position.set(0, -Math.SQRT1_2, -Math.SQRT1_2);
        box2.position.set(0, -Math.SQRT2, -1);

        finger1.add(box1).add(box2);
        hand.add(finger1);

        const finger2 = finger1.clone()
        finger2.rotateY(Math.PI);
        hand.add(finger2);

        this.finger1 = finger1;
        this.finger2 = finger2;


        return hand;
    }

    setExtension(t) {
        t = clamp(t, 0, 1);
        
        this.boxes.forEach(box => {
            box.position.setY(-t*boxHeight);
        })
    }

    setGrip(t) {
        t = clamp(t, 0, 1);

        const angle = (1-t)*Math.PI/4 + t*-Math.PI/8;

        this.finger1.setRotationFromEuler(new THREE.Euler(angle, 0, 0));
        this.finger2.setRotationFromEuler(new THREE.Euler(-angle, Math.PI, 0));
    }
}