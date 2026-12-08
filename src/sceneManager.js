import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { clamp } from 'three/src/math/MathUtils.js';
import { PlaneWing } from './pieces/wings/plane.js';
import { createPiece, fuselageDimensions, wingParameters } from './pieces/catalog.js';
import { buildHangar } from './environment/hangar';
import { Claw } from './environment/claw';
import { Textures } from './textures.js'
import { getEarth, getMoon } from './environment/space.js';

export const ClawState = Object.freeze({
	FIND: 0,
	GRAB: 1,
	PICKUP: 2,
	MOVE: 3,
	ATTACH: 4,
	RETREAT: 5,
	RETURN: 6,
	IDLE: 7
});

const animationSpeed = 1;

const uvMat = new THREE.MeshPhongMaterial({
	color: 0xffffff,
	map: Textures.uvMap
})

export class SceneManager {

	environmentMaterials = [];
	timer = new Timer();
	clawState = ClawState.IDLE;
	lerpTimer = 0;
	animationEnded = false;
	paused = false;
	landingGearTimer = 0;
	landingGearTarget = 0;
	clawDurations = {
		[ClawState.FIND]: 1,
		[ClawState.GRAB]: 0.5,
		[ClawState.PICKUP]: 1,
		[ClawState.MOVE]: 1,
		[ClawState.ATTACH]: 1,
		[ClawState.RETREAT]: 0.5,
		[ClawState.RETURN]: 1,
		[ClawState.IDLE]: 1,
	};
	clawTimeCurves = Object.fromEntries(Object.values(ClawState).map(state => [state, t => 3*t**2 - 2*t**3]));

	constructor(scene, params) {
		const light = new THREE.DirectionalLight(0xffffff, 1);
		this.scene = scene;
		scene.background = Textures.sky;

		light.position.set(-20, 5, -50);
		light.castShadow = true;
		light.shadow.mapSize.set(2048, 2048);
		Object.assign(light.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 0.5, far: 150 });
		light.shadow.camera.updateProjectionMatrix();
		light.shadow.bias = -0.0001;
		light.shadow.normalBias = 0.02;
		scene.add(light);

		const ambientLight = new THREE.AmbientLight(0x666666);
		scene.add(ambientLight);

		this.addWings(params);
		this.addTriangleThrusters();
		this.addTubeThrusters();
		this.addGravitationalThrusters();
		this.hangar = buildHangar(params.transparentHangar);
		scene.add(this.hangar);

		this.claw = new Claw();
		this.claw.setGrip(2/3);
		this.claw.object.position.setY(24);
		scene.add(this.claw.object);

