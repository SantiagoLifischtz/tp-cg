import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { buildCutterWing } from './pieces/wings/cutter';
import { clamp } from 'three/src/math/MathUtils.js';

export class SceneManager {

	timer = new Timer();

	buildScene(scene, params) {
		const light = new THREE.DirectionalLight(0xffffff, 1);

		light.position.set(1, 1, 1);
		scene.add(light);

		const ambientLight = new THREE.AmbientLight(0x666666);
		scene.add(ambientLight);

		const axes = new THREE.AxesHelper(3);
		scene.add(axes);

		const length = 4;
		const depth = length * clamp(params.curvature, 0, 1);
		const wingGeometry = buildCutterWing(length, 1.5, 0.5, depth);
		
		const wing = new THREE.Mesh(wingGeometry, new THREE.MeshPhongMaterial({
			color: 0xffaf00,
			specular: 0xffffff
		}))
		scene.add(wing);
	}

	animate() {
		this.timer.update();
		let dt = this.timer.getDelta();
	}
}
