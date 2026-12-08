export class ShipController {

    /** @param {import('./pieces/fuselage.js').Fuselage} fuselage */
    constructor(fuselage) {
        this.fuselage = fuselage;
    }

    /**
     * Called every frame, including when controls are off.
     * @param {number} delta Elapsed seconds.
     * @param {{w: boolean, a: boolean, s: boolean, d: boolean, leftCtrl: boolean, shift: boolean, leftClick: boolean}} inputs Held inputs this frame.
     * @param {boolean} controlsOff Ignore pilot inputs when true; physics can still advance.
     */
    update(delta, inputs, controlsOff) {

        if (controlsOff) return;
    }
}
