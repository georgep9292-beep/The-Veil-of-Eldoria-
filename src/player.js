

import * as THREE from
  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class Player {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    this.position = new THREE.Vector3(0, 0, 5);
    this.speed = 7;
    this.height = 1.8;
    this.radius = 0.4;

    this.keys = {};
    this.joystick = { x: 0, y: 0 };

    this.createPlayer();
    this.setupKeyboard();
  }

  createPlayer() {
    this.group = new THREE.Group();

    const robe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.38, 0.8, 6, 12),
      new THREE.MeshStandardMaterial({
        color: 0x263c32,
        roughness: 0.9
      })
    );

    robe.position.y = 0.85;
    robe.castShadow = true;
    robe.receiveShadow = true;

    this.group.add(robe);
    this.group.position.copy(this.position);
    this.scene.add(this.group);
  }

  setupKeyboard() {
    window.addEventListener('keydown', e => {
      this.keys[e.key.toLowerCase()] = true;
    });

    window.addEventListener('keyup', e => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  setJoystick(x, y) {
    this.joystick.x = x;
    this.joystick.y = y;
  }

  update(delta, collision) {
    const yaw = this.camera.rotation.y;

    const forward = new THREE.Vector3(
      -Math.sin(yaw), 0, -Math.cos(yaw)
    );

    const right = new THREE.Vector3(
      Math.cos(yaw), 0, -Math.sin(yaw)
    );

    const movement = new THREE.Vector3();

    if (this.keys.w || this.keys.arrowup) movement.add(forward);
    if (this.keys.s || this.keys.arrowdown) movement.sub(forward);
    if (this.keys.d || this.keys.arrowright) movement.add(right);
    if (this.keys.a || this.keys.arrowleft) movement.sub(right);

    movement.addScaledVector(right, this.joystick.x);
    movement.addScaledVector(forward, -this.joystick.y);

    if (movement.lengthSq() > 1) movement.normalize();

    const next = this.position.clone().addScaledVector(
      movement, this.speed * delta
    );

    const blocked = collision &&
      collision.isBlocked(next.x, next.z, this.radius);

    if (!blocked) {
      this.position.copy(next);
      this.group.position.copy(this.position);
    }
  }
}

import * as THREE from
  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class Player {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    this.position = new THREE.Vector3(0, 0, 5);
    this.speed = 7;
    this.height = 1.8;
    this.radius = 0.4;

    this.keys = {};
    this.joystick = { x: 0, y: 0 };

    this.createPlayer();
    this.setupKeyboard();
  }

  createPlayer() {
    this.group = new THREE.Group();

    const robe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.38, 0.8, 6, 12),
      new THREE.MeshStandardMaterial({
        color: 0x263c32,
        roughness: 0.9
      })
    );

    robe.position.y = 0.85;
    robe.castShadow = true;
    robe.receiveShadow = true;

    this.group.add(robe);
    this.group.position.copy(this.position);
    this.scene.add(this.group);
  }

  setupKeyboard() {
    window.addEventListener('keydown', e => {
      this.keys[e.key.toLowerCase()] = true;
    });

    window.addEventListener('keyup', e => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  setJoystick(x, y) {
    this.joystick.x = x;
    this.joystick.y = y;
  }

  update(delta, collision) {
    const yaw = this.camera.rotation.y;

    const forward = new THREE.Vector3(
      -Math.sin(yaw), 0, -Math.cos(yaw)
    );

    const right = new THREE.Vector3(
      Math.cos(yaw), 0, -Math.sin(yaw)
    );

    const movement = new THREE.Vector3();

    if (this.keys.w || this.keys.arrowup) movement.add(forward);
    if (this.keys.s || this.keys.arrowdown) movement.sub(forward);
    if (this.keys.d || this.keys.arrowright) movement.add(right);
    if (this.keys.a || this.keys.arrowleft) movement.sub(right);

    movement.addScaledVector(right, this.joystick.x);
    movement.addScaledVector(forward, -this.joystick.y);

    if (movement.lengthSq() > 1) movement.normalize();

    const next = this.position.clone().addScaledVector(
      movement, this.speed * delta
    );

    const blocked = collision &&
      collision.isBlocked(next.x, next.z, this.radius);

    if (!blocked) {
      this.position.copy(next);
      this.group.position.copy(this.position);
    }
  }
}
