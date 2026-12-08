import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { BufferGeometryUtils } from 'three/examples/jsm/Addons.js';
import { Piece } from '../piece.js';

const baseRotationSpeed = Math.PI/6;
const activeRotationSpeed = 4*Math.PI;
const shotDelay = 1/(activeRotationSpeed/(2*Math.PI) * 6);

const projectileGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1);
projectileGeometry.rotateX(-Math.PI/2);
const projectileMaterial = new THREE.MeshBasicMaterial({
    color: 0xffff00
});

const projectileSpeed = 100;
const maxFlightTime = 5;

export class Minigun extends Piece {

    timer = new Timer();

    active = false;
    angle = 0;
    shotTimer = shotDelay;

    projectiles = [];

    setActive(active) {
        this.active = active;
    }

    update() {
        this.timer.update();

        const speed = this.active ? activeRotationSpeed : baseRotationSpeed;
        const delta = this.timer.getDelta();

        this.angle = (this.angle + speed*delta) % (2*Math.PI);
        this.setBarrelRotation(this.angle);

        if (this.active) {
            this.shotTimer -= delta;
            if (this.shotTimer <= 0) {
                this.shoot();
                this.shotTimer = shotDelay;
            }
        }

        for (let i = this.projectiles.length-1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            projectile.translateZ(projectileSpeed*delta);
            projectile.flightTime += delta;

            if (projectile.flightTime >= maxFlightTime) {
                projectile.removeFromParent();
                this.projectiles.splice(i, 1);
            }
        }
    }

    shoot() {

        const projectile = new THREE.Mesh(projectileGeometry, projectileMaterial);
        this.barrelTip.add(projectile);
        this.scene.attach(projectile);

        const randomPitch = (Math.random() - 0.5) * Math.PI/64;
        const randomYaw = (Math.random() - 0.5) * Math.PI/64;

        projectile.rotateX(randomPitch);
        projectile.rotateY(randomYaw);

        this.projectiles.push(projectile);
        projectile.flightTime = 0;
    }

    barrels;

    constructor(length, radius, barrelLength, material, barrelMaterial) {
        super(
            { point: new THREE.Vector3(-radius*Math.SQRT1_2, -radius*Math.SQRT1_2, length/2), direction: new THREE.Vector3(-1, -1, 0) },
            { point: new THREE.Vector3(0, 0, length/2), direction: new THREE.Vector3(-1e-4, -1, 0), grip: 0.8 }
        );

        const width = radius/5;
        const innerRadius = Math.max(radius-width, 0);
        const coverGeometry = getTubeGeometry(length, innerRadius, radius);
        const cover = new THREE.Mesh(coverGeometry, material);
        this.object.add(cover);

        const barrelRadius = innerRadius/3;
        const barrelWidth = width/3;
        const barrelGeometry = getTubeGeometry(barrelLength+length, Math.max(barrelRadius-barrelWidth, 0), barrelRadius);

        const barrels = new THREE.Group();
        this.object.add(barrels);
        this.barrels = barrels;

        const baseBarrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
        const barrelCenterDistance = 2*barrelRadius;
        for (let i = 0; i < 6; i++) {

            const angle = i * Math.PI/3;
            const barrel = i > 0 ? baseBarrel.clone() : baseBarrel;
            barrel.position.set(barrelCenterDistance * Math.cos(angle), barrelCenterDistance * Math.sin(angle), 0);
            barrels.add(barrel);
        }

        this.barrelTip = new THREE.Group();
        this.barrelTip.position.set(0, barrelCenterDistance, barrelLength+length);
        this.object.add(this.barrelTip);

        const backGeometry = new THREE.SphereGeometry(radius, 32, 32, Math.PI/2, 2*Math.PI, Math.PI/2, Math.PI/2);
        backGeometry.rotateX(Math.PI/2);
        const { position, uv } = backGeometry.attributes;
        for (let i = 0; i < uv.count; i++) {
            uv.setY(i, 1/4 + position.getZ(i)/(8*length));
        }
        const backCover = new THREE.Mesh(backGeometry, material);
        backCover.position.setZ(1e-3);
        backCover.scale.setZ(0.5);

        this.object.add(backCover);

        const backCircle = new THREE.Mesh(new THREE.CircleGeometry(radius-1e-4), new THREE.MeshBasicMaterial({color: 0x000000}));
        this.object.add(backCircle);
    }

    setBarrelRotation(angle) {
        this.barrels.rotation.set(0,0,angle);
    }
}

function getTubeGeometry(length, innerRadius, outerRadius) {
    
    const shape = new THREE.Shape()
        .moveTo(innerRadius, 0)
        .lineTo(outerRadius, 0)
        .lineTo(outerRadius, length)
        .lineTo(innerRadius, length)
        .closePath();

    const tube = new THREE.LatheGeometry(shape.extractPoints(32).shape, 64);
    
    const cover1 = new THREE.RingGeometry(innerRadius, outerRadius);
    const cover2 = new THREE.RingGeometry(innerRadius, outerRadius);
    cover1.rotateX(Math.PI/2);
    cover1.translate(0, -1e-4, 0);
    cover2.rotateX(-Math.PI/2);
    cover2.translate(0, length+1e-4, 0);

    const geometry = BufferGeometryUtils.mergeGeometries([tube, cover1, cover2]);
    geometry.rotateX(Math.PI/2);
    return geometry;
}
