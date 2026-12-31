import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class Player {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.cameraController = null;
    this.position = new THREE.Vector3(0, 0, 5);
    this.speed = 7;
    this.height = 1.8;
    this.radius = 0.38;
    this.keys = {};
    this.joystick = { x: 0, y: 0 };
    this.facing = 0;
    this.verticalVelocity = 0;
    this.onGround = true;

    this.createPlayer();
    this.setupKeyboard();
  }

  createPlayer() {
    this.group = new THREE.Group();

    const robeMat = new THREE.MeshStandardMaterial({
      color: 0x263c32,
      roughness: 0.88
    });

    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xc99570,
      roughness: 0.9
    });

    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x211e27,
      roughness: 0.9
    });

    const robe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.36, 0.78, 6, 12),
      robeMat
    );
    robe.position.y = 0.77;
    robe.castShadow = true;
    this.group.add(robe);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 16, 12),
      skinMat
    );
    head.position.y = 1.48;
    head.castShadow = true;
    this.group.add(head);

    const hat = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.48, 12),
      darkMat
    );
    hat.position.y = 1.82;
    hat.castShadow = true;
    this.group.add(hat);

    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.045, 16),
      darkMat
    );
    brim.position.y = 1.61;
    this.group.add(brim);

    this.group.position.copy(this.position);
    this.scene.add(this.group);
  }

  setupKeyboard() {
    window.addEventListener('keydown', event => {
      const key = event.key.toLowerCase();
      this.keys[key] = true;

      if ([
        'arrowup',
        'arrowdown',
        'arrowleft',
        'arrowright',
        ' '
      ].includes(key)) {
        event.preventDefault();
      }
    });

    window.addEventListener('keyup', event => {
      this.keys[event.key.toLowerCase()] = false;
    });

    window.addEventListener('blur', () => {
      this.keys = {};
      this.setJoystick(0, 0);
    });
  }

  setCameraController(controller) {
    this.cameraController = controller;
  }

  setJoystick(x, y) {
    this.joystick.x = x;
    this.joystick.y = y;
  }

  update(delta, collision, world) {
    const yaw = this.cameraController
      ? this.cameraController.yaw
      : 0;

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

    if (movement.lengthSq() > 0.0001) {
      this.facing = Math.atan2(-movement.x, -movement.z);
      this.group.rotation.y = this.facing;

      const step = this.speed * delta;
      const nextX = this.position.x + movement.x * step;
      const nextZ = this.position.z + movement.z * step;

      if (
        !collision ||
        !collision.isBlocked(
          nextX, this.position.z, this.radius,
          this.position.y, this.height
        )
      ) {
        this.position.x = nextX;
      }

      if (
        !collision ||
        !collision.isBlocked(
          this.position.x, nextZ, this.radius,
          this.position.y, this.height
        )
      ) {
        this.position.z = nextZ;
      }
    }

    const groundY = world &&
      typeof world.getHeight === 'function'
      ? world.getHeight(this.position.x, this.position.z)
      : 0;

    this.position.y = groundY;
    this.verticalVelocity = 0;
    this.onGround = true;

    this.group.position.copy(this.position);
  }
}
