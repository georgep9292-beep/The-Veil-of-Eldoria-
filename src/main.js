
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

import { Player } from './player.js';
import { GameCamera } from './camera.js';
import { GameControls } from './controls.js';
import { CollisionSystem } from './collision.js';

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aafbd);
scene.fog = new THREE.Fog(0x9aafbd, 90, 350);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  75, innerWidth / innerHeight, 0.1, 600
);

// RENDERER
const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.domElement.style.position = 'fixed';
renderer.domElement.style.inset = '0';
renderer.domElement.style.width = '100%';
renderer.domElement.style.height = '100%';
renderer.domElement.style.touchAction = 'none';

document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(
  0xc9dcff, 0x55503b, 2
));

const sunlight = new THREE.DirectionalLight(
  0xffe5bd, 3
);

sunlight.position.set(-40, 70, 30);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

// GROUND
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(450, 450),
  new THREE.MeshStandardMaterial({
    color: 0x526b43,
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// COLLISION SYSTEM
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

// CASTLE
building(0, -55, 42, 30, 36, 0x827d70);

// CASTLE TOWERS
for (const x of [-19, 19]) {
  for (const z of [-72, -38]) {
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(4, 5, 42, 12),
      new THREE.MeshStandardMaterial({
        color: 0x77766c
      })
    );

    tower.position.set(x, 21, z);
    tower.castShadow = true;
    tower.receiveShadow = true;
    scene.add(tower);

    collisions.addCircle(x, z, 5);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(5, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0x414653
      })
    );

    roof.position.set(x, 48, z);
    roof.castShadow = true;
    scene.add(roof);
  }
}

// VILLAGE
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
    x, z,
    9,
    8 + (i % 3) * 2,
    9,
    villageColours[i % villageColours.length]
  );
}

// PLAYER
const player = new Player(scene, camera);

// CAMERA SYSTEM
const gameCamera = new GameCamera(camera, player);

// IPAD AND PC CONTROLS
const controls = new GameControls(player);

// GAME LOOP
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  // Remember previous position
  const previous = player.position.clone();

  // Move player
  player.update(delta);

  // Check collisions
  if (
    collisions.isBlocked(
      player.position.x,
      player.position.z,
      player.radius
    )
  ) {
    player.position.copy(previous);
    player.group.position.copy(previous);
  }

  // Keep player inside the world
  player.position.x = THREE.MathUtils.clamp(
    player.position.x, -220, 220
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z, -220, 220
  );

  player.group.position.copy(player.position);

  // Update camera
  gameCamera.update();

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(innerWidth, innerHeight);
});
