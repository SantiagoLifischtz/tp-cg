import * as THREE from 'three';
import { Textures } from '../textures';

export function getEarth(radius) {

    const geometry = new THREE.SphereGeometry(radius);
    const material = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        map: Textures.earth,
        normalMap: Textures.earthNormals
    })

    return new THREE.Mesh(geometry, material);
}