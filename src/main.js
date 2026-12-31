
import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';

import { Player } from './player.js';
import { GameCamera } from './camera.js';
import { GameControls } from './controls.js';
import { CollisionSystem } from './collision.js';
import { GameWorld } from './world.js';

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aafbd);
scene.fog = new THREE.Fog(0x9aafbd, 90, 350);

// WORLD
const world = new GameWorld(scene);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  600
);

// RENDERER
const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0xc9dcff, 0x55503b, 2));

const sunlight = new THREE.DirectionalLight(0xffe5bd, 3);
sunlight.position.set(-40, 70, 30);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

// COLLISIONS
const collisions = new CollisionSystem();

// BUILDING CREATOR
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

  collisions.addBox(x, z, width, depth);

  return group;
}

// ======================================
// DELUXE CASTLE - TWO CONNECTED PARTS
// ======================================

const castleLoader = new GLTFLoader();

let castlePartsLoaded = 0;

function loadCastlePart(filename) {
  castleLoader.load(
    filename,

    (gltf) => {
      const castleModel = gltf.scene;

      // Both parts use exactly the same position
      castleModel.position.set(0, 0, -55);

      castleModel.traverse((object) => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });

      scene.add(castleModel);

      castlePartsLoaded++;

      console.log(
        filename + ' loaded successfully!'
      );

      if (castlePartsLoaded === 2) {
        console.log('COMPLETE CASTLE LOADED!');
      }
    },

    (progress) => {
      if (progress.total > 0) {
        console.log(
          filename,
          Math.round(progress.loaded / progress.total * 100) + '%'
        );
      }
    },

    (error) => {
      console.error(
        'Castle loading failed: ' + filename,
        error
      );
    }
  );
}

// Load both halves
loadCastlePart('./eldoria_castle_part_1.glb');
loadCastlePart('./eldoria_castle_part_2.glb');

// ======================================
// VILLAGE
// ======================================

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

// ======================================
// PLAYER
// ======================================

const player = new Player(scene, camera);

// CAMERA
const gameCamera = new GameCamera(
  camera,
  player,
  renderer.domElement
);

// CONTROLS
const controls = new GameControls(player);

// ======================================
// GAME LOOP
// ======================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  player.update(delta, collisions);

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

// ======================================
// RESIZE
// ======================================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});
