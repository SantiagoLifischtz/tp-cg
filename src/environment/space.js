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

export function getSun(radius) {

    const geometry = new THREE.SphereGeometry(radius);
    const material = new THREE.MeshBasicMaterial({
        color: 0xffff00
    })
    const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: Textures.glow,
            color: 0xffaa33,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthTest: true,
            depthWrite: false,
            opacity: 1,
        })
    );

    glow.scale.set(15*radius, 15*radius, 1);

    const sun = new THREE.Mesh(geometry, material);
    sun.add(glow);

    glow.renderOrder = 0;
    glow.material.depthWrite = false;

    sun.renderOrder = 1;
    sun.material.transparent = true;
    sun.material.opacity = 1;
    sun.material.depthWrite = true;

    return sun;
}