		this.addMinigun();
		this.addLasers();
		this.enableMeshShadows(scene);
		this.buildEnvironment();
	}

	enableMeshShadows(root) {
		root.traverse(object => {
			if (!object.isMesh) return;
			object.castShadow = true;
			object.receiveShadow = true;
		});
	}

	buildEnvironment() {
		const earthCenter = new THREE.Group();
		earthCenter.position.set(500, 0, 2000);

		const earth = getEarth(1000);
		earthCenter.add(earth);
		
		this.scene.add(earthCenter);
		this.earth = earth;

		const moon = getMoon(273);
		moon.position.set(0, 0, -4000);

		const moonPivot = new THREE.Group();
		earthCenter.add(moonPivot);
		moonPivot.add(moon);
		this.moon = moon;
		this.moonPivot = moonPivot;
	}

	captureEnvironment(renderer) {
		this.environmentTarget = new THREE.WebGLCubeRenderTarget(256, {
			type: THREE.HalfFloatType,
			generateMipmaps: true,
			minFilter: THREE.LinearMipmapLinearFilter,
		});
		const camera = new THREE.CubeCamera(0.1, 20000, this.environmentTarget);
		camera.position.set(0, 13.25, 0);
		camera.update(renderer, this.scene);
		Textures.hangarEnvironment = this.environmentTarget.texture;
	}

	applyEnvironmentMap() {
		for (const material of this.environmentMaterials) {
			material.envMap = Textures.hangarEnvironment;
			material.needsUpdate = true;
		}
	}

	addFuselage() {

		const stripesMaterial = new THREE.MeshStandardMaterial({
			color: 0xffffff,
			map: Textures.blackWhiteStripes,
			normalMap: Textures.roughNormals,
			roughness: 0.15,
			metalness: 0.4
		})

		const stabilizerMaterial = new THREE.MeshStandardMaterial({
			color: 0xffffff,
			map: Textures.stabilizer,
			normalMap: Textures.roughNormals,
			roughness: 0.15,
			metalness: 0.4
		})

		const singleStripeMaterial = new THREE.MeshStandardMaterial({
			color: 0xffffff,
			map: Textures.singleStripe,
			normalMap: Textures.zoomedInRough,
			roughness: 0.15,
			metalness: 0.4
		})

		const topMaterial = new THREE.MeshStandardMaterial({
			color: 0xffffff,
			map: Textures.fuselageTop,
			normalMap: Textures.roughNormals,
			roughness: 0.3,
			metalness: 0.4,
		})

		const black = new THREE.MeshStandardMaterial({
			color: 0x000000,
			normalMap: Textures.zoomedInRough,
			roughness: 0.15,
			metalness: 0.4
		})

		const glass = new THREE.MeshPhongMaterial({
			color: 0x000000,
			specular: 0x7f7f7f,
			transparent: true,
			opacity: 0.5,
			side: THREE.DoubleSide,
		});
		this.environmentMaterials.push(stripesMaterial, singleStripeMaterial, topMaterial, black, glass, stabilizerMaterial);

		const dashboardBaseMaterial = new THREE.MeshStandardMaterial({
			color: 0xe5e8f0,
			map: Textures.scifiMetal,
			normalMap: Textures.scifiMetalNormals
		});

		const dashboardMaterial = new THREE.MeshBasicMaterial({
			map: Textures.dashboard,
			color: 0xffffff,
			toneMapped: false,
			transparent: true,
			opacity: 1
		});

		const plainMaterial = new THREE.MeshPhongMaterial({
			color: 0x4f4f4f,
			specular: 0xffffff,
		})

		const seatMaterial = new THREE.MeshStandardMaterial({
			color: 0x000000,
			normalMap: Textures.fabricNormals
		})

		const { width: radius, height: ySize } = fuselageDimensions;
		const height = radius+ySize/2+0.65;

		const materials = {
			bottom: stripesMaterial,
			top: topMaterial,
			inside: dashboardBaseMaterial,
			coverBottom: singleStripeMaterial,
			coverTop: black,
			windshield: glass,
			dashboardBase: dashboardBaseMaterial,
			dashboard: dashboardMaterial,
			stabilizer: stabilizerMaterial,
			legs: plainMaterial,
			seat: seatMaterial
		}

		this.fuselage = createPiece('fuselage', materials);
		this.enableMeshShadows(this.fuselage.object);
		this.fuselage.object.traverse(object => {
			if (object.material === glass) object.castShadow = false;
		});
		this.fuselage.object.position.setY(height);
		this.scene.add(this.fuselage.object);
	}

	addTriangleThrusters() {
		
		const material = new THREE.MeshPhongMaterial({
			color: 0x3f3f3f,
			specular: 0xffffff,
			side: THREE.DoubleSide
		})

		this.triangleThrusters = [-2, 0, 2].map((x, index) => {
			const thruster = createPiece('triangle', { base: material });
			thruster.object.scale.setScalar(0.8**index);
			thruster.grabbing.grip = [0.75, 0.85, 0.9][index];
			thruster.object.rotation.set(Math.PI/2, 0, 0);
			thruster.object.position.set(x, 1e-3, -20);

			this.scene.add(thruster.object);
			return thruster;
		});
	}

	addTubeThrusters() {
		const material = new THREE.MeshStandardMaterial({
			color: 0xefefef
		})

		const lightMaterial = new THREE.MeshStandardMaterial({
			color: 0x000000,
			emissive: 0xbfffff,
			emissiveIntensity: 1,
			side: THREE.DoubleSide
		});

		this.tubeThrusters = [-4, -1, 2, 5].map((xOffset, index) => {
			const thruster = createPiece('tube', { base: material, light: lightMaterial });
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

		const supportMaterial = new THREE.MeshPhongMaterial({
			color: 0x000000,
			transparent: true,
			opacity: 0.4
		})

		this.gravitationalThrusters = [3, -3].map((zOffset, index) => {
			const thruster = createPiece('gravitational', { base: material });
			thruster.object.position.set(-18, 2, -3-zOffset);
			this.scene.add(thruster.object);

			const support = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1, 2-1e-3), supportMaterial);
			support.position.set(-18, 1, -3-zOffset);
			this.scene.add(support);

			return thruster;
		});
	}

	addWings(params) {

		const whiteBlackBorders = new THREE.MeshStandardMaterial({
			color: 0xffffff,
			map: Textures.whiteBlackBorders,
			normalMap: Textures.roughNormals,
			roughness: 0.3,
			metalness: 0.4
		});

		const voxelMat = new THREE.MeshStandardMaterial({
			color: 0xffffff,
			map: Textures.square,
			transparent: true,
			opacity: 0.7,
			side: THREE.DoubleSide
		});

		const black = new THREE.MeshStandardMaterial({
			color: 0x000000,
			roughness: 0.15,
			metalness: 0.4
		});

		const wingMaterials = {
			cutter: { base: whiteBlackBorders, cover: black },
			voxel: { base: voxelMat },
			penguin: { base: whiteBlackBorders, cover: black },
			plane: { base: whiteBlackBorders, cover: black },
		};
		this.environmentMaterials.push(black, whiteBlackBorders);
		
		const wingFactories = Object.keys(wingParameters).map(type => () => createPiece(type, wingMaterials[type], params));

		this.wings = wingFactories.flatMap(createWing => [createWing(), createWing()]);
		const spacing = 30/(this.wings.length-1);
		this.wings.forEach((wing, index) => {

			const row = Math.floor(index);
			wing.object.scale.x = index % 2 === 0 ? 1 : -1;
			wing.object.rotation.set(wing instanceof PlaneWing ? Math.PI/2 : -Math.PI/2, 0, 0);

			const bounds = new THREE.Box3().setFromObject(wing.object, true);
			const center = bounds.getCenter(new THREE.Vector3());
			wing.object.position.set(16-center.x, -bounds.min.y, spacing*row-center.z-15);
			this.scene.add(wing.object);
		});
	}

	addMinigun() {
		const baseMaterial = new THREE.MeshStandardMaterial({
			color: 0x4f5f4f,
			map: Textures.camo
		});
		const barrelMaterial = new THREE.MeshPhongMaterial({
			color: 0x4f4f4f,
			specular: 0xffffff,
		})
		this.minigun = createPiece('minigun', { base: baseMaterial, barrel: barrelMaterial });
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
			const laser = createPiece('lasers', { base: material, light: lightMaterial });
			laser.object.position.set(-18+xOffset, 0.75, 8);
			this.scene.add(laser.object);

			if (index === 1) laser.forceLagBehind();

			return laser;
		});
	}

	startBuild(params, skip = false) {

		if (this.animationEnded) return;
		if (this.animationStarted) {
			if (skip) this.endAnimation();
			return;
		}

		const pieces = new Map([
			["cutter", [this.wings[0], this.wings[1]]],
			["voxel", [this.wings[2], this.wings[3]]],
			["penguin", [this.wings[4], this.wings[5]]],
			["plane", [this.wings[6], this.wings[7]]],
			["tube", this.tubeThrusters],
			["triangle", this.triangleThrusters],
			["gravitational", this.gravitationalThrusters],
			["lasers", this.lasers],
			["minigun", [this.minigun]]
		]);

		const wings = pieces.get(params.wingType);
		const thrusters = pieces.get(params.thrusterType);
		const weapons = pieces.get(params.weaponType);
		this.fuselage.weapons = weapons;
		this.fuselage.thrusters = thrusters;

		this.pieceQueue = [...wings, ...thrusters, ...weapons];
		this.attachmentTargets = new Map([
			[wings[0], { piece: this.fuselage, port: 'wingRight' }],
			[wings[1], { piece: this.fuselage, port: 'wingLeft' }],
		]);
		thrusters.forEach((thruster, index) => {
			const target = params.thrusterType === 'triangle'
				? { piece: this.fuselage, port: 'triangle'+['Bottom', 'Middle', 'Top'][index] }
				: params.thrusterType === 'tube'
					? { piece: wings[Math.floor(index/2)], port: index % 2 === 0 ? 'thrusterTop' : 'thrusterBottom' }
					: { piece: wings[index], port: 'thrusterBottom' };
			this.attachmentTargets.set(thruster, target);
		});
		weapons.forEach((weapon, index) => {
			this.attachmentTargets.set(weapon, params.weaponType === 'lasers'
				? { piece: wings[index], port: 'weapon' }
				: { piece: this.fuselage, port: 'weaponLeft' });
		});
		this.clawState = ClawState.IDLE;
		this.lerpTimer = 0;
		if (skip) this.endAnimation();
		else this.animationStarted = true;
	}

	togglePause() {
		this.paused = !this.paused;
	}

	toggleLandingGear() {
		this.landingGearTarget = 1-this.landingGearTarget;
	}

	endAnimation() {
		if (this.animationEnded) return;
		this.animationEnded = true;
		this.animationStarted = false;

		const remaining = [...(this.pieceQueue ?? [])];
		if (this.assemblingPiece) remaining.unshift(this.assemblingPiece);
		for (const piece of remaining) {
			const target = this.attachmentTargets.get(piece);
			if (piece.object.parent !== target.piece.object) {
				piece.attachTo(target.piece, target.port);
			}
		}
		this.pieceQueue = [];
		this.assemblingPiece = null;
		this.attachmentTarget = null;
		this.clawState = ClawState.IDLE;
		this.lerpTimer = 0;

		this.claw.setPosition(0, 0);
		this.claw.setExtension(0);
		this.claw.setElbow(0, 0);
		this.claw.setWrist(0, 0);
		this.claw.setGrip(2/3);

	}

	saveClawTransform() {
		this.previousClawTransform = {
			...this.claw.getGrab(),
			extension: this.claw.extension,
			armPosition: new THREE.Vector3(this.claw.arm.position.x, 0, this.claw.centerRail.position.z),
			elbow: this.claw.elbow.rotation.clone(),
			wrist: this.claw.wrist.rotation.clone(),
		};
	}

	setClawState(state) {
		this.saveClawTransform();
		this.lerpTimer = 0;
		this.clawState = state;
	}

	animate() {
		this.timer.update();
		const dt = this.timer.getDelta();
		for (const piece of [this.minigun, ...this.lasers, ...this.triangleThrusters, ...this.tubeThrusters, ...this.gravitationalThrusters]) {
			piece.update();
		}

		this.earth.rotateY(dt*0.025);
		this.moonPivot.rotateY(dt*0.005);

		if (this.animationStarted && !this.paused) {
			this.lerpTimer = Math.min(1, this.lerpTimer + dt * animationSpeed / this.clawDurations[this.clawState]);
			const t = this.lerpTimer === 1 ? 1 : clamp(this.clawTimeCurves[this.clawState](this.lerpTimer), 0, 1);

			switch (this.clawState) {
				case ClawState.IDLE:
					if (!this.pieceQueue.length) {
						this.animationEnded = true;
						this.animationStarted = false;
						break;
					}
					this.assemblingPiece = this.pieceQueue.shift();
					this.attachmentTarget = this.attachmentTargets.get(this.assemblingPiece);
					this.nextClawTransform = this.assemblingPiece.getGrab();
					this.setClawState(ClawState.FIND);
					break;

				case ClawState.FIND:

					this.lerpClaw(this.previousClawTransform, this.nextClawTransform, t);
					if (this.lerpTimer === 1) this.setClawState(ClawState.GRAB);
					break;

				case ClawState.GRAB:
					this.claw.setGrip(THREE.MathUtils.lerp(this.previousClawTransform.grip, this.nextClawTransform.grip, t));
					if (this.lerpTimer === 1) {
						this.claw.wrist.attach(this.assemblingPiece.object);
						this.setClawState(ClawState.PICKUP);
					}
					break;

				case ClawState.PICKUP:
					this.raiseClaw(t);
					if (this.lerpTimer === 1) {
						const { piece, port } = this.attachmentTarget;
						const offsets = [...(piece.attachmentPorts.get(port).waypoints ?? []), new THREE.Vector3()];
						this.attachmentPath = offsets.map(offset => {
							const grab = this.assemblingPiece.getAttachedGrab(piece, port, offset);
							return { ...grab, ...this.claw.getGrabTransform(grab.position, grab.direction) };
						});
						this.attachmentStep = 0;
						this.nextClawTransform = this.attachmentPath[0];
						this.nextClawTransform.wristRoll = this.getAttachmentRoll();
						this.movePosition = this.nextClawTransform.armLocalPos;
						this.setClawState(ClawState.MOVE);
					}
					break;

				case ClawState.MOVE: {
					const position = this.previousClawTransform.armPosition.clone().lerp(this.movePosition, t);
					this.claw.setPosition(position.x, position.z);
					if (this.lerpTimer === 1) this.setClawState(ClawState.ATTACH);
					break;
				}

				case ClawState.ATTACH: {
					const start = this.previousClawTransform;
					const end = this.attachmentPath[this.attachmentStep];
					this.claw.setExtension(THREE.MathUtils.lerp(start.extension, end.extension, t));
					if (this.attachmentStep === 0) {
						this.lerpClawRotation(start, end, t);
					} else {
						const position = start.armPosition.clone().lerp(end.armLocalPos, t);
						this.claw.setPosition(position.x, position.z);
					}
					if (this.lerpTimer === 1) {
						if (++this.attachmentStep < this.attachmentPath.length) {
							this.setClawState(ClawState.ATTACH);
						} else {
							const { piece, port } = this.attachmentTarget;
							this.assemblingPiece.attachTo(piece, port);
							this.retreatPosition = this.assemblingPiece.getRetreatPosition();
							this.setClawState(ClawState.RETREAT);
						}
					}
					break;
				}

				case ClawState.RETREAT:
					this.claw.setGrabPosition(this.previousClawTransform.position.clone().lerp(this.retreatPosition, t));
					this.claw.setGrip(THREE.MathUtils.lerp(this.previousClawTransform.grip, 2/3, t));
					if (this.lerpTimer === 1) this.setClawState(ClawState.RETURN);
					break;

				case ClawState.RETURN:
					this.raiseClaw(t);
					if (this.lerpTimer === 1) this.setClawState(ClawState.IDLE);
					break;

				default:
					break;
			}
		}

		if (this.landingGearTimer !== this.landingGearTarget) {
			this.landingGearTimer = clamp(this.landingGearTimer + Math.sign(this.landingGearTarget-this.landingGearTimer)*dt, 0, 1);
			this.fuselage.animateLandingGear(this.landingGearTimer);
		}
	}

	raiseClaw(t) {
		const start = this.previousClawTransform;
		this.claw.setExtension(THREE.MathUtils.lerp(start.extension, 0, t));
		this.claw.setElbow(THREE.MathUtils.lerp(start.elbow.x, 0, t), start.elbow.y);
		this.claw.setWrist(THREE.MathUtils.lerp(start.wrist.x, 0, t), THREE.MathUtils.lerp(start.wrist.y, 0, t));
		const position = this.claw.getGrab().position;
		position.x = start.position.x;
		position.z = start.position.z;
		this.claw.setGrabPosition(position);
	}

	getAttachmentRoll() {
		const { piece, port } = this.attachmentTarget;
		const object = this.assemblingPiece.object;
		const pose = this.assemblingPiece.getAttachedPosition(piece, port);
		const desiredPiece = new THREE.Matrix4().makeRotationFromEuler(pose.rotation)
			.scale(object.getWorldScale(new THREE.Vector3())).setPosition(pose.position);
		
		const desiredWrist = desiredPiece.multiply(object.matrix.clone().invert());
		const desiredX = new THREE.Vector3(1, 0, 0).transformDirection(desiredWrist)
			.transformDirection(this.claw.arm.matrixWorld.clone().invert());
		const { angles } = this.claw.getGrabTransform(this.nextClawTransform.position, this.nextClawTransform.direction);
		const wristRotation = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(angles.elbowPitch, angles.elbowYaw, 0, 'YXZ'))
			.multiply(new THREE.Matrix4().makeRotationX(angles.wristPitch));
		const x = new THREE.Vector3(1, 0, 0).transformDirection(wristRotation);
		const z = new THREE.Vector3(0, 0, 1).transformDirection(wristRotation);
		return Math.atan2(-desiredX.dot(z), desiredX.dot(x));
	}

	lerpClaw(clawStart, clawEnd, t) {
		const pos0 = clawStart.position.clone();
		const pos1 = clawEnd.position.clone();

		const pos = pos0.lerp(pos1, t);
		this.lerpClawRotation(clawStart, clawEnd, t);
		this.claw.setGrabPosition(pos);
	}

	lerpClawRotation(clawStart, clawEnd, t) {
		const angles = clawEnd.angles ?? this.claw.getGrabTransform(clawEnd.position, clawEnd.direction).angles;
		const yawDelta = THREE.MathUtils.euclideanModulo(angles.elbowYaw-clawStart.elbow.y+Math.PI, 2*Math.PI)-Math.PI;
		const rollDelta = THREE.MathUtils.euclideanModulo((clawEnd.wristRoll ?? 0)-clawStart.wrist.y+Math.PI, 2*Math.PI)-Math.PI;
		this.claw.setElbow(THREE.MathUtils.lerp(clawStart.elbow.x, angles.elbowPitch, t), clawStart.elbow.y + yawDelta*t);
		this.claw.setWrist(THREE.MathUtils.lerp(clawStart.wrist.x, angles.wristPitch, t), clawStart.wrist.y + rollDelta*t);
	}
}
