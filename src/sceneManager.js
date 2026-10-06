import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { buildCutterWing } from './pieces/wings/cutter';
import { clamp } from 'three/src/math/MathUtils.js';
import { buildVoxelWing } from './pieces/wings/voxel';
import { buildPenguinWing } from './pieces/wings/penguin';
import { buildTriangleThruster } from './pieces/thrusters/triangle';
import { getTubeThruster } from './pieces/thrusters/tube';
import { buildHangar } from './environment/hangar';
import { getFuselage } from './pieces/fuselage';
import { Claw } from './environment/claw';

export class SceneManager {

	timer = new Timer();
	claw;

	buildScene(scene, params) {
		const light = new THREE.DirectionalLight(0xffffff, 3);

		light.position.set(-1, 1, -1);
		scene.add(light);

		const light2 = light.clone();
		light2.position.set(1, -1, 1);
		scene.add(light2);

		// scene.add(new THREE.DirectionalLightHelper(light))

		const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff);
		scene.add(hemiLight);

		const axes = new THREE.AxesHelper(3);
		scene.add(axes);

		// this.addWings(scene, params);
		// this.addTriangleThrusters(scene);
		// this.addTubeThrusters(scene);
		scene.add(buildHangar());

		this.addFuselage(scene);

		this.claw = new Claw();
		this.claw.object.position.setY(25);
		scene.add(this.claw.object);
	}

	addFuselage(scene) {
		const material = new THREE.MeshPhongMaterial({
			color: 0x4f4f4f,
			specular: 0xffffff
		})

		const fuselage = getFuselage(material);
		fuselage.position.setY(5);
		scene.add(fuselage);
	}

	addTriangleThrusters(scene) {
		
		const thrusterGeometry = buildTriangleThruster(1, 0.8, 0.8, 0.3);
		const material = new THREE.MeshPhongMaterial({
			color: 0x3f3f3f,
			specular: 0xffffff,
			side: THREE.DoubleSide
		})

		const thrusters = new THREE.Group();

		const thruster1 = new THREE.Mesh(thrusterGeometry, material);
		
		const thruster2 = thruster1.clone();
		thruster2.position.setY(0.8);
		thruster2.scale.multiplyScalar(0.8);
		
		const thruster3 = thruster1.clone();
		thruster3.position.setY(1.5);
		thruster3.scale.multiplyScalar(0.64);

		thrusters.add(thruster1);
		thrusters.add(thruster2);
		thrusters.add(thruster3);

		scene.add(thrusters);
	}

	addTubeThrusters(scene) {
		const material = new THREE.MeshPhongMaterial({
			color: 0x4f4f4f,
			specular: 0xffffff
		})

		scene.add(getTubeThruster(material));
	}

	addWings(scene, params) {
		// const length = 4;
		// const depth = length * clamp(params.curvature, 0, 1);
		// const wingGeometry = buildCutterWing(length, 1.5, 0.3, depth);

		const wingGeometry = buildVoxelWing(new THREE.Vector3(1,1,1), params.maxHeightVariation)
		
		// const wingGeometry = buildPenguinWing(4, 2, 0.75, params.holeFrequency);
		
		const wingMaterial = new THREE.MeshPhongMaterial({
			color: 0x0000ff,
			specular: 0x7f7f7f
		});
		
		const wing = new THREE.Mesh(wingGeometry, wingMaterial)
		wing.position.setX(1);
		scene.add(wing);

		const wing2 = new THREE.Mesh(wingGeometry, wingMaterial);
		wing2.scale.x *= -1;
		wing2.position.setX(-1);
		scene.add(wing2);
	}

	animate() {
		this.timer.update();
		const dt = this.timer.getDelta();

		// const elapsed = this.timer.getElapsed();
		// const factor = Math.sin(elapsed)

		// this.claw.setExtension(factor*factor);
	}
}
