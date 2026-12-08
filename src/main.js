import * as THREE from 'three';
import * as dat from 'dat.gui';
import { CameraManager, cameraViews } from './cameraManager.js';

import { SceneManager } from './sceneManager.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/Addons.js';
let scene, renderer, container, sceneManager, cameraManager;
const cameraClock = new THREE.Clock();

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

	cameraManager = new CameraManager(renderer.domElement, {
		walkingBounds: new THREE.Box2(new THREE.Vector2(-29, -29), new THREE.Vector2(29, 29))
	});

	window.addEventListener('resize', onResize);
	window.addEventListener('keydown', event => {
		if (event.code !== 'Space' || event.repeat) return;
		if (event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
		event.preventDefault();
		pauseAnimation();
	});
	onResize();
}

function buildScene() {
	scene = new THREE.Scene();
	sceneManager = new SceneManager(scene, params);
	cameraManager.setTargets({ ship: sceneManager.fuselage.object, crane: sceneManager.claw.wrist });
}

function createUI() {
	const gui = new dat.GUI();
	gui.add(cameraManager, 'active', cameraViews).name('Camera').listen().onChange(index => cameraManager.setCamera(index));

	const rebuild = (value) => buildScene();

	gui.add(params, "curvature", 0, 1, 0.01).onFinishChange(rebuild);
	gui.add(params, "maxHeightVariation", 0, 1, 0.01).onFinishChange(rebuild);
	gui.add(params, "holeFrequency", 0, 10, 0.1).onFinishChange(rebuild);
	gui.add(params, "bulgePos", 0, 1, 0.01).onFinishChange(rebuild);

	gui.add(params, "wingType", ["cutter", "voxel", "penguin", "plane"]);
	gui.add(params, "thrusterType", ["tube", "triangle", "gravitational"]);
	gui.add(params, "weaponType", ["lasers", "minigun"]);

	gui.add({ startAnimation }, "startAnimation").name("Build");
	gui.add({ pauseAnimation }, "pauseAnimation").name("Pause / Resume");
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

function pauseAnimation() {
	if (!sceneManager.animationStarted) startAnimation();
	else sceneManager.togglePause();
}

function onResize() {
	cameraManager.resize(container.offsetWidth, container.offsetHeight);

	renderer.setSize(container.offsetWidth, container.offsetHeight);
}

function animate() {
	requestAnimationFrame(animate);
	sceneManager.animate();
	cameraManager.update(cameraClock.getDelta());
	renderer.render(scene, cameraManager.camera);
}

setupThreeJs();
buildScene();
createUI();
animate();
