import * as THREE from 'three';
import { Textures } from '../textures';

export function getEarth(radius) {

    const geometry = new THREE.SphereGeometry(radius, 128, 64);
    const material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: Textures.earth,
        normalMap: Textures.earthNormals
    })

    return new THREE.Mesh(geometry, material);
}

export function getMoon(radius) {

    const geometry = new THREE.SphereGeometry(radius, 64, 32);
    const material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: Textures.moon,
        normalMap: Textures.moonNormals
    })

    return new THREE.Mesh(geometry, material);
}