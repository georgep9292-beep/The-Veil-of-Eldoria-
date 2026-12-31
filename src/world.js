import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class GameWorld {
  constructor(scene) {
    this.scene = scene;
    this.objects = [];

    this.createTerrain();
    this.createMountains();
    this.createForest();
    this.createPond();
  }

  getHeight(x, z) {
    return (
      Math.sin(x * 0.025) * 2.5 +
      Math.cos(-z * 0.03) * 2 +
      Math.sin((x - z) * 0.018) * 2
    );
  }

  createTerrain() {
    const geometry = new THREE.PlaneGeometry(450, 450, 100, 100);
    const positions = geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const localY = positions.getY(i);

      const height =
        Math.sin(x * 0.025) * 2.5 +
        Math.cos(localY * 0.03) * 2 +
        Math.sin((x + localY) * 0.018) * 2;

      positions.setZ(i, height);
    }

    geometry.computeVertexNormals();

    const terrain = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color: 0x526b43,
        roughness: 1
      })
    );

    terrain.rotation.x = -Math.PI / 2;
    terrain.receiveShadow = true;
    terrain.name = 'WalkableTerrain';

    this.scene.add(terrain);
  }

  createMountains() {
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI * 2 / 12;
      const radius = 175;

      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius;

      const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(
          20 + (i % 3) * 8,
          35 + (i % 4) * 12,
          7
        ),
        new THREE.MeshStandardMaterial({
          color: 0x666d63,
          roughness: 1
        })
      );

      mountain.position.set(x, 15, z);
      mountain.castShadow = true;
      mountain.receiveShadow = true;

      this.scene.add(mountain);
      this.objects.push(mountain);
    }
  }

  createForest() {
    for (let i = 0; i < 100; i++) {
      const x = (Math.random() - 0.5) * 350;
      const z = (Math.random() - 0.5) * 350;

      if (Math.abs(x) < 30 && z < -30 && z > -80) {
        continue;
      }

      const tree = new THREE.Group();

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.8, 5, 7),
        new THREE.MeshStandardMaterial({
          color: 0x59402b
        })
      );

      trunk.position.y = 2.5;
      tree.add(trunk);

      const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(3, 8, 7),
        new THREE.MeshStandardMaterial({
          color: 0x34563b,
          roughness: 1
        })
      );

      leaves.position.y = 8;
      tree.add(leaves);

      tree.position.set(x, this.getHeight(x, z), z);

      tree.traverse(object => {
        if (object.isMesh) object.castShadow = true;
      });

      this.scene.add(tree);
      this.objects.push(tree);
    }
  }

  createPond() {
    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(13, 40),
      new THREE.MeshStandardMaterial({
        color: 0x426e80,
        roughness: 0.2,
        metalness: 0.2
      })
    );

    pond.rotation.x = -Math.PI / 2;
    pond.position.set(
      65,
      this.getHeight(65, 5) + 0.15,
      5
    );

    this.scene.add(pond);
    this.objects.push(pond);
  }
}
