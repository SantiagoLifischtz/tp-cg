import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { buildCutterWing } from './pieces/wings/cutter';
import { clamp } from 'three/src/math/MathUtils.js';
import { buildVoxelWing } from './pieces/wings/voxel';
import { buildPenguinWing } from './pieces/wings/penguin';
import { buildTriangleThruster } from './pieces/thrusters/triangle';
import { buildTubeThruster } from './pieces/thrusters/tube';

export class SceneManager {

	timer = new Timer();

	buildScene(scene, params) {
		const light = new THREE.DirectionalLight(0xffffff, 1);

		light.position.set(-1, 1, -1);
		scene.add(light);

		// scene.add(new THREE.DirectionalLightHelper(light))

		const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff);
		scene.add(hemiLight);

		const axes = new THREE.AxesHelper(3);
		scene.add(axes);

		// this.addWings(scene, params);
		// this.addTriangleThrusters(scene);
		scene.add(this.getQuadThruster());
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

	getQuadThruster() {
		const geometry = buildTubeThruster(4, 2, 1.5, 1, 0.5);
		const material = new THREE.MeshPhongMaterial({
			color: 0x4f4f4f,
			specular: 0xffffff,
			side: THREE.DoubleSide
		})
		
		const t1 = new THREE.Group();

		const thruster = new THREE.Mesh(geometry, material);
		const connector = new THREE.Mesh(new THREE.BoxGeometry(1, 4, 3), material);
		connector.position.setY(2);
		thruster.position.setY(5.75)
		t1.add(thruster);
		t1.add(connector);
		
		const lightMaterial = new THREE.MeshStandardMaterial({
			color: 0x000000,
			emissive: 0xbfffff,
			emissiveIntensity: 1,
			side: THREE.DoubleSide
		});
		const lightCircle = new THREE.Mesh(new THREE.CircleGeometry(1.5), lightMaterial)
		thruster.add(lightCircle);

		return t1;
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
		let dt = this.timer.getDelta();
	}
}
