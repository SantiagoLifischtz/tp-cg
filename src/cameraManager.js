import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';

export const cameraViews = {
    '1 · Hangar orbit': 0,
    '2 · Ship orbit': 1,
    '3 · Claw': 2,
    '4 · Pilot': 3,
    '5 · Ship back': 4,
    '6 · First person': 5,
};

export class CameraManager {

    active = 0;
    keys = new Set();
    ship = null;
    crane = null;
    target = new THREE.Vector3();
    offset = new THREE.Vector3();

    constructor(domElement, { walkingBounds = null } = {}) {
        this.domElement = domElement;
        this.walkingBounds = walkingBounds;
        this.cameras = Object.keys(cameraViews).map(name => {
            const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 20000);
            camera.name = name;
            return camera;
        });

        this.cameras[0].position.set(0, 16, 28);
        this.cameras[1].position.set(12, 10, 14);
        this.cameras[2].position.set(9, 15, 10);
        this.cameras[3].position.set(0, 1.2, 1.4);
        this.cameras[3].lookAt(0, 0.7, 5);
        this.cameras[3].near = 0.05;
        this.cameras[3].updateProjectionMatrix();
        this.cameras[4].position.set(0, 6, -18);
        this.cameras[4].lookAt(0, 1, 2);
        this.cameras[5].position.set(14, 1.7, 22);
        this.cameras[5].lookAt(0, 1.7, 0);

        this.orbits = this.cameras.slice(0, 3).map(camera => {
            const controls = new OrbitControls(camera, domElement);
            controls.minDistance = 2;
            controls.maxDistance = 90;
            return controls;
        });
        this.orbits[0].maxDistance = Infinity;
        this.orbits[1].enablePan = false;
        this.orbits[2].target.set(0, 7, 0);
        this.orbits[2].enablePan = false;
        this.orbits.forEach(controls => controls.update());

        this.firstPerson = new PointerLockControls(this.cameras[5], domElement);
        this.onKeyDown = event => {
            if (event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
            if (event.ctrlKey || event.metaKey || event.altKey) return;

            const index = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'].indexOf(event.code);
            if (event.code === 'KeyC' || index !== -1) {
                event.preventDefault();
                if (!event.repeat) this.setCamera(index === -1 ? (this.active+1)%6 : index);
            } else if (this.active === 5 && this.firstPerson.isLocked && ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(event.code)) {
                event.preventDefault();
                this.keys.add(event.code);
            }
        };
        this.onKeyUp = event => this.keys.delete(event.code);
        this.clearKeys = () => this.keys.clear();
        this.onClick = () => {
            if (this.active === 5 && !this.firstPerson.isLocked) this.firstPerson.lock();
        };
        this.onLock = () => {
            if (this.active !== 5) this.firstPerson.unlock();
        };
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('blur', this.clearKeys);
        domElement.addEventListener('click', this.onClick);
        this.firstPerson.addEventListener('unlock', this.clearKeys);
        this.firstPerson.addEventListener('lock', this.onLock);
        this.setCamera(0);
    }

    get camera() {
        return this.cameras[this.active];
    }

    setCamera(index) {
        this.active = Number(index);
        this.keys.clear();
        this.orbits.forEach((controls, i) => controls.enabled = i === this.active);
        if (this.active !== 5 && this.firstPerson.isLocked) this.firstPerson.unlock();
        this.update(0);
    }

    setTargets({ ship = null, crane = null } = {}) {
        if (ship && !this.ship) {
            ship.getWorldPosition(this.orbits[0].target);
            this.orbits[0].update();
        }
        this.ship = ship;
        this.crane = crane;
        this.update(0);
    }

    resize(width, height) {
        for (const camera of this.cameras) {
            camera.aspect = width/height;
            camera.updateProjectionMatrix();
        }
    }

    update(delta) {
        if (this.ship) {
            const orbit = this.orbits[1];
            this.ship.getWorldPosition(this.target);
            this.offset.subVectors(this.target, orbit.target);
            orbit.object.position.add(this.offset);
            orbit.target.copy(this.target);

            this.updateShipCamera(this.cameras[3], new THREE.Vector3(0, 1.2, 1.4), new THREE.Vector3(0, 0.7, 5));
            this.updateShipCamera(this.cameras[4], new THREE.Vector3(0, 6, -18), new THREE.Vector3(0, 1, 2));
        }
        if (this.crane) {
            const orbit = this.orbits[2];
            this.target.set(0, -3, 0);
            this.crane.localToWorld(this.target);
            this.offset.subVectors(this.target, orbit.target);
            orbit.object.position.add(this.offset);
            orbit.target.copy(this.target);
        }

        if (this.active < 3) this.orbits[this.active].update();
        if (this.active === 5 && this.firstPerson.isLocked) {
            const forward = Number(this.keys.has('KeyW'))-Number(this.keys.has('KeyS'));
            const right = Number(this.keys.has('KeyD'))-Number(this.keys.has('KeyA'));
            const distance = 8*Math.min(delta, 0.1)/Math.max(1, Math.hypot(forward, right));
            this.camera.updateMatrix();
            this.firstPerson.moveForward(forward*distance);
            this.firstPerson.moveRight(right*distance);
            if (this.walkingBounds) {
                this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, this.walkingBounds.min.x, this.walkingBounds.max.x);
                this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, this.walkingBounds.min.y, this.walkingBounds.max.y);
            }
        }
    }

    updateShipCamera(camera, position, target) {
        camera.position.copy(this.ship.localToWorld(position));
        camera.up.set(0, 1, 0).transformDirection(this.ship.matrixWorld);
        camera.lookAt(this.ship.localToWorld(target));
    }

    dispose() {
        if (this.firstPerson.isLocked) this.firstPerson.unlock();
        this.orbits.forEach(controls => controls.dispose());
        this.firstPerson.removeEventListener('unlock', this.clearKeys);
        this.firstPerson.removeEventListener('lock', this.onLock);
        this.firstPerson.dispose();
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('blur', this.clearKeys);
        this.domElement.removeEventListener('click', this.onClick);
        this.keys.clear();
    }
}
