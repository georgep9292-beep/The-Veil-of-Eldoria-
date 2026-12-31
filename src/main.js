import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';

import { Player } from './player.js';
import { GameCamera } from './camera.js';
import { GameControls } from './controls.js';
import { CollisionSystem } from './collision.js';
import { GameWorld } from './world.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aafbd);
scene.fog = new THREE.Fog(0x9aafbd, 90, 350);

const world = new GameWorld(scene);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  700
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.body.appendChild(renderer.domElement);

scene.add(
  new THREE.HemisphereLight(0xc9dcff, 0x55503b, 2)
);

const sunlight = new THREE.DirectionalLight(0xffe5bd, 2.5);
sunlight.position.set(-40, 70, 30);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

const collisions = new CollisionSystem();

function building(x, z, width, height, depth, colour) {
  const group = new THREE.Group();

  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({
      color: colour,
      roughness: 0.95
    })
  );

  walls.position.y = height / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(width * 0.85, height * 0.55, 4),
    new THREE.MeshStandardMaterial({
      color: 0x45413c,
      roughness: 0.9
    })
  );

  roof.position.y = height + height * 0.27;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  group.position.set(x, 0, z);
  scene.add(group);

  collisions.addBox(
    x,
    z,
    width,
    depth,
    0,
    height + height * 0.55
  );

  return group;
}

// Load the two castle model files.
const castleLoader = new GLTFLoader();
let loadedParts = 0;

function addCastleMeshCollisions(root) {
  root.updateMatrixWorld(true);

  root.traverse(object => {
    if (!object.isMesh || !object.geometry) return;

    if (!object.geometry.boundingBox) {
      object.geometry.computeBoundingBox();
    }

    const bounds = new THREE.Box3().setFromObject(object);

    if (bounds.isEmpty()) return;

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    bounds.getSize(size);
    bounds.getCenter(center);

    if (size.x < 0.7 || size.z < 0.7 || size.y < 1.0) return;
    if (size.x > 45 || size.z > 45) return;

    collisions.addBox(
      center.x,
      center.z,
      size.x,
      size.z,
      center.y - size.y / 2,
      center.y + size.y / 2
    );
  });
}

function loadCastlePart(filename) {
  castleLoader.load(
    filename,

    gltf => {
      const model = gltf.scene;

      model.position.set(0, 0, -55);

      model.traverse(object => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });

      scene.add(model);
      model.updateMatrixWorld(true);

      addCastleMeshCollisions(model);

      loadedParts++;

      console.log(
        filename + ' loaded. Castle parts: ' +
        loadedParts + '/2'
      );
    },

    undefined,

    error => {
      console.error('Could not load ' + filename, error);
    }
  );
}

loadCastlePart('./eldoria_castle_part_1.glb');
loadCastlePart('./eldoria_castle_part_2.glb');

// Create the village.
const villageColours = [
  0x92745a,
  0x82765d,
  0x9a8065,
  0x716c5b,
  0x927e70
];

for (let i = 0; i < 15; i++) {
  const angle = i * Math.PI * 2 / 15;

  const x = Math.sin(angle) * 55;
  const z = 65 + Math.cos(angle) * 30;

  building(
    x,
    z,
    9,
    8 + (i % 3) * 2,
    9,
    villageColours[i % villageColours.length]
  );
}

// Create player and camera.
const player = new Player(scene, camera);

const gameCamera = new GameCamera(
  camera,
  player,
  renderer.domElement
);

player.setCameraController(gameCamera);

const controls = new GameControls(player);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  player.update(delta, collisions, world);

  player.position.x = THREE.MathUtils.clamp(
    player.position.x,
    -220,
    220
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z,
    -220,
    220
  );

  player.group.position.copy(player.position);

  gameCamera.update();

  renderer.render(scene, camera);
}

animate();

// Resize the game when the screen changes.
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});
