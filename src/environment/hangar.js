import * as THREE from 'three';
import { Textures } from '../textures';


export function buildHangar(transparent = true) {

    const hangar = new THREE.Group();
    const lightObjects = { sideLights: [], roofLights: [], frontSpotLight: [], backSpotLight: [], floorLights: [] };

    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x4f4f4f,
        transparent: transparent,
        opacity: 0.2,
        map: Textures.tiles,
        normalMap: Textures.tilesNormals
    })
    const ceilingMat = new THREE.MeshStandardMaterial({
        color: 0x3f3f3f,
        transparent: transparent,
        opacity: 0.2
    })
    const wallMat = new THREE.MeshStandardMaterial({
        color: 0x5f5f5f,
        transparent: transparent,
        opacity: 0.2,
        map: Textures.crossBeams,
    })

    const blackMat = new THREE.MeshPhongMaterial({
        color: 0x000000,
        transparent: transparent,
        opacity: 0.2
    })

    const floor = new THREE.Mesh(new THREE.BoxGeometry(62, 1, 62), floorMat);
    floor.position.setY(-0.5);
    hangar.add(floor);

    const wall1 = new THREE.Mesh(new THREE.BoxGeometry(60, 26.5, 1), wallMat);
    wall1.position.set(0, 13.25, -30.5);
    hangar.add(wall1);

    const wall2 = new THREE.Mesh(new THREE.BoxGeometry(1, 26.5, 60), wallMat);
    const wall3 = wall2.clone();
    wall2.position.set(-30.5, 13.25, 0);
    wall3.position.set(30.5, 13.25, 0);
    hangar.add(wall2).add(wall3);

    const frontWallMat = wallMat.clone();
    frontWallMat.map = frontWallMat.map.clone();
    frontWallMat.map.repeat.set(1/3,1);

    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(10, 26.5, 1), frontWallMat);
    frontLeft.position.set(-25, 13.25, 30.5);
    const frontRight = frontLeft.clone();
    frontRight.position.setX(25);
    hangar.add(frontLeft).add(frontRight);

    const roof = floor.clone();
    roof.material = ceilingMat;
    roof.position.setY(27);
    hangar.add(roof);

    const exteriorMat = new THREE.MeshStandardMaterial({
        color: 0x000000,
        transparent: transparent,
        opacity: 0.2
    });
    for (const [size, position] of [
        [[62.4, 0.2, 62.4], [0, -1.1, 0]],
        [[62.4, 1, 62.4], [0, 28, 0]],
        [[0.2, 28.5, 62], [-31.1, 13.25, 0]],
        [[0.2, 28.5, 62], [31.1, 13.25, 0]],
        [[62.4, 28.5, 0.2], [0, 13.25, -31.1]],
        [[11.2, 28.5, 0.2], [-25.6, 13.25, 31.1]],
        [[11.2, 28.5, 0.2], [25.6, 13.25, 31.1]],
        [[40, 1, 0.2], [0, 27, 31.1]],
        [[40, 1, 0.2], [0, -0.5, 31.1]],
    ]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(...size), exteriorMat);
        panel.position.set(...position);
        hangar.add(panel);
    }

    const lightMat = new THREE.MeshStandardMaterial({
        color: 0x000000,
        emissive: 0xafffff
    })

    const lightBar1 = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 3), lightMat);
    roof.add(lightBar1);
    lightBar1.position.set(-28.5, -1, 0);
    lightBar1.rotation.set(0, Math.PI/2, 0);
    const areaLight = new THREE.RectAreaLight(0xafffff, 10, 60, 3);
    areaLight.rotateX(-Math.PI/2);
    lightBar1.add(areaLight);

    const lightBar2 = lightBar1.clone()
    lightBar2.position.setX(28.5);
    roof.add(lightBar2);
    lightObjects.sideLights.push(areaLight, ...lightBar2.children);

    const platformMat = new THREE.MeshStandardMaterial({
        color: 0x9f9f9f,
        map: Textures.scifiMetalComplex,
        normalMap: Textures.scifiMetalComplexNormals,
        transparent: transparent,
        opacity: 0.2
    });

    const platform = new THREE.Mesh(new THREE.BoxGeometry(20, 1, 20), platformMat);
    platform.position.setY(1);
    floor.add(platform);

    [-18, 0, 18].forEach((z) => {
        const roofLight = new THREE.PointLight(0xffffff, 30, 50);
        roofLight.position.set(-12, -1, z);
        const roofLight2 = roofLight.clone();
        roofLight2.position.setX(12);
        roof.add(roofLight).add(roofLight2);
        lightObjects.roofLights.push(roofLight, roofLight2);
    })

    const whiteLightMat = new THREE.MeshStandardMaterial({
        emissive: 0xffffff
    })

    const floorLightCube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), blackMat);
    const floorLightPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), whiteLightMat);
    floorLightPlane.rotateX(-Math.PI/2);
    floorLightPlane.position.setY(0.501);
    const floorLight = new THREE.RectAreaLight(0xffffff, 40, 0.75, 0.75);
    floorLight.rotateX(Math.PI/2);
    floorLight.position.setY(0.501);

    floorLightCube.add(floorLight);
    floorLightCube.add(floorLightPlane);

    const radius = 8.5;
    const tilt = Math.PI/6;
    const count = 8;
    for (let i = 0; i < count; i++) {
        
        const angle = Math.PI/2+i*2*Math.PI/count;
        const pos = new THREE.Vector2(Math.cos(angle), Math.sin(angle)).multiplyScalar(radius);

        const cube = i == 0 ? floorLightCube : floorLightCube.clone();
        cube.position.set(pos.y, 0.35, pos.x);
        cube.rotation.set(-tilt, angle, 0, 'YXZ');
        platform.add(cube);
        lightObjects.floorLights.push(...cube.children);
    }

    const ceilingLightBox = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 3), blackMat);
    const ceilingLightTilt = Math.PI/10;
    ceilingLightBox.position.set(0, -0.1, -12);
    ceilingLightBox.rotation.set(-ceilingLightTilt, 0, 0);
    
    const ceilingLightCircle = new THREE.Mesh(new THREE.CircleGeometry(1), whiteLightMat);
    ceilingLightCircle.rotateX(Math.PI/2);
    ceilingLightCircle.position.setY(-1.001);
    ceilingLightBox.add(ceilingLightCircle);

    const spotLight = new THREE.SpotLight(0xffffff, 2000, 50, Math.PI/6, 0.1);
    spotLight.castShadow = true;
    spotLight.shadow.mapSize.set(1024, 1024);
    spotLight.shadow.camera.near = 0.1;
    spotLight.shadow.camera.far = 50;
    spotLight.shadow.bias = -0.0001;
    spotLight.shadow.normalBias = 0.02;
    spotLight.position.setY(-1.01);
    spotLight.target.position.set(0,2,0);

    const spotLight2 = spotLight.clone();
    spotLight2.target.position.set(0,2,0);

    const ceilingLightBox2 = ceilingLightBox.clone();
    ceilingLightBox2.position.setZ(12);
    ceilingLightBox2.rotation.set(-ceilingLightTilt, Math.PI, 0, 'YXZ');

    ceilingLightBox.add(spotLight);
    ceilingLightBox2.add(spotLight2);

    roof.add(ceilingLightBox).add(ceilingLightBox2);
    lightObjects.frontSpotLight.push(...ceilingLightBox2.children);
    lightObjects.backSpotLight.push(...ceilingLightBox.children);

    const outsideMetal = new THREE.MeshPhongMaterial({
        color: 0x7f7f7f,
        specular: 0xffffff
    })
    
    const sideBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(1, 1, 80),
        outsideMetal
    )
    sideBeam.rotation.set(0, 0, Math.PI/2);
    sideBeam.position.set(71, 12, 0);

    const solarPanelMat = new THREE.MeshPhongMaterial({
        color: 0x10109f,
        specular: 0xffffff,
        shininess: 200,
        map: Textures.tiles,
        normalMap: Textures.tilesNormals
    })

    const solarPanel = new THREE.Mesh(
        new THREE.BoxGeometry(30, 30, 1),
        solarPanelMat
    )

    solarPanel.position.set(15.5, -24, 0);
    const solarPanel2 = solarPanel.clone();
    solarPanel2.position.setX(-15.5);

    const solarPanel3 = solarPanel.clone();
    solarPanel3.position.y += 32;
    const solarPanel4 = solarPanel2.clone();
    solarPanel4.position.y += 32;

    sideBeam.add(solarPanel).add(solarPanel2).add(solarPanel3).add(solarPanel4);
    sideBeam.rotateY(-Math.PI/12);

    const sideBeam2 = sideBeam.clone();
    sideBeam2.position.setX(-71);
    sideBeam2.rotateX(Math.PI);

    hangar.add(sideBeam).add(sideBeam2);


    hangar.lightGroups = {};
    for (const [name, objects] of Object.entries(lightObjects)) {
        const group = new THREE.Group();
        group.name = name;
        hangar.add(group);
        objects.forEach(object => group.attach(object));
        hangar.lightGroups[name] = group;
    }

    hangar.setTransparent = transparent => {
        for (const material of [floorMat, ceilingMat, wallMat, frontWallMat, blackMat, platformMat, exteriorMat]) {
            material.transparent = transparent;
            material.needsUpdate = true;
        }
    };

    return hangar;
}
