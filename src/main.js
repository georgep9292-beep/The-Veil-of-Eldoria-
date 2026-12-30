import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aafbd);
scene.fog = new THREE.Fog(0x9aafbd, 90, 350);

const camera = new THREE.PerspectiveCamera(
  75, innerWidth / innerHeight, 0.1, 500
);
camera.position.set(0, 2, 15);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc9dcff, 0x55503b, 2));

const sunlight = new THREE.DirectionalLight(0xffe5bd, 3);
sunlight.position.set(-40, 70, 30);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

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
  return group;
}

// Castle
building(0, -55, 42, 30, 36, 0x827d70);

// Castle towers
for (const x of [-19, 19]) {
  for (const z of [-72, -38]) {
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(4, 5, 42, 12),
      new THREE.MeshStandardMaterial({ color: 0x77766c })
    );
    tower.position.set(x, 21, z);
    tower.castShadow = true;
    scene.add(tower);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(5, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x414653 })
    );
    roof.position.set(x, 48, z);
    scene.add(roof);
  }
}

// Village
const villageColours = [
  0x92745a, 0x82765d, 0x9a8065,
  0x716c5b, 0x927e70
];

for (let i = 0; i < 15; i++) {
  const angle = i * Math.PI * 2 / 15;
  building(
    Math.sin(angle) * 55,
    65 + Math.cos(angle) * 30,
    9, 8 + (i % 3) * 2, 9,
    villageColours[i % villageColours.length]
  );
}

// Player movement
let yaw = 0;
let pitch = 0;
const keys = {};
const move = { x: 0, y: 0 };
let dragging = false;
let lastX = 0;
let lastY = 0;

addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
});

addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
});

renderer.domElement.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  }
});

addEventListener('pointerup', () => dragging = false);

addEventListener('pointermove', e => {
  if (!dragging) return;
  yaw -= (e.clientX - lastX) * 0.004;
  pitch -= (e.clientY - lastY) * 0.004;
  pitch = THREE.MathUtils.clamp(pitch, -1.3, 1.3);
  lastX = e.clientX;
  lastY = e.clientY;
});

let touchX = null;
let touchY = null;

renderer.domElement.addEventListener('touchstart', e => {
  if (e.touches.length === 1) {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  }
}, { passive: true });

renderer.domElement.addEventListener('touchmove', e => {
  if (e.touches.length !== 1 || touchX === null) return;
  const t = e.touches[0];
  yaw -= (t.clientX - touchX) * 0.004;
  pitch -= (t.clientY - touchY) * 0.004;
  pitch = THREE.MathUtils.clamp(pitch, -1.3, 1.3);
  touchX = t.clientX;
  touchY = t.clientY;
}, { passive: true });

renderer.domElement.addEventListener('touchend', () => {
  touchX = null;
  touchY = null;
});

function animate() {
  requestAnimationFrame(animate);

  const forward = Number(keys.w || keys.arrowup) -
                  Number(keys.s || keys.arrowdown);
  const sideways = Number(keys.d || keys.arrowright) -
                   Number(keys.a || keys.arrowleft);

  const direction = new THREE.Vector3(sideways, 0, -forward);
  direction.normalize();
  direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);

  camera.position.x += direction.x * 0.18;
  camera.position.z += direction.z * 0.18;

  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;

  renderer.render(scene, camera);
}

animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
