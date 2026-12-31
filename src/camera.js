import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class GameCamera {
  constructor(camera, player, canvas) {
    this.camera = camera;
    this.player = player;
    this.canvas = canvas;
    this.mode = 'third';
    this.yaw = 0;
    this.pitch = 0.16;
    this.distance = 6.5;
    this.height = 2.5;
    this.sensitivity = 0.004;
    this.dragging = false;
    this.pointerId = null;
    this.lastX = 0;
    this.lastY = 0;

    this.camera.rotation.order = 'YXZ';
    this.setupLookControls();
    this.update();
  }

  setupLookControls() {
    this.canvas.style.touchAction = 'none';

    this.canvas.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (this.pointerId !== null) return;
      this.dragging = true;
      this.pointerId = event.pointerId;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      try { this.canvas.setPointerCapture(event.pointerId); } catch (_) {}
    });

    this.canvas.addEventListener('pointermove', event => {
      if (!this.dragging || event.pointerId !== this.pointerId) return;
      const dx = event.clientX - this.lastX;
      const dy = event.clientY - this.lastY;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      this.yaw -= dx * this.sensitivity;
      this.pitch = THREE.MathUtils.clamp(
        this.pitch - dy * this.sensitivity, -0.15, 0.85
      );
    });

    const release = event => {
      if (event.pointerId !== this.pointerId) return;
      this.dragging = false;
      this.pointerId = null;
    };

    this.canvas.addEventListener('pointerup', release);
    this.canvas.addEventListener('pointercancel', release);
    this.canvas.addEventListener('lostpointercapture', release);
  }

  switchMode() {
    this.mode = 'third';
  }

  update() {
    const target = new THREE.Vector3(
      this.player.position.x,
      this.player.position.y + 1.35,
      this.player.position.z
    );

    const horizontalDistance = Math.cos(this.pitch) * this.distance;
    const offset = new THREE.Vector3(
      Math.sin(this.yaw) * horizontalDistance,
      this.height + Math.sin(this.pitch) * this.distance,
      Math.cos(this.yaw) * horizontalDistance
    );

    const desired = target.clone().add(offset);
    this.camera.position.lerp(desired, 0.22);
    this.camera.lookAt(target);
  }
}
