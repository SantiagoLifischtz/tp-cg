import { SRGBColorSpace, TextureLoader } from "three";

class TextureManager {

    constructor() {
        
        const loader = new TextureLoader();

        this.dashboard = loader.load('textures/dashboard.png');
        this.dashboard.colorSpace = SRGBColorSpace;
    }
}

export const Textures = new TextureManager();