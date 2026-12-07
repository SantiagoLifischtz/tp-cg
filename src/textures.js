import { RepeatWrapping, SRGBColorSpace, TextureLoader } from "three";

class TextureManager {

    constructor() {
        
        const loader = new TextureLoader();
        loader.setPath('textures/')

        this.dashboard = loader.load('dashboard.png');
        this.dashboard.colorSpace = SRGBColorSpace;

        this.scifiMetal = loader.load('dashboard-base.png');
        this.scifiMetal.colorSpace = SRGBColorSpace;
        this.scifiMetal.wrapS = RepeatWrapping;
        this.scifiMetal.wrapT = RepeatWrapping;
        this.scifiMetal.repeat.set(2,2);

        this.scifiMetalNormals = loader.load('dashboard-base-normal.png');
        this.scifiMetalNormals.colorSpace = SRGBColorSpace;
        this.scifiMetalNormals.wrapS = RepeatWrapping;
        this.scifiMetalNormals.wrapT = RepeatWrapping;
        this.scifiMetalNormals.repeat.set(2,2);

        this.floor = loader.load('floor.png');
        this.floor.colorSpace = SRGBColorSpace;

        this.boltedMetal = loader.load('bolted-metal.png');
        this.boltedMetal.colorSpace = SRGBColorSpace;
        this.boltedMetal.wrapS = RepeatWrapping;
        this.boltedMetal.wrapT = RepeatWrapping;
        this.boltedMetal.repeat.set(2,2);

        this.boltedMetalNormals = loader.load('bolted-metal-normal.png');
        this.boltedMetalNormals.colorSpace = SRGBColorSpace;
        this.boltedMetalNormals.wrapS = RepeatWrapping;
        this.boltedMetalNormals.wrapT = RepeatWrapping;
        this.boltedMetalNormals.repeat.set(2,2);

        this.scifiMetalComplex = loader.load('sci-fi-metal.png');
        this.scifiMetalComplex.colorSpace = SRGBColorSpace;
    }
}

export const Textures = new TextureManager();