import * as THREE from 'three';

export function buildHangar() {

    const hangar = new THREE.Group();

    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x3f3f3f,
        metalness: 1
    })
    const wallMat = new THREE.MeshStandardMaterial({
        color: 0x5f5f5f,
        metalness: 1
    })

    const floor = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 60), floorMat);
    floor.position.setY(-0.5);
    hangar.add(floor);

    const wall1 = new THREE.Mesh(new THREE.BoxGeometry(60, 40, 1), wallMat);
    wall1.position.set(0, 20, -30.5);
    hangar.add(wall1);

    const wall2 = new THREE.Mesh(new THREE.BoxGeometry(1, 40, 60), wallMat);
    const wall3 = wall2.clone();
    wall2.position.set(-30.5, 20, 0);
    wall3.position.set(30.5, 20, 0);
    hangar.add(wall2).add(wall3);

    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(10, 40, 1), wallMat);
    frontLeft.position.set(-25, 20, 30.5);
    const frontRight = frontLeft.clone();
    frontRight.position.setX(25);
    hangar.add(frontLeft).add(frontRight);

    const roof = floor.clone();
    roof.position.setY(40.5);
    hangar.add(roof);

    const lightMat = new THREE.MeshStandardMaterial({
        color: 0x000000,
        emissive: 0xafffff
    })

    const lightBar1 = new THREE.Mesh(new THREE.BoxGeometry(40, 1, 3), lightMat);
    roof.add(lightBar1);
    lightBar1.position.set(0, -1, -20);
    const areaLight = new THREE.RectAreaLight(0xafffff, 50, 40, 3);
    areaLight.rotateX(-Math.PI/2);
    lightBar1.add(areaLight);

    const lightBar2 = lightBar1.clone()
    lightBar2.position.setZ(20);
    roof.add(lightBar2);

    const platform = new THREE.Mesh(new THREE.BoxGeometry(20, 1, 20), wallMat);
    platform.position.setY(1);
    floor.add(platform);

    return hangar;
}