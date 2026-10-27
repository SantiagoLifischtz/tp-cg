import * as THREE from 'three';

export class Piece {

    /**
     * @param {{point: THREE.Vector3, direction: THREE.Vector3}} attachment
     * @param {{point: THREE.Vector3, direction: THREE.Vector3, grip: number}} grabbing
     * @param {Map<string, {point: THREE.Vector3, direction: THREE.Vector3}>} attachmentPorts
     */
    constructor(attachment, grabbing, attachmentPorts = new Map()) {
        this.object = new THREE.Group();
        this.attachment = attachment;
        this.grabbing = grabbing;
        this.attachmentPorts = attachmentPorts;
    }
}
