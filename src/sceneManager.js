import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { CutterWing } from './pieces/wings/cutter.js';
import { clamp } from 'three/src/math/MathUtils.js';
import { VoxelWing } from './pieces/wings/voxel.js';
import { PenguinWing } from './pieces/wings/penguin.js';
import { TriangleThruster } from './pieces/thrusters/triangle.js';
import { TubeThruster } from './pieces/thrusters/tube.js';
import { GravitationalThruster } from './pieces/thrusters/gravitational.js'
import { Laser } from './pieces/weapons/laser.js'
import { buildHangar } from './environment/hangar';
import { Fuselage } from './pieces/fuselage.js';
import { Claw } from './environment/claw';
import { Minigun } from './pieces/weapons/minigun.js'

export class SceneManager {

	timer = new Timer();

	constructor(scene, params) {
		const light = new THREE.DirectionalLight(0xffffff, 3);
		this.scene = scene;

		light.position.set(1, -1, 1);
		scene.add(light);

		const light2 = light.clone()
		light2.position.set(-1, 1, -1);
		scene.add(light2);

		const hemiLight = new THREE.HemisphereLight(0xffffff, 0x0f0f0f);
		scene.add(hemiLight);

		this.addFuselage();

		this.addWings(params);
		this.addTriangleThrusters();
		this.addTubeThrusters();
		this.addGravitationalThrusters();
		scene.add(buildHangar());

		this.claw = new Claw();
		this.claw.object.position.setY(25);
		scene.add(this.claw.object);

		this.addMinigun();
		this.addLasers();

		this.fuselage.addAttachHelpers();

		// const t = this.gravitationalThrusters[0];
		// this.claw.instantGrab(t.object.localToWorld(t.grabbing.point), t.grabbing.direction.clone().transformDirection(t.object.matrix), t.grabbing.grip);
	}

	addFuselage() {
		const material = new THREE.MeshPhongMaterial({
			color: 0x4f4f4f,
			specular: 0xffffff,
		})

		const glass = new THREE.MeshPhongMaterial({
			color: 0x000000,
			specular: 0x7f7f7f,
			transparent: true,
			opacity: 0.5,
			side: THREE.DoubleSide,
		})

		this.fuselage = new Fuselage(6, new THREE.Vector3(4, 1, 4), material, glass);
		this.fuselage.object.position.setY(5);
		this.scene.add(this.fuselage.object);
	}

	addTriangleThrusters() {
		
		const material = new THREE.MeshPhongMaterial({
			color: 0x3f3f3f,
			specular: 0xffffff,
			side: THREE.DoubleSide
		})

		this.triangleThrusters = [-2, 0, 2].map((x, index) => {
			const scale = 2*0.8**index;
			const thruster = new TriangleThruster(scale, 0.8*scale, 0.8*scale, 0.3, material);
			thruster.object.rotation.set(Math.PI/2, 0, 0);
			thruster.object.position.set(x, 1e-3, -20);

			this.scene.add(thruster.object);
			return thruster;
		});
	}

	addTubeThrusters() {
		const material = new THREE.MeshPhongMaterial({
			color: 0x5f4f4f,
			specular: 0x4f4f4f
		})

		const lightMaterial = new THREE.MeshStandardMaterial({
			color: 0x000000,
			emissive: 0xffbfbf,
			emissiveIntensity: 1,
			side: THREE.DoubleSide
		});

		this.tubeThrusters = [-4, -1, 2, 5].map((xOffset, index) => {
			const thruster = new TubeThruster(1.5, 1, 0.75, 0.5, 0.25, material, lightMaterial);
			thruster.object.position.set(-15+xOffset, 0, -20);
			this.scene.add(thruster.object);

			return thruster;
		});
	}

	addGravitationalThrusters() {

		const material = new THREE.MeshPhongMaterial({
			color: 0x4f4f5f,
			specular: 0xbfbfbf
		});

		this.gravitationalThrusters = [-3, 3].map((zOffset, index) => {
			const thruster = new GravitationalThruster(1, 0.5, 2, 0.5, 0.1, material);
			thruster.object.position.set(-18, 2, -6-zOffset);
			this.scene.add(thruster.object);

			return thruster;
		});
	}

	addWings(params) {
		const wingMaterial = new THREE.MeshPhongMaterial({
			color: 0x4f4f7f,
			specular: 0x7f7f7f
		});
		
		const wingFactories = [
			() => new CutterWing(6, 3, 0.6, 6*clamp(params.curvature, 0, 1), wingMaterial),
			() => new VoxelWing(new THREE.Vector3(1, 1, 1), params.maxHeightVariation, 0, 0, wingMaterial),
			() => new PenguinWing(6, 3, 1, params.holeFrequency, wingMaterial),
		];

		this.wings = wingFactories.flatMap(createWing => [createWing(), createWing()]);
		this.wings.forEach((wing, index) => {

			const row = Math.floor(index);
			wing.object.scale.x = index % 2 === 0 ? 1 : -1;
			wing.object.rotation.set(-Math.PI/2, 0, 0);

			const bounds = new THREE.Box3().setFromObject(wing.object, true);
			const center = bounds.getCenter(new THREE.Vector3());
			wing.object.position.set(16-center.x, -bounds.min.y, 6*row-center.z-15);
			this.scene.add(wing.object);
		});
	}

	addMinigun() {
		const material = new THREE.MeshPhongMaterial({
			color: 0x4f5f4f
		})
		this.minigun = new Minigun(2, 0.5, 2, material, material);
		this.minigun.object.position.set(12, 0.5, -25);
		this.scene.add(this.minigun.object);
	}

	addLasers() {
		const material = new THREE.MeshPhongMaterial({
			color: 0x000000,
			specular: 0xbfbfbf
		})

		const lightMaterial = new THREE.MeshStandardMaterial({
			color: 0x000000,
			emissive: 0xff0000,
			emissiveIntensity: 1
		});

		this.lasers = [-2, 2].map((xOffset, index) => {
			const laser = new Laser(0.75, 5, 0.3, material, lightMaterial);
			laser.object.position.set(-18+xOffset, 0.75, 8);
			this.scene.add(laser.object);

			return laser;
		});
	}

	animate() {
		this.timer.update();
		const dt = this.timer.getDelta();

		const elapsed = this.timer.getElapsed();

		// this.minigun.setBarrelRotation(elapsed*10);
	}
}
