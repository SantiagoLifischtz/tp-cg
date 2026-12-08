import { CubeTexture, ImageLoader, LoadingManager, RepeatWrapping, SRGBColorSpace, TextureLoader } from "three";

class TextureManager {

    hangarEnvironment = null;

    constructor() {
        
        const manager = new LoadingManager();
        this.ready = new Promise(resolve => { manager.onLoad = resolve; });
        const loader = new TextureLoader(manager);
        loader.setPath('textures/');

        this.uvMap = loader.load('uv-map.png')
        this.uvMap.colorSpace = SRGBColorSpace;
        this.uvMap.wrapS = RepeatWrapping;
        this.uvMap.wrapT = RepeatWrapping;

        this.sky = new CubeTexture();
        this.sky.colorSpace = SRGBColorSpace;
        new ImageLoader(manager).setPath('textures/').load('sky-cubemap.png', image => {
            const size = image.width/3;
            const faces = [[2, 1], [0, 1], [1, 0], [1, 2], [1, 1], [1, 3]];
            this.sky.images = faces.map(([x, y], index) => {
                const canvas = document.createElement('canvas');
                canvas.width = canvas.height = size;
                const context = canvas.getContext('2d');
                if (index === 5) {
                    context.translate(size, size);
                    context.rotate(Math.PI);
                }
                context.drawImage(image, x*size, y*size, size, size, 0, 0, size, size);
                return canvas;
            });
            this.sky.needsUpdate = true;
        });

        this.dashboard = loader.load('dashboard.png');
        this.dashboard.colorSpace = SRGBColorSpace;

        this.scifiMetal = loader.load('sci-fi-metal.png');
        this.scifiMetal.colorSpace = SRGBColorSpace;
        this.scifiMetal.wrapS = RepeatWrapping;
        this.scifiMetal.wrapT = RepeatWrapping;
        this.scifiMetal.repeat.set(2,2);

        this.scifiMetalNormals = loader.load('sci-fi-metal-normal.png');
        this.scifiMetalNormals.wrapS = RepeatWrapping;
        this.scifiMetalNormals.wrapT = RepeatWrapping;
        this.scifiMetalNormals.repeat.set(2,2);

        this.tiles = loader.load('tiles.png');
        this.tiles.colorSpace = SRGBColorSpace;
        this.tiles.wrapS = RepeatWrapping;
        this.tiles.wrapT = RepeatWrapping;
        this.tiles.repeat.set(2,2);

        this.tilesNormals = loader.load('tiles-normal.png');
        this.tilesNormals.wrapS = RepeatWrapping;
        this.tilesNormals.wrapT = RepeatWrapping;
        this.tilesNormals.repeat.set(2,2);

        this.boltedMetal = loader.load('bolted-metal.png');
        this.boltedMetal.colorSpace = SRGBColorSpace;
        this.boltedMetal.wrapS = RepeatWrapping;
        this.boltedMetal.wrapT = RepeatWrapping;
        this.boltedMetal.repeat.set(2,2);

        this.boltedMetalNormals = loader.load('bolted-metal-normal.png');
        this.boltedMetalNormals.wrapS = RepeatWrapping;
        this.boltedMetalNormals.wrapT = RepeatWrapping;
        this.boltedMetalNormals.repeat.set(2,2);

        this.scifiMetalComplex = loader.load('sci-fi-complex.png');
        this.scifiMetalComplex.colorSpace = SRGBColorSpace;
        this.scifiMetalComplex.wrapS = RepeatWrapping;
        this.scifiMetalComplex.wrapT = RepeatWrapping;

        this.scifiMetalComplexNormals = loader.load('sci-fi-complex-normal.png');
        this.scifiMetalComplexNormals.wrapS = RepeatWrapping;
        this.scifiMetalComplexNormals.wrapT = RepeatWrapping;

        this.crossBeams = loader.load('metal-cross-beams.png');
        this.crossBeams.colorSpace = SRGBColorSpace;
        this.crossBeams.wrapS = RepeatWrapping;
        this.crossBeams.wrapT = RepeatWrapping;
        this.crossBeams.repeat.set(5/3,1);

        this.crossBeamsNormals = loader.load('metal-cross-beams-normal.png');
        this.crossBeamsNormals.wrapS = RepeatWrapping;
        this.crossBeamsNormals.wrapT = RepeatWrapping;
        this.crossBeamsNormals.repeat.set(5/3,1);

        this.earth = loader.load('earth.png');
        this.earth.colorSpace = SRGBColorSpace;

        this.earthNormals = loader.load('earth-normal.png');

        this.glow = loader.load('radial-gradient.png');
        this.glow.colorSpace = SRGBColorSpace;

        this.blackWhiteStripes = loader.load('black-white-stripes.png');
        this.blackWhiteStripes.colorSpace = SRGBColorSpace;

        this.singleStripe = loader.load('single-stripe.png');
        this.singleStripe.colorSpace = SRGBColorSpace;
        this.singleStripe.wrapS = RepeatWrapping;
        this.singleStripe.wrapT = RepeatWrapping;
        this.singleStripe.repeat.set(1, 0.5);
        this.singleStripe.offset.y += 10;

        this.fuselageTop = loader.load('fuselage-top.png');
        this.fuselageTop.colorSpace = SRGBColorSpace;

        this.whiteBlackBorders = loader.load('white-black-borders.png');
        this.whiteBlackBorders.colorSpace = SRGBColorSpace;

        this.square = loader.load('square.png');
        this.square.colorSpace = SRGBColorSpace;

        this.camo = loader.load('camo.png');
        this.camo.wrapS = RepeatWrapping;
        this.camo.wrapT = RepeatWrapping;
        this.camo.colorSpace = SRGBColorSpace;
        this.camo.repeat.set(2,2);

        this.roughNormals = loader.load('generic-rough-normal.png');
        this.roughNormals.wrapS = RepeatWrapping;
        this.roughNormals.wrapT = RepeatWrapping;
        this.roughNormals.repeat.set(4,4);

        this.zoomedInRough = this.roughNormals.clone();
        this.zoomedInRough.repeat.set(0.5,0.5);

        this.metalBox = loader.load('metal-box.png');
        this.metalBox.colorSpace = SRGBColorSpace;

        this.moon = loader.load('moon.png');
        this.moon.colorSpace = SRGBColorSpace;

        this.moonNormals = loader.load('moon-normal.png');

        this.fabricNormals = loader.load('fabric-normal.png');
        this.fabricNormals.repeat.set(0.5, 0.5);

        this.stabilizer = loader.load('stabilizer.png');
        this.stabilizer.colorSpace = SRGBColorSpace;
    }
}

export const Textures = new TextureManager();
