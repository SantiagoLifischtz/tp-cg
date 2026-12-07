import * as THREE from 'three';
import * as dat from 'dat.gui';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { SceneManager } from './sceneManager.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/Addons.js';
let scene, camera, renderer, container, sceneManager;

const params = {
	curvature: 0,
	maxHeightVariation: 0,
	holeFrequency: 0,
	bulgePos: 0,

	wingType: "cutter",
	thrusterType: "tube",
	weaponType: "lasers",

	transparentHangar: false
};

function setupThreeJs() {
	container = document.getElementById('container3D');

	renderer = new THREE.WebGLRenderer();
	RectAreaLightUniformsLib.init();

	container.appendChild(renderer.domElement);

	camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 20000);
	camera.position.set(0, 12, 12);
	camera.lookAt(0, 0, 0);

	const controls = new OrbitControls(camera, renderer.domElement);

	window.addEventListener('resize', onResize);
	onResize();
}

function buildScene() {
	scene = new THREE.Scene();
	sceneManager = new SceneManager(scene, params);
}

function createUI() {
	const gui = new dat.GUI();

	const rebuild = (value) => buildScene();

	gui.add(params, "curvature", 0, 1, 0.01).onFinishChange(rebuild);
	gui.add(params, "maxHeightVariation", 0, 1, 0.01).onFinishChange(rebuild);
	gui.add(params, "holeFrequency", 0, 10, 0.1).onFinishChange(rebuild);
	gui.add(params, "bulgePos", 0, 1, 0.01).onFinishChange(rebuild);

	gui.add(params, "wingType", ["cutter", "voxel", "penguin", "plane"]);
	gui.add(params, "thrusterType", ["tube", "triangle", "gravitational"]);
	gui.add(params, "weaponType", ["lasers", "minigun"]);

	gui.add({ startAnimation }, "startAnimation").name("Build");
	gui.add({ skipAnimation }, "skipAnimation").name("Skip Animation");
	gui.add({ rebuild }, "rebuild").name("Reset");

	gui.add(params, "transparentHangar", false).onChange(rebuild);
}

function startAnimation() {
	sceneManager.startBuild(params);
}

function skipAnimation() {
	sceneManager.startBuild(params, true);
}

function onResize() {
	camera.aspect = container.offsetWidth / container.offsetHeight;
	camera.updateProjectionMatrix();

	renderer.setSize(container.offsetWidth, container.offsetHeight);
}

function animate() {
	requestAnimationFrame(animate);
	sceneManager.animate();
	renderer.render(scene, camera);
}

setupThreeJs();
buildScene();
createUI();
animate();
