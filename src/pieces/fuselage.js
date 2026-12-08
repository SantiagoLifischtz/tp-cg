import * as THREE from 'three';
import { BufferGeometryUtils, ConvexGeometry, ParametricGeometry } from 'three/examples/jsm/Addons.js';
import { Piece } from './piece.js';
import { clamp } from 'three/src/math/MathUtils.js';

export class Fuselage extends Piece {

    weapons = [];
    thrusters = [];

    constructor(backLength, middleSize, materials) {
        const radius = middleSize.x/2;
        const totalLength = backLength+middleSize.z+radius;
        const halfHeight = middleSize.y/2;
        const backZ = -totalLength/2;
        const wingZ = backZ + backLength;
        const sideX = radius*Math.SQRT1_2;
        const sideY = halfHeight + Math.sqrt(radius*radius-sideX*sideX);
        const weaponZ = backZ + backLength;
        const frontZ = totalLength/2;

        super(
            null,
            null,
            new Map([
                ['wingLeft', { point: new THREE.Vector3(-radius-1e-3, 0, wingZ), direction: new THREE.Vector3(1, 0, 0) }],
                ['wingRight', { point: new THREE.Vector3(radius+1e-3, 0, wingZ), direction: new THREE.Vector3(-1, 0, 0) }],
                ['triangleBottom', { point: new THREE.Vector3(0, -(halfHeight+radius)*0.65, backZ-1e-4), direction: new THREE.Vector3(0, 0, 1) }],
                ['triangleMiddle', { point: new THREE.Vector3(0, (halfHeight+radius)*0.1, backZ-1e-4), direction: new THREE.Vector3(0, 0, 1) }],
                ['triangleTop', { point: new THREE.Vector3(0, (halfHeight+radius)*0.75, backZ-1e-4), direction: new THREE.Vector3(0, 0, 1) }],
                ['weaponLeft', { point: new THREE.Vector3(sideX, sideY, weaponZ), direction: new THREE.Vector3(-sideX, -sideY, 0) }],
                ['weaponRight', { point: new THREE.Vector3(-sideX, sideY, weaponZ), direction: new THREE.Vector3(sideX, -sideY, 0) }],
            ])
        );
        const { bottom, top, inside, backCoverBottom, backCoverTop, middleCoverBottom, middleCoverTop } = createGeometry(backLength, middleSize);
        this.object.add(new THREE.Mesh(bottom, materials.bottom));
        this.object.add(new THREE.Mesh(top, materials.top));
        this.object.add(new THREE.Mesh(inside, materials.inside));
        this.object.add(new THREE.Mesh(backCoverBottom, materials.coverBottom));
        this.object.add(new THREE.Mesh(backCoverTop, materials.coverTop));
        this.object.add(new THREE.Mesh(middleCoverBottom, materials.coverBottom));
        this.object.add(new THREE.Mesh(middleCoverTop, materials.coverTop));

        const windshield = getWindshield(middleSize, materials.windshield);
        windshield.position.setZ(backZ+backLength);
        this.object.add(windshield);

        const stabilizer = new THREE.Mesh(getStabilizerGeometry(0.6, 2, 2.5, 0.8), materials.stabilizer);
        stabilizer.position.set(0, halfHeight+radius-0.05, backZ+1);
        this.object.add(stabilizer);

        const dashboardWidth = radius*0.8;
        const dashboardHeight = radius*0.4;
        const dashboardLength = 1.5;
        const dashboardBase = new THREE.Mesh(getDashboardGeometry(dashboardWidth, dashboardHeight, dashboardLength), materials.dashboardBase);
        dashboardBase.position.setZ(frontZ-radius*0.8)
        this.object.add(dashboardBase);

        const dashboard = new THREE.Mesh(
            new THREE.PlaneGeometry(1.2*dashboardWidth, Math.hypot(dashboardHeight, 0.2*dashboardLength)),
            materials.dashboard
        );
        dashboard.rotation.set(Math.atan2(0.2*dashboardLength, dashboardHeight), Math.PI, 0);
        dashboard.position.set(0, dashboardHeight/2, -0.65*dashboardLength-1e-3);
        dashboardBase.add(dashboard);

        const seat = new THREE.Group();
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 1), materials.seat);
        const backrest = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 1), materials.seat);
        backrest.position.set(0, 0.5, -0.5);
        backrest.rotation.set(-Math.PI/2-Math.PI/16, 0, 0);
        seat.add(cushion).add(backrest);
        
        seat.position.set(0, 0, 2.2);
        this.object.add(seat);

        const backLandingGear = new THREE.Group();
        const frontLandingGear = new THREE.Group();

        const legSize = middleSize.x/3;
        const legY = -halfHeight-radius-legSize/4;
        const parallelepiped = parallelepipedGeometry(legSize, 2*legSize, legSize, 0, -1);

        const frontLeg = new THREE.Mesh(parallelepiped, materials.legs);
        frontLeg.position.set(0, legY, backZ+backLength+middleSize.z);

        const leftBackLeg = frontLeg.clone();
        leftBackLeg.position.set(middleSize.x/3, legY, backZ+backLength*0.2);
        leftBackLeg.rotation.set(0, Math.PI/2, 0);

        const rightBackLeg = frontLeg.clone();
        rightBackLeg.position.set(-middleSize.x/3, legY, backZ+backLength*0.2);
        rightBackLeg.rotation.set(0, -Math.PI/2, 0);
        
        backLandingGear.add(leftBackLeg).add(rightBackLeg);
        frontLandingGear.add(frontLeg);
        this.object.add(backLandingGear).add(frontLandingGear);

        this.backLandingGear = backLandingGear;
        this.frontLandingGear = frontLandingGear;
    }

    animateLandingGear(t) {

        t = clamp(t, 0, 1);
        t = 3*t**2 - 2*t**3

        this.backLandingGear.scale.lerpVectors(new THREE.Vector3(1,1,1), new THREE.Vector3(0.25, 1e-4, 1), t);
        this.frontLandingGear.scale.lerpVectors(new THREE.Vector3(1,1,1), new THREE.Vector3(1, 1e-4, 0.25), t);
        this.backLandingGear.position.y = -1e-3*t;
        this.frontLandingGear.position.y = -1e-3*t;
    }
}

