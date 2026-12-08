import * as THREE from 'three';
import { clamp } from 'three/src/math/MathUtils.js';
import { Textures } from '../textures';

const boxCount = 13;
const boxHeight = 2;
const maxSize = 2;
const minSize = 1.5;

const forearmSize = new THREE.Vector3(0.5, 4, 0.8);

const rangeX = 23;
const rangeZ = 30;

const grabPointDistance = (Math.SQRT2 + 0.5) * Math.cos(Math.PI/8) + 0.85 * Math.sin(Math.PI/8);

export class Claw {

    boxes = [];
    grip = 2/3;

    constructor() {
        
        this.object = new THREE.Group();

        const plainMetal = new THREE.MeshPhongMaterial({
            color: 0x4f4f4f,
            specular: 0xffffff,
        })
        const complexMetal = new THREE.MeshStandardMaterial({
            color: 0x9f9f9f,
            map: Textures.scifiMetalComplex,
            normalMap: Textures.scifiMetalComplexNormals
        });

        const stretchedComplexMetal = complexMetal.clone();
        stretchedComplexMetal.map = stretchedComplexMetal.map.clone();
        stretchedComplexMetal.map.repeat.set(10,0.1);
        stretchedComplexMetal.normalMap = stretchedComplexMetal.normalMap.clone();
        stretchedComplexMetal.normalMap.repeat.set(10,0.1);

        const telescopingMaterial = new THREE.MeshPhongMaterial({
            color: 0x9f9f9f,
            map: Textures.square
        })
        const topBoxMaterial = complexMetal.clone();
        const jointMaterial = plainMetal.clone();
        const forearmMaterial = plainMetal.clone();
        const fingerMaterial = plainMetal.clone();
        

        const centerRailMat = plainMetal.clone();
        const middleRailMat = plainMetal.clone();
        const rails = this.buildRails(stretchedComplexMetal, centerRailMat, middleRailMat);
        this.object.add(rails.group);

        const arm = new THREE.Group();
        rails.centerRail.add(arm);

        this.arm = arm;
        this.centerRail = rails.centerRail;

        for (let i = 0; i < boxCount; i++) {
            
            const t = i/boxCount;
            const size = (1-t)*maxSize + t*minSize;

            const box = new THREE.Mesh(new THREE.BoxGeometry(size, boxHeight, size), i === 0 ? topBoxMaterial : telescopingMaterial);
            if (i === 0) box.geometry.scale((size+1e-4)/size, (boxHeight+1e-4)/boxHeight, (size+1e-4)/size);
            if (this.boxes.length > 0) {
                this.boxes.at(-1).add(box);
            }
            else {
                arm.add(box);
            }
            this.boxes.push(box);
        }
        this.boxes.shift();

        const ball1 = new THREE.Mesh(new THREE.SphereGeometry(minSize/2), jointMaterial);
        const ball2 = ball1.clone();
        ball1.position.setY(-boxHeight/2);
        this.boxes.at(-1).add(ball1);

        const forearm = new THREE.Mesh(new THREE.BoxGeometry(forearmSize.x, forearmSize.y, forearmSize.z), forearmMaterial);
        forearm.position.setY(-forearmSize.y/2);
        ball1.add(forearm);

        forearm.add(ball2);
        ball2.position.setY(-forearmSize.y/2);

        const hand = this.buildHand(fingerMaterial);
        ball2.add(hand);

        this.elbow = ball1;
        this.wrist = ball2;

        this.elbow.rotation.order = 'YXZ';

        this.setExtension(0);
    }

