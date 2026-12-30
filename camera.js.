
import * as THREE from
  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class GameCamera {
  constructor(camera, player) {
    this.camera = camera;
    this.player = player;

    this.mode = 'first';
    this.yaw = 0;
    this.pitch = 0;

    this.sensitivity = 0.003;
    this.distance = 5;

    this.camera.rotation.order = 'YXZ';

    this.setupLookControls();
  }

  setupLookControls() {
    window.addEventListener('pointermove', event => {
      if (!this.dragging) return;

      this.yaw -= event.movementX * this.sensitivity;
      this.pitch -= event.movementY * this.sensitivity;

      this.pitch = THREE.MathUtils.clamp(
        this.pitch, -1.35, 1.35
      );
    });

    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });

    window.addEventListener('pointerdown', () => {
      this.dragging = true;
    });
  }

  switchMode() {
    this.mode =
      this.mode === 'first' ? 'third' : 'first';
  }

  update() {
    this.camera.rotation.set(
      this.pitch,
      this.yaw,
      0
    );

    if (this.mode === 'first') {
      this.camera.position.set(
        this.player.position.x,
        this.player.position.y + 1.8,
        this.player.position.z
      );
    } else {
      const offset = new THREE.Vector3(
        0, 2, this.distance
      );

      offset.applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        this.yaw
      );

      this.camera.position.copy(
        this.player.position
      ).add(offset);

      this.camera.lookAt(
        this.player.position.x,
        this.player.position.y + 1.2,
        this.player.position.z
      );
    }
  }
}
