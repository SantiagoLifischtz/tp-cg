import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { buildCutterWing } from './pieces/wings/cutter';
import { clamp } from 'three/src/math/MathUtils.js';
import { buildVoxelWing } from './pieces/wings/voxel';
import { buildPenguinWing } from './pieces/wings/penguin';

export class SceneManager {

	timer = new Timer();

	buildScene(scene, params) {
		const light = new THREE.DirectionalLight(0xffffff, 1);

		light.position.set(-1, 1, -1);
		scene.add(light);

		scene.add(new THREE.DirectionalLightHelper(light))

		const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff);
		scene.add(hemiLight);

		const axes = new THREE.AxesHelper(3);
		scene.add(axes);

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