    buildRails(material, centerMaterial, middleMaterial) {

        const rails = new THREE.Group();

        const leftRail = new THREE.Group();
        const bottomBox = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 2*rangeZ), material);
        bottomBox.position.setY(-1);
        leftRail.add(bottomBox);

        const topBox = bottomBox.clone();
        topBox.position.setY(1);
        leftRail.add(topBox);

        const rightRail = leftRail.clone();

        const middleBox = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 2*rangeZ), middleMaterial);
        middleBox.position.setX(0.75);
        leftRail.add(middleBox);
        
        const middleBox2 = middleBox.clone();
        middleBox2.position.setX(-0.75);
        rightRail.add(middleBox2);

        const xOffset = (maxSize+3)/2;
        leftRail.position.setX(rangeX+xOffset);
        rightRail.position.setX(-rangeX-xOffset);

        rails.add(leftRail).add(rightRail);

        const centerRail = new THREE.Mesh(new THREE.BoxGeometry(2*(rangeX+xOffset), 1, 1), centerMaterial);
        rails.add(centerRail);

        return {group: rails, centerRail: centerRail};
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
        this.extension = t;
    }

    setExtensionHeight(y) {
        const grabPoint = this.wrist.localToWorld(new THREE.Vector3(0, -grabPointDistance, 0));
        const travelY = boxHeight*this.boxes.length*this.arm.matrixWorld.elements[5];
        if (Math.abs(travelY) < 1e-10) return;
        this.setExtension(this.extension + (grabPoint.y-y)/travelY);
    }

    getGrab() {
        const position = this.wrist.localToWorld(new THREE.Vector3(0, -grabPointDistance, 0));
        const direction = new THREE.Vector3(0, -1, 0).transformDirection(this.wrist.matrixWorld);
        return { position, direction, grip: this.grip };
    }

    setGrabPosition(position) {
        const rails = this.centerRail.parent;
        const current = rails.worldToLocal(this.getGrab().position);
        const target = rails.worldToLocal(position.clone());
        this.setPosition(this.arm.position.x + target.x-current.x, this.centerRail.position.z + target.z-current.z);
        this.setExtensionHeight(position.y);
    }

    setGrip(t) {
        t = clamp(t, 0, 1);

        const angle = (1-t)*Math.PI/4 + t*-Math.PI/8;

        this.finger1.rotation.set(angle, 0, 0);
        this.finger2.rotation.set(-angle, Math.PI, 0);

        this.grip = t;
    }

    setPosition(x,z) {
        x = clamp(x, -rangeX, rangeX);
        z = clamp(z, -rangeZ, rangeZ);

        this.arm.position.setX(x);
        this.centerRail.position.setZ(z);
    }

    setElbow(pitch, yaw) {
        pitch = clamp(pitch, -Math.PI/2, Math.PI/2);
        this.elbow.rotation.set(pitch, yaw, 0);
    }

    setWrist(pitch, roll) {
        pitch = clamp(pitch, -Math.PI/2, Math.PI/2);
        this.wrist.rotation.set(pitch, roll, 0);
    }

    getGrabRotation(direction) {

        direction = direction.clone().normalize();
        const verticalAngle = Math.PI/2+Math.atan2(direction.y, Math.sqrt(direction.x**2 + direction.z**2));
        const horizontalAngle = Math.atan2(-direction.x, -direction.z);
        return { elbowPitch: verticalAngle/2, elbowYaw: horizontalAngle, wristPitch: verticalAngle/2, wristRoll: 0 };
    }

    rotateToGrab(direction) {

        const rotation = this.getGrabRotation(direction);

        this.setElbow(rotation.elbowPitch, rotation.elbowYaw);
        this.setWrist(rotation.wristPitch, rotation.wristRoll);
    }

    getGrabTransform(position, direction) {

        const rails = this.centerRail.parent;
        rails.updateWorldMatrix(true, false);
        const worldToRails = rails.matrixWorld.clone().invert();
        const localPosition = position.clone().applyMatrix4(worldToRails);
        direction = direction.clone().transformDirection(worldToRails);
        const rotation = this.getGrabRotation(direction);

        const forearmOffset = new THREE.Vector3(0, -forearmSize.y, 0)
            .applyEuler(new THREE.Euler(rotation.elbowPitch, rotation.elbowYaw, 0, 'YXZ'));
        const elbowPos = localPosition
            .addScaledVector(direction, -grabPointDistance)
            .sub(forearmOffset);

        const rootY = this.centerRail.position.y + this.arm.position.y;
        const extension = (rootY - elbowPos.y - boxHeight/2)/(boxHeight*this.boxes.length);
        const armLocalPos = new THREE.Vector3(elbowPos.x, rootY, elbowPos.z);

        return { armLocalPos, angles: rotation, extension: extension }
    }

    instantGrab(position, direction, grip) {

        const transform = this.getGrabTransform(position, direction);

        this.setPosition(transform.armLocalPos.x, transform.armLocalPos.z);

        this.setExtension(transform.extension);

        this.setElbow(transform.angles.elbowPitch, transform.angles.elbowYaw);
        this.setWrist(transform.angles.wristPitch, transform.angles.wristRoll);

        if (grip !== undefined) this.setGrip(grip);
    }
}
