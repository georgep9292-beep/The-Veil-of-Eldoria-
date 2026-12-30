
import * as THREE from
  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class Player {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    this.position = new THREE.Vector3(0, 0, 5);
    this.velocity = new THREE.Vector3();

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

  update(delta, obstacles = []) {
    const forward = new THREE.Vector3(
      -Math.sin(this.camera.rotation.y),
      0,
      -Math.cos(this.camera.rotation.y)
    );

    const right = new THREE.Vector3(
      Math.cos(this.camera.rotation.y),
      0,
      -Math.sin(this.camera.rotation.y)
    );

    const move = new THREE.Vector3();

    if (this.keys.w || this.keys.arrowup) move.add(forward);
    if (this.keys.s || this.keys.arrowdown) move.sub(forward);
    if (this.keys.d || this.keys.arrowright) move.add(right);
    if (this.keys.a || this.keys.arrowleft) move.sub(right);

    move.addScaledVector(right, this.joystick.x);
    move.addScaledVector(forward, -this.joystick.y);

    if (move.lengthSq() > 1) move.normalize();

    const next = this.position.clone().addScaledVector(
      move, this.speed * delta
    );

    const blocked = obstacles.some(obstacle =>
      next.distanceTo(obstacle.position) <
      this.radius + (obstacle.radius || 1)
    );

    if (!blocked) {
      this.position.copy(next);
      this.group.position.copy(this.position);
    }

    this.camera.position.set(
      this.position.x,
      this.position.y + this.height,
      this.position.z
    );
  }
}
