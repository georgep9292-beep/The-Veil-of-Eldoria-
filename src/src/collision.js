
import * as THREE from
  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class CollisionSystem {
  constructor() {
    this.obstacles = [];
  }

  addBox(x, z, width, depth) {
    this.obstacles.push({
      type: 'box',
      x,
      z,
      width,
      depth
    });
  }

  addCircle(x, z, radius) {
    this.obstacles.push({
      type: 'circle',
      x,
      z,
      radius
    });
  }

  isBlocked(x, z, playerRadius = 0.4) {
    return this.obstacles.some(obstacle => {
      if (obstacle.type === 'circle') {
        const distance = Math.hypot(
          x - obstacle.x,
          z - obstacle.z
        );

        return distance < obstacle.radius + playerRadius;
      }

      const closestX = THREE.MathUtils.clamp(
        x,
        obstacle.x - obstacle.width / 2,
        obstacle.x + obstacle.width / 2
      );

      const closestZ = THREE.MathUtils.clamp(
        z,
        obstacle.z - obstacle.depth / 2,
        obstacle.z + obstacle.depth / 2
      );

      const dx = x - closestX;
      const dz = z - closestZ;

      return dx * dx + dz * dz <
        playerRadius * playerRadius;
    });
  }

  clear() {
    this.obstacles = [];
  }
}