function createGeometry(backLength, middleSize) {

    middleSize = middleSize.clone();
    middleSize.x /= 2;
    middleSize.y /= 2;
    
    const backShape = new THREE.Shape()
        .moveTo(-middleSize.x, middleSize.y)
        .lineTo(-middleSize.x, -middleSize.y)
        .absarc(0, -middleSize.y, middleSize.x, Math.PI, 0, false)
        .lineTo(middleSize.x, middleSize.y);

    const backFinalShape = new THREE.Shape()
        .moveTo(-middleSize.x, middleSize.y)
        .lineTo(-middleSize.x, -middleSize.y)
        .absarc(0, -middleSize.y, middleSize.x, Math.PI, 0, false)
        .lineTo(middleSize.x, middleSize.y);

    const topShape = new THREE.Shape()
        .moveTo(middleSize.x, middleSize.y)
        .absarc(0, middleSize.y, middleSize.x, 0, Math.PI, false)
        .closePath();
    
    const func1 = getBackSamplingFunction(backShape, backFinalShape, backLength);
    const func2 = getMiddleSamplingFunction(middleSize);
    
    const back = new ParametricGeometry(func1, 64, 64);
    const top = new THREE.CylinderGeometry(middleSize.x, middleSize.x, backLength, 64, 64, true, Math.PI/2, Math.PI);
    top.rotateX(Math.PI/2);
    top.translate(0, middleSize.y, backLength/2);
    const middleTop = new ParametricGeometry(getMiddleSamplingFunction(middleSize, true), 1, 64);
    const middle = new ParametricGeometry(func2, 64, 64);

    middleTop.translate(0, 0, backLength);
    middle.translate(0, 0, backLength);

    const backCoverBottom = new THREE.ShapeGeometry(new THREE.Shape(
        Array.from({ length: 65 }, (_, i) => backShape.getPointAt(i/64))
    ));
    backCoverBottom.rotateY(Math.PI);
    const backCoverTop = new THREE.ShapeGeometry(topShape, 32);
    backCoverTop.rotateY(Math.PI);
    const middleCoverBottom = new THREE.ShapeGeometry(new THREE.Shape(
        Array.from({ length: 65 }, (_, i) => backFinalShape.getPointAt(i/64))
    ));
    middleCoverBottom.translate(0, 0, backLength);
    const middleCoverTop = new THREE.ShapeGeometry(topShape, 32);
    middleCoverTop.translate(0, 0, backLength);
    const frontCover = new THREE.CircleGeometry(middleSize.x, 32, 0, Math.PI);
    frontCover.rotateY(Math.PI);
    frontCover.rotateX(Math.PI/2);
    frontCover.translate(0, 0, backLength + middleSize.z)

    const frontMiddle = new THREE.CylinderGeometry(middleSize.x, middleSize.x, middleSize.y, 64, 16, true, -Math.PI/2, Math.PI);
    frontMiddle.translate(0, -middleSize.y/2, backLength + middleSize.z);

    const frontBottom = new THREE.SphereGeometry(middleSize.x, 64, 64, 0, Math.PI, 0, Math.PI/2);
    frontBottom.rotateX(Math.PI/2);
    frontBottom.translate(0, -middleSize.y, backLength + middleSize.z);

    const bottom = BufferGeometryUtils.mergeGeometries([back, middle, frontMiddle, frontBottom]);
    const inside = BufferGeometryUtils.mergeGeometries([middleTop, frontCover]);
    bottom.translate(0, 0, -(backLength+middleSize.z+middleSize.x)/2);
    top.translate(0, 0, -(backLength+middleSize.z+middleSize.x)/2);
    inside.translate(0, 0, -(backLength+middleSize.z+middleSize.x)/2);
    backCoverBottom.translate(0, 0, -(backLength+middleSize.z+middleSize.x)/2);
    backCoverTop.translate(0, 0, -(backLength+middleSize.z+middleSize.x)/2);
    middleCoverBottom.translate(0, 0, -(backLength+middleSize.z+middleSize.x)/2);
    middleCoverTop.translate(0, 0, -(backLength+middleSize.z+middleSize.x)/2);
    return { bottom, top, inside, backCoverBottom, backCoverTop, middleCoverBottom, middleCoverTop };
}

