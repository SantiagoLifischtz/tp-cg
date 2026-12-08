import * as THREE from 'three';
import * as dat from 'dat.gui';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createPiece, defaultPieceParameters, pieceDefinitions, wingParameters } from './pieces/catalog.js';

const params = { piece: 'fuselage', attachmentPoints: false, grabbingPoints: false, ...defaultPieceParameters };
const material = new THREE.MeshPhongMaterial({ color: 0xbfbfbf, specular: 0x3f3f3f, side: THREE.DoubleSide });
const materials = Object.fromEntries([
    'base', 'cover', 'light', 'barrel', 'bottom', 'top', 'inside', 'coverBottom', 'coverTop',
    'windshield', 'dashboardBase', 'dashboard', 'stabilizer', 'legs',
].map(name => [name, material]));

const container = document.getElementById('container3D');
const renderer = new THREE.WebGLRenderer({ antialias: true });
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x303030);
scene.add(new THREE.AxesHelper(10));
scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2));
const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(5, 10, 8);
scene.add(light);

const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
const controls = new OrbitControls(camera, renderer.domElement);
const gui = new dat.GUI();
let piece, parameterController, attachmentMarkers, grabbingMarkers;

function disposePiece() {
    if (!piece) return;
    scene.remove(piece.object);
    const geometries = new Set();
    const pieceMaterials = new Set();
    piece.object.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) {
            const list = Array.isArray(object.material) ? object.material : [object.material];
            list.forEach(value => pieceMaterials.add(value));
        }
    });
    geometries.forEach(geometry => geometry.dispose());
    pieceMaterials.forEach(value => {
        if (value !== material) value.dispose();
    });
}

function applySolidMaterial(object) {
    const replaced = new Set();
    object.traverse(child => {
        if (!child.isMesh) return;
        const list = Array.isArray(child.material) ? child.material : [child.material];
        list.forEach(value => value !== material && replaced.add(value));
        child.material = material;
    });
    replaced.forEach(value => value.dispose());
}

function createAttachmentMarkers(object) {
    const markers = new THREE.Group();
    const points = [
        ...(object.attachment ? [object.attachment] : []),
        ...object.attachmentPorts.values(),
    ];
    for (const { point, direction } of points) {
        const helper = new THREE.AxesHelper(1);
        helper.lookAt(direction);
        helper.position.copy(point);
        markers.add(helper);
    }
    return markers;
}

function createGrabbingMarkers(object) {
    const markers = new THREE.Group();
    if (object.grabbing) {
        const helper = new THREE.AxesHelper(1);
        helper.lookAt(object.grabbing.direction);
        helper.position.copy(object.grabbing.point);
        markers.add(helper);
    }
    return markers;
}

function buildPiece(fitCamera = false) {
    disposePiece();
    piece = createPiece(params.piece, materials, params);
    applySolidMaterial(piece.object);
    const bounds = new THREE.Box3().setFromObject(piece.object, true);
    piece.object.position.sub(bounds.getCenter(new THREE.Vector3()));
    attachmentMarkers = createAttachmentMarkers(piece);
    attachmentMarkers.visible = params.attachmentPoints;
    grabbingMarkers = createGrabbingMarkers(piece);
    grabbingMarkers.visible = params.grabbingPoints;
    piece.object.add(attachmentMarkers, grabbingMarkers);
    scene.add(piece.object);
    if (fitCamera) framePiece();
}

function framePiece() {
    const bounds = new THREE.Box3().setFromObject(piece.object, true);
    const radius = bounds.getBoundingSphere(new THREE.Sphere()).radius;
    const halfFov = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.min(1, camera.aspect));
    const distance = 1.2*radius/Math.sin(halfFov);
    controls.target.set(0, 0, 0);
    camera.position.set(1, 0.7, 1).normalize().multiplyScalar(distance);
    camera.near = distance/100;
    camera.far = distance*100;
    camera.updateProjectionMatrix();
    controls.update();
}

function selectPiece() {
    if (parameterController) {
        gui.remove(parameterController);
        parameterController = null;
    }
    const parameter = wingParameters[params.piece];
    if (parameter) {
        const { name, min, max, step } = parameter;
        parameterController = gui.add(params, name, min, max, step).onChange(() => buildPiece());
    }
    buildPiece(true);
}

const choices = Object.fromEntries(Object.entries(pieceDefinitions).map(([type, definition]) => [definition.name, type]));
gui.add(params, 'piece', choices).name('Piece').onChange(selectPiece);
gui.add(material, 'wireframe').name('Wireframe');
gui.add(params, 'attachmentPoints').name('Attachment points').onChange(value => attachmentMarkers.visible = value);
gui.add(params, 'grabbingPoints').name('Grabbing points').onChange(value => grabbingMarkers.visible = value);
gui.add({ app: () => window.location.href = 'app.html' }, 'app').name('Main app');

function onResize() {
    camera.aspect = container.offsetWidth/container.offsetHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.offsetWidth, container.offsetHeight);
}

function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}

window.addEventListener('resize', onResize);
onResize();
selectPiece();
animate();
