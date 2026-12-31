export class CollisionSystem {
  constructor() {
    this.obstacles = [];
  }

  addBox(x, z, width, depth, minY = 0, maxY = 20) {
    this.obstacles.push({
      type: 'box',
      x,
      z,
      width: Math.max(0.05, width),
      depth: Math.max(0.05, depth),
      minY,
      maxY
    });
  }

  addCircle(x, z, radius, minY = 0, maxY = 20) {
    this.obstacles.push({
      type: 'circle',
      x,
      z,
      radius,
      minY,
      maxY
    });
  }

  isBlocked(x, z, playerRadius = 0.4, feetY = 0, playerHeight = 1.8) {
    const playerTop = feetY + playerHeight;

    return this.obstacles.some(obstacle => {
      if (
        playerTop <= obstacle.minY + 0.05 ||
        feetY >= obstacle.maxY - 0.05
      ) {
        return false;
      }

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

      return dx * dx + dz * dz < playerRadius * playerRadius;
    });
  }

  clear() {
    this.obstacles = [];
  }
}
