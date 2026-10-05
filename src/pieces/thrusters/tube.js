import * as THREE from 'three';

export function buildTubeThruster(length, backRadius, middleRadius, frontRadius, width) {

    const shape = new THREE.Shape()
        .moveTo(frontRadius, length)
        .quadraticCurveTo(middleRadius, length, middleRadius, 0)
        .quadraticCurveTo(middleRadius, -length, backRadius, -length)
        .lineTo(backRadius+width, -length)
        .quadraticCurveTo(middleRadius+width, -length, middleRadius+width, 0)
        .quadraticCurveTo(middleRadius+width, length, frontRadius+width, length)
        .lineTo(frontRadius, length)

    const geometry = new THREE.LatheGeometry(shape.extractPoints(30).shape, 50);
    geometry.rotateX(Math.PI/2);
    return geometry;
}

export function getTubeThruster(material) {
    const geometry = buildTubeThruster(4, 2, 1.5, 1, 0.5);
    
    const thruster = new THREE.Group();

    const tube = new THREE.Mesh(geometry, material);
    const connector = new THREE.Mesh(new THREE.BoxGeometry(1, 4, 3), material);
    connector.position.setY(2);
    tube.position.setY(5.75)
    thruster.add(tube);
    thruster.add(connector);
    
    const lightMaterial = new THREE.MeshStandardMaterial({
        color: 0x000000,
        emissive: 0xbfffff,
        emissiveIntensity: 1,
        side: THREE.DoubleSide
    });
    const lightCircle = new THREE.Mesh(new THREE.CircleGeometry(1.5), lightMaterial)
    tube.add(lightCircle);

    return thruster;
}