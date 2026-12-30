
import * as THREE from
  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class SpellSystem {
  constructor(scene) {
    this.scene = scene;
    this.projectiles = [];
  }

  cast(origin, direction, colour = 0x8c65ff) {
    const geometry = new THREE.SphereGeometry(0.16, 16, 16);

    const material = new THREE.MeshStandardMaterial({
      color: colour,
      emissive: colour,
      emissiveIntensity: 3,
      roughness: 0.25
    });

    const orb = new THREE.Mesh(geometry, material);

    orb.position.copy(origin);
    this.scene.add(orb);

    const light = new THREE.PointLight(colour, 2, 5);
    orb.add(light);

    this.projectiles.push({
      mesh: orb,
      velocity: direction.clone().normalize().multiplyScalar(22),
      life: 3
    });
  }

  update(delta) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const spell = this.projectiles[i];

      spell.mesh.position.addScaledVector(
        spell.velocity,
        delta
      );

      spell.life -= delta;

      if (spell.life <= 0) {
        this.scene.remove(spell.mesh);
        spell.mesh.geometry.dispose();
        spell.mesh.material.dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }

  clear() {
    for (const spell of this.projectiles) {
      this.scene.remove(spell.mesh);
      spell.mesh.geometry.dispose();
      spell.mesh.material.dispose();
    }

    this.projectiles = [];
  }
}