function getBackSamplingFunction(backShape, backFinalShape, backLength) {

    return function(u,v,target) {
        const shapePos = backShape.getPointAt(u).lerp(backFinalShape.getPointAt(u), v);
        target.set(shapePos.x, shapePos.y, v*backLength);
    }
}

function getMiddleSamplingFunction(middleSize, top = false) {

    const middleShape = new THREE.Shape()
        .moveTo(middleSize.x, 0)
        .lineTo(-middleSize.x, 0)
        .lineTo(-middleSize.x, -middleSize.y)
        .absarc(0, -middleSize.y, middleSize.x, Math.PI, 0, false)
        .lineTo(middleSize.x, 0)
        .closePath();

    const corner = middleShape.curves[0].getLength()/middleShape.getLength();
    return function(u,v,target) {
        const shapePos = middleShape.getPoint(top ? u*corner : corner+u*(1-corner));
        target.set(shapePos.x, shapePos.y, v*middleSize.z)
    }
}

function getWindshield(middleSize, material) {

    middleSize = middleSize.clone();
    middleSize.x /= 2;
    middleSize.y /= 2;

    return new THREE.Mesh(winshieldGeometry(middleSize), material);
}

function winshieldGeometry(middleSize) {

    const func = getWindshieldSamplingFunction(middleSize);
    return new ParametricGeometry(func, 64, middleSize.y > 0 ? 33 : 32);
}

function getWindshieldSamplingFunction(middleSize) {

    const shape = new THREE.Shape()
        .moveTo(middleSize.x, 0)
        .lineTo(middleSize.x, middleSize.z)
        .absarc(0, middleSize.z, middleSize.x, 0, Math.PI, false)
        .lineTo(-middleSize.x, 0);

    const straightThreshold = middleSize.y > 0 ? 1/33 : 0;

    return function(u,v,target) {

        v = 1-v;
        const shapePos = shape.getPointAt(u);

        if (straightThreshold > 0 && v <= straightThreshold) {
            target.set(shapePos.x, middleSize.y*v/straightThreshold, shapePos.y);
        } else {
            const angle = (v-straightThreshold)/(1-straightThreshold)*Math.PI/2;
            const y = middleSize.y+middleSize.x*Math.sin(angle);
            shapePos.multiplyScalar(Math.max(Math.cos(angle), 1e-9));
            target.set(shapePos.x, y, shapePos.y);
        }
    }
}

function parallelepipedGeometry(x, y, z, shearX, shearZ) {
    
    const geometry = new THREE.BoxGeometry(x, y, z);
    const positions = geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        const z = positions.getZ(i);

        positions.setXYZ(i, x+y*shearX, y, z+y*shearZ);
    }

    positions.needsUpdate = true;
    geometry.computeVertexNormals();

    return geometry;
}

function getStabilizerGeometry(width, length, height, slope) {

    const profile = new THREE.Shape()
        .moveTo(-length/2, width/2)
        .quadraticCurveTo(0, width/2, length/2, 0)
        .quadraticCurveTo(0, -width/2, -length/2, -width/2)
        .lineTo(-length/2, width/2)
        .closePath();

    const surface = new ParametricGeometry((u, v, target) => {
        const point = profile.getPointAt(u);
        const y = v*height;
        target.set(-point.y*(1-v), y, point.x-y*slope);
    }, 100, 50);

    const cover = new THREE.ShapeGeometry(profile, 100)
        .rotateX(Math.PI/2)
        .rotateY(-Math.PI/2);
    return BufferGeometryUtils.mergeGeometries([surface, cover]);
}

function getDashboardGeometry(width, height, length) {

    const geometry = new ConvexGeometry([
        new THREE.Vector3(width, 0, -0.75*length),
        new THREE.Vector3(-width, 0, -0.75*length),
        new THREE.Vector3(0.6*width, height, -0.55*length),
        new THREE.Vector3(-0.6*width, height, -0.55*length),
        new THREE.Vector3(0.5*width, 0, 0.75*length),
        new THREE.Vector3(-0.5*width, 0, 0.75*length),
    ]);

    const positions = geometry.attributes.position;
    const normals = geometry.attributes.normal;
    const uvs = [];
    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i)/(2*width)+0.5;
        const y = positions.getY(i)/height;
        const z = positions.getZ(i)/(1.5*length)+0.5;
        const nx = Math.abs(normals.getX(i));
        const ny = Math.abs(normals.getY(i));
        const nz = Math.abs(normals.getZ(i));
        if (nx < 1e-6 && normals.getZ(i) < 0) uvs.push(2*x, 0.5*y);
        else if (nx > ny && nx > nz) uvs.push(z, y);
        else if (ny > nz) uvs.push(x, z);
        else uvs.push(x, y);
    }
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

    return geometry;
}
