import * as THREE from 'three';

export class Piece {

    /**
     * @param {{point: THREE.Vector3, direction: THREE.Vector3}} attachment
     * @param {{point: THREE.Vector3, direction: THREE.Vector3, grip: number, retreatMotion?: THREE.Vector3}} grabbing
     * Retreat motion uses the grabbing helper's axes (+Z follows direction), in scene units.
     * @param {Map<string, {point: THREE.Vector3, direction: THREE.Vector3, waypoints?: THREE.Vector3[]}>} attachmentPorts
     * Waypoints are offsets from the port point, in this piece's local coordinates.
     */
    constructor(attachment, grabbing, attachmentPorts = new Map()) {
        this.object = new THREE.Group();
        this.attachment = attachment;
        this.grabbing = grabbing;
        this.attachmentPorts = attachmentPorts;
    }

    /**
     * World-space claw pose for grabbing this piece once it is attached.
     * Direction is the world-space direction the claw's local -Y must face.
     * @returns {{position: THREE.Vector3, direction: THREE.Vector3, grip: number}}
     */
    getAttachedGrab(piece, port, offset) {
        if (!this.grabbing) {
            throw new Error('This piece has no grabbing point.');
        }

        const { matrix } = this.#getAttachmentTransform(piece, port, offset);
        const position = this.grabbing.point.clone().applyMatrix4(matrix);
        const direction = this.grabbing.direction.clone().transformDirection(matrix);

        return { position, direction, grip: this.grabbing.grip };
    }

    get scene() {
        let root = this.object;
        while (root.parent) root = root.parent;
        return root.isScene ? root : null;
    }

    getGrab() {
        if (!this.grabbing) {
            throw new Error('This piece has no grabbing point.');
        }

        const position = this.object.localToWorld(this.grabbing.point.clone());
        const direction = this.grabbing.direction.clone().transformDirection(this.object.matrixWorld);
        return { position, direction, grip: this.grabbing.grip };
    }

    getRetreatPosition() {
        const { position } = this.getGrab();
        const motion = this.grabbing.retreatMotion ?? new THREE.Vector3();
        const frame = new THREE.Matrix4().lookAt(this.grabbing.direction, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
        const offset = motion.clone().applyMatrix4(frame)
            .transformDirection(this.object.matrixWorld).multiplyScalar(motion.length());
        return position.add(offset);
    }

    /**
     * World-space object pose at the named port, without moving this piece.
     * Preserves this piece's current world-space scale.
     * Rotation is an Euler. Directions alone leave roll unspecified, so
     * align relative to the destination's unscaled orientation.
     * @returns {{position: THREE.Vector3, rotation: THREE.Euler}}
     */
    getAttachedPosition(piece, port, offset) {
        const { position, rotation } = this.#getAttachmentTransform(piece, port, offset);
        return { position, rotation };
    }

    /** Attach at the desired pose, preserving this object's world-space scale. */
    attachTo(piece, port) {
        for (let parent = piece.object; parent; parent = parent.parent) {
            if (parent === this.object) {
                throw new Error('Cannot attach a piece to itself or one of its descendants.');
            }
        }

        const { position, rotation, scale } = this.#getAttachmentTransform(piece, port);

        // Set the desired world pose without a parent, then preserve it on attach.
        this.object.removeFromParent();
        this.object.position.copy(position);
        this.object.rotation.copy(rotation);
        this.object.scale.copy(scale);
        piece.object.attach(this.object);
        return this;
    }

    #getAttachmentTransform(piece, port, portOffset = new THREE.Vector3()) {
        const destination = piece.attachmentPorts.get(port);
        if (!destination) {
            throw new Error(`Unknown attachment port: ${port}`);
        }
        if (!this.attachment) {
            throw new Error('This piece has no attachment point.');
        }

        const scale = this.object.getWorldScale(new THREE.Vector3());
        piece.object.updateWorldMatrix(true, false);

        const parentRotation = getRotationMatrix(piece.object.matrixWorld);
        const direction = this.attachment.direction.clone().multiply(scale).transformDirection(parentRotation);
        const targetDirection = destination.direction.clone().transformDirection(piece.object.matrixWorld);
        const axis = new THREE.Vector3().crossVectors(direction, targetDirection);
        const angle = Math.atan2(axis.length(), direction.dot(targetDirection));
        if (axis.lengthSq() < 1e-20) {
            const reference = Math.abs(direction.x) < 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
            axis.crossVectors(direction, reference);
        }
        const rotationMatrix = new THREE.Matrix4().makeRotationAxis(axis.normalize(), angle);
        rotationMatrix.multiply(parentRotation);
        const rotation = new THREE.Euler().setFromRotationMatrix(rotationMatrix, this.object.rotation.order);
        const offset = this.attachment.point.clone().multiply(scale).applyMatrix4(rotationMatrix);
        const position = destination.point.clone().add(portOffset).applyMatrix4(piece.object.matrixWorld).sub(offset);

        const matrix = rotationMatrix.scale(scale).setPosition(position);
        return { position, rotation, scale, matrix };
    }

    addAttachHelpers() {
        if (this.addedHelpers) return;
        for (const port of this.attachmentPorts.values()) {
            const helper = new THREE.AxesHelper(1);
            helper.lookAt(port.direction);
            helper.position.set(port.point.x, port.point.y, port.point.z);
            this.object.add(helper);
        }
        this.addedHelpers = true;
    }

    addGrabHelper() {
        if (this.grabHelperAdded) return;
        const axes = new THREE.AxesHelper(1);
        axes.lookAt(this.grabbing.direction);
        axes.position.copy(this.grabbing.point);
        this.object.add(axes);
    }
}

function getRotationMatrix(matrix) {
    const rotation = new THREE.Matrix4().extractRotation(matrix);
    if (matrix.determinant() < 0) rotation.scale(new THREE.Vector3(-1, 1, 1));
    return rotation;
}
