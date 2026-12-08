import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import * as dat from 'dat.gui';
import { CameraManager, cameraViews } from './cameraManager.js';

import { SceneManager } from './sceneManager.js';
import { defaultPieceParameters, wingParameters } from './pieces/catalog.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/Addons.js';
import { Textures } from './textures.js';
import { ShipController } from './shipController.js';
let scene, renderer, container, sceneManager, cameraManager, shipController;
const frameTimer = new Timer();
const pilotKeys = new Set();
let leftClick = false;
const hangarLights = { sideLights: true, roofLights: true, frontSpotLight: true, backSpotLight: true, floorLights: true };

const params = {
	...defaultPieceParameters,

	wingType: "cutter",
	thrusterType: "tube",
	weaponType: "lasers",

	transparentHangar: false
};

function setupThreeJs() {
	container = document.getElementById('container3D');

	renderer = new THREE.WebGLRenderer();
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	RectAreaLightUniformsLib.init();

	container.appendChild(renderer.domElement);

	cameraManager = new CameraManager(renderer.domElement, {
		walkingBounds: new THREE.Box2(new THREE.Vector2(-29, -29), new THREE.Vector2(29, 29))
	});

	window.addEventListener('resize', onResize);
	window.addEventListener('keydown', event => {
		if (event.metaKey || event.altKey) return;
		if (event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
		if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ControlLeft', 'ShiftLeft', 'ShiftRight'].includes(event.code)) {
			pilotKeys.add(event.code);
			if (canPilot()) event.preventDefault();
		}
		if (event.ctrlKey) return;
		if (!['Space', 'KeyT'].includes(event.code) || event.repeat) return;
		event.preventDefault();
		if (event.code === 'KeyT') sceneManager.toggleLandingGear();
		else pauseAnimation();
	});
	window.addEventListener('keyup', event => pilotKeys.delete(event.code));
	renderer.domElement.addEventListener('pointerdown', event => {
		if (event.button === 0) leftClick = true;
	});
	window.addEventListener('pointerup', event => {
		if (event.button === 0) leftClick = false;
	});
	window.addEventListener('pointercancel', () => { leftClick = false; });
	window.addEventListener('blur', () => {
		pilotKeys.clear();
		leftClick = false;
	});
	onResize();
}

function buildScene() {
	sceneManager?.environmentTarget.texture.dispose();
	sceneManager?.environmentTarget.dispose();
	scene = new THREE.Scene();
	sceneManager = new SceneManager(scene, params);
	for (const [name, visible] of Object.entries(hangarLights)) {
		sceneManager.hangar.lightGroups[name].visible = visible;
	}
	sceneManager.captureEnvironment(renderer);
	sceneManager.addFuselage();
	sceneManager.applyEnvironmentMap();
	shipController = new ShipController(sceneManager.fuselage);
	cameraManager.setTargets({ ship: sceneManager.fuselage.object, crane: sceneManager.claw.wrist });
}

function createUI() {
	const gui = new dat.GUI();
	gui.add(cameraManager, 'active', cameraViews).name('Camera').listen().onChange(index => cameraManager.setCamera(index));

	const rebuild = (value) => buildScene();

	for (const { name, min, max, step } of Object.values(wingParameters)) {
		gui.add(params, name, min, max, step).onFinishChange(rebuild);
	}

	gui.add(params, "wingType", ["cutter", "voxel", "penguin", "plane"]);
	gui.add(params, "thrusterType", ["tube", "triangle", "gravitational"]);
	gui.add(params, "weaponType", ["lasers", "minigun"]);

	gui.add({ startAnimation }, "startAnimation").name("Build");
	gui.add({ pauseAnimation }, "pauseAnimation").name("Pause / Resume");
	gui.add({ skipAnimation }, "skipAnimation").name("Skip Animation");
	gui.add({ rebuild }, "rebuild").name("Reset");

	gui.add(params, "transparentHangar", false).onChange(value => sceneManager.hangar.setTransparent(value));
	for (const [name, label] of Object.entries({
		sideLights: 'Blue side lights',
		roofLights: 'Roof point lights',
		frontSpotLight: 'Front spot light',
		backSpotLight: 'Back spot light',
		floorLights: 'Floor lights',
	})) {
		gui.add(hangarLights, name).name(label).onChange(visible => {
			sceneManager.hangar.lightGroups[name].visible = visible;
		});
	}
	gui.add({ pieces: () => window.location.href = 'piezas.html' }, 'pieces').name('Piece viewer');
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

function canPilot() {
	return sceneManager.animationEnded
		&& [1, 3, 4].includes(cameraManager.active)
		&& sceneManager.landingGearTarget === 1;
}

function onResize() {
	cameraManager.resize(container.offsetWidth, container.offsetHeight);

	renderer.setSize(container.offsetWidth, container.offsetHeight);
}

function animate() {
	requestAnimationFrame(animate);
	frameTimer.update();
	const delta = frameTimer.getDelta();
	sceneManager.animate();
	shipController.update(delta, {
		w: pilotKeys.has('KeyW'),
		a: pilotKeys.has('KeyA'),
		s: pilotKeys.has('KeyS'),
		d: pilotKeys.has('KeyD'),
		leftCtrl: pilotKeys.has('ControlLeft'),
		shift: pilotKeys.has('ShiftLeft'),
		leftClick,
	}, !canPilot());
	cameraManager.update(delta);
	renderer.render(scene, cameraManager.camera);
}

Textures.ready.then(() => {
	setupThreeJs();
	buildScene();
	createUI();
	animate();
});
