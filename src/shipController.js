
const topSpeed = 50;
const accel = 10;

const angularTopSpeed = Math.PI;
const angularAccel = Math.PI;

const deaccelFactor = 0.75;

const deaccel = accel * deaccelFactor;
const angularDeaccel = angularAccel * deaccelFactor;

const zeroTolerance = 1e-5;

export class ShipController {

    /** @param {import('./pieces/fuselage.js').Fuselage} fuselage */
    constructor(fuselage) {
        this.fuselage = fuselage;

        this.speed = 0;
        this.pitchSpeed = 0;
        this.rollSpeed = 0;
    }

    /**
     * Called every frame, including when controls are off.
     * @param {number} delta Elapsed seconds.
     * @param {{w: boolean, a: boolean, s: boolean, d: boolean, leftAlt: boolean, shift: boolean, leftClick: boolean}} inputs Held inputs this frame.
     * @param {boolean} controlsOff Ignore pilot inputs when true; physics can still advance.
     */
    update(delta, inputs, controlsOff) {

        let inputting = false;

        if (!controlsOff) {

            inputting = inputs.leftAlt || inputs.shift || inputs.s || inputs.w || inputs.a || inputs.d;
            
            if (inputs.leftAlt) {
                this.speed += accel * delta;
            }
            if (inputs.shift) {
                this.speed -= accel * delta;
            }

            if (inputs.w) {
                this.pitchSpeed += angularAccel * delta;
            }
            if (inputs.s) {
                this.pitchSpeed -= angularAccel * delta;
            }

            if (inputs.d) {
                this.rollSpeed += angularAccel * delta;
            }
            if (inputs.a) {
                this.rollSpeed -= angularAccel * delta;
            }

            this.fuselage.weapons.forEach(w => w.setActive(inputs.leftClick));
        }
        else {
            this.fuselage.weapons.forEach(w => w.setActive(false));
        }

        this.physicsStep(delta, inputting);
    }

    physicsStep(delta, inputting) {

        if (Math.abs(this.speed) >= topSpeed) this.speed = topSpeed * Math.sign(this.speed);
        if (Math.abs(this.pitchSpeed) >= angularTopSpeed) this.pitchSpeed = angularTopSpeed * Math.sign(this.pitchSpeed);
        if (Math.abs(this.rollSpeed) >= angularTopSpeed) this.rollSpeed = angularTopSpeed * Math.sign(this.rollSpeed);

        this.fuselage.object.rotateX(this.pitchSpeed * delta);
        this.fuselage.object.rotateZ(this.rollSpeed * delta);

        this.fuselage.object.translateZ(this.speed * delta);

        if (!inputting) {
            this.speed -= Math.sign(this.speed) * deaccel * delta;
            this.pitchSpeed -= Math.sign(this.pitchSpeed) * angularDeaccel * delta;
            this.rollSpeed -= Math.sign(this.rollSpeed) * angularDeaccel * delta;
        }

        if (Math.abs(this.speed) <= zeroTolerance) this.speed = 0;
        if (Math.abs(this.pitchSpeed) <= zeroTolerance) this.pitchSpeed = 0;
        if (Math.abs(this.rollSpeed) <= zeroTolerance) this.rollSpeed = 0;
    }
}
