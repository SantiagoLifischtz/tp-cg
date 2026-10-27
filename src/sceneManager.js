import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { CutterWing } from './pieces/wings/cutter.js';
import { clamp } from 'three/src/math/MathUtils.js';
import { VoxelWing } from './pieces/wings/voxel.js';
import { PenguinWing } from './pieces/wings/penguin.js';
import { TriangleThruster } from './pieces/thrusters/triangle.js';
import { TubeThruster } from './pieces/thrusters/tube.js';
import { buildHangar } from './environment/hangar';
import { Fuselage } from './pieces/fuselage.js';
import { Claw } from './environment/claw';

export class SceneManager {

	timer = new Timer();
	claw;

	buildScene(scene, params) {
		const light = new THREE.DirectionalLight(0xffffff, 3);

		light.position.set(1, -1, 1);
		scene.add(light);

		const light2 = light.clone()
		light2.position.set(-1, 1, -1);
		scene.add(light2);

		// scene.add(new THREE.DirectionalLightHelper(light))

		const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff);
		scene.add(hemiLight);

		const axes = new THREE.AxesHelper(3);
		scene.add(axes);

		this.addFuselage(scene);

		// this.addWings(scene, params);
		this.addTriangleThrusters(scene);
		// this.addTubeThrusters(scene);
		scene.add(buildHangar());

		this.claw = new Claw();
		this.claw.object.position.setY(25);
		scene.add(this.claw.object);

		// this.addWings(scene, params);
	}

	addFuselage(scene) {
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
		scene.add(this.fuselage.object);
	}

	addTriangleThrusters(scene) {
		
		const material = new THREE.MeshPhongMaterial({
			color: 0x3f3f3f,
			specular: 0xffffff,
			side: THREE.DoubleSide
		})

		this.triangleThrusters = [0, 1.6, 3].map((height, index) => {
			const scale = 2*0.8**index;
			const thruster = new TriangleThruster(scale, 0.8*scale, 0.8*scale, 0.3, material);
			// Test attach, remove later
			thruster.attach(this.fuselage, "triangle"+["Bottom","Middle","Top"].at(index));
			return thruster;
		});
	}

	addTubeThrusters(scene) {
		const material = new THREE.MeshPhongMaterial({
			color: 0x4f4f4f,
			specular: 0xffffff
		})

		const lightMaterial = new THREE.MeshStandardMaterial({
			color: 0x000000,
			emissive: 0xbfffff,
			emissiveIntensity: 1,
			side: THREE.DoubleSide
		});
		this.tubeThruster = new TubeThruster(4, 2, 1.5, 1, 0.5, material, lightMaterial);
		scene.add(this.tubeThruster.object);
	}

	addWings(scene, params) {
		const wingMaterial = new THREE.MeshPhongMaterial({
			color: 0x7f7f7f,
			specular: 0x7f7f7f
		});
		
		// const createWing = () => new CutterWing(6, 3, 0.6, 6*clamp(params.curvature, 0, 1), wingMaterial);
		// const createWing = () => new VoxelWing(new THREE.Vector3(1, 1, 1), params.maxHeightVariation, 0, 0, wingMaterial);
		const createWing = () => new PenguinWing(6, 3, 1, params.holeFrequency, wingMaterial);

		this.wings = [createWing(), createWing()];
		this.wings.forEach((wing, index) => {
			const side = index === 0 ? 1 : -1;
			wing.object.scale.x = side;
			wing.object.position.set(2*side, 5, 0);
			scene.add(wing.object);
		});
	}

	animate() {
		this.timer.update();
		const dt = this.timer.getDelta();

		const elapsed = this.timer.getElapsed();
		const grip = Math.sin(3*freqs[0]*elapsed+phases[0])**2;
		const x = Math.sin(freqs[1]*elapsed+phases[1]);
		const z = Math.sin(freqs[2]*elapsed+phases[2]);
		const extension = Math.sin(freqs[3]*elapsed+phases[3])**2;

		this.claw.setGrip(grip);
		this.claw.setPosition(x*12, z*14.5);
		this.claw.setExtension(extension*0.8);
	}
}

const phases = [0,0,0,0].map((v,i) => Math.random()*Math.PI);
const freqs = [0,0,0,0].map((v,i) => Math.random()*2+1);
