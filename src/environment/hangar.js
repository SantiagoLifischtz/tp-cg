import * as THREE from 'three';

const transparency = false;

export function buildHangar() {

    const hangar = new THREE.Group();

    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x3f3f3f,
        metalness: 1,
        transparent: transparency,
        opacity: 0.2
    })
    const wallMat = new THREE.MeshStandardMaterial({
        color: 0x5f5f5f,
        metalness: 1,
        transparent: transparency,
        opacity: 0.2
    })

    const floor = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 60), floorMat);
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

    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(10, 26.5, 1), wallMat);
    frontLeft.position.set(-25, 13.25, 30.5);
    const frontRight = frontLeft.clone();
    frontRight.position.setX(25);
    hangar.add(frontLeft).add(frontRight);

    const roof = floor.clone();
    roof.position.setY(27);
    hangar.add(roof);

    const lightMat = new THREE.MeshStandardMaterial({
        color: 0x000000,
        emissive: 0xafffff
    })

    const lightBar1 = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 3), lightMat);
    roof.add(lightBar1);
    lightBar1.position.set(-28.5, -1, 0);
    lightBar1.rotation.set(0, Math.PI/2, 0);
    const areaLight = new THREE.RectAreaLight(0xafffff, 50, 60, 3);
    areaLight.rotateX(-Math.PI/2);
    lightBar1.add(areaLight);

    const lightBar2 = lightBar1.clone()
    lightBar2.position.setX(28.5);
    roof.add(lightBar2);

    const platform = new THREE.Mesh(new THREE.BoxGeometry(20, 1, 20), wallMat);
    platform.position.setY(1);
    floor.add(platform);

    return hangar;
}