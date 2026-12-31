
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class GameCamera {
  constructor(camera, player, canvas) {
    this.camera = camera;
    this.player = player;
    this.canvas = canvas;

    this.mode = 'first';
    this.yaw = 0;
    this.pitch = 0;

    this.sensitivity = 0.004;
    this.distance = 5;

    this.dragging = false;
    this.pointerId = null;
    this.lastX = 0;
    this.lastY = 0;

    this.camera.rotation.order = 'YXZ';

    this.setupLookControls();
  }

  setupLookControls() {
    this.canvas.style.touchAction = 'none';

    this.canvas.addEventListener('pointerdown', event => {
      if (this.pointerId !== null) return;

      this.dragging = true;
      this.pointerId = event.pointerId;

      this.lastX = event.clientX;
      this.lastY = event.clientY;

      this.canvas.setPointerCapture(event.pointerId);
    });

    this.canvas.addEventListener('pointermove', event => {
      if (!this.dragging ||
          event.pointerId !== this.pointerId) return;

      const deltaX = event.clientX - this.lastX;
      const deltaY = event.clientY - this.lastY;

      this.lastX = event.clientX;
      this.lastY = event.clientY;

      this.yaw -= deltaX * this.sensitivity;
      this.pitch -= deltaY * this.sensitivity;

      this.pitch = THREE.MathUtils.clamp(
        this.pitch, -1.35, 1.35
      );
    });

    const release = event => {
      if (event.pointerId !== this.pointerId) return;

      this.dragging = false;
      this.pointerId = null;
    };

    this.canvas.addEventListener('pointerup', release);
    this.canvas.addEventListener('pointercancel', release);
  }

  switchMode() {
    this.mode =
      this.mode === 'first' ? 'third' : 'first';
  }

  update() {
    if (this.mode === 'first') {
      this.camera.position.set(
        this.player.position.x,
        this.player.position.y + 1.8,
        this.player.position.z
      );

      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.set(
        this.pitch,
        this.yaw,
        0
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
