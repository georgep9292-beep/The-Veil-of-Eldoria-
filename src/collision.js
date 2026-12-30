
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
        return Math.hypot(
          x - obstacle.x,
          z - obstacle.z
        ) < obstacle.radius + playerRadius;
      }

      const closestX = Math.max(
        obstacle.x - obstacle.width / 2,
        Math.min(x, obstacle.x + obstacle.width / 2)
      );

      const closestZ = Math.max(
        obstacle.z - obstacle.depth / 2,
        Math.min(z, obstacle.z + obstacle.depth / 2)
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
