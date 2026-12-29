// French High Gothic nave construction for PRISM: The Refraction.
// The church shell is deliberately separated into architectural systems so
// proportions, bays, piers, vaults and windows can be refined independently.

function addMesh(THREE, group, geometry, material, position) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function pointedArchCurve(THREE, halfWidth, springY, crownY, z, samples = 48) {
  const points = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = -halfWidth + 2 * halfWidth * t;
    const rise = Math.pow(Math.max(0, 1 - Math.abs(2 * t - 1)), 0.78);
    points.push(new THREE.Vector3(x, springY + (crownY - springY) * rise, z));
  }
  return new THREE.CatmullRomCurve3(points, false, "centripetal");
}

export function buildNave(THREE, church, floorMaterial, wallMaterial, trimMaterial) {
  // A continuous foundation keeps the floor plane stable beneath individual slabs.
  addMesh(THREE, church, new THREE.BoxGeometry(13.2, 0.34, 30.8), floorMaterial, [0, -0.18, -8]);
  addMesh(THREE, church, new THREE.BoxGeometry(13.2, 0.12, 30.8), trimMaterial, [0, 0.035, -8]);

  // Side walls are assembled from separate, staggered limestone courses.
  // Window bays are left open; the window module supplies their reveals and tracery.
  const wallX = [-6.25, 6.25];
  const windowCenters = [2, -3, -8, -13, -18];
  for (const x of wallX) {
    for (let row = 0; row < 17; row++) {
      const y = 0.42 + row * 0.46;
      const offset = row % 2 ? 0.68 : 0;
      for (let col = 0; col < 11; col++) {
        const z = 5.25 - col * 2.6 + (row % 2 ? 1.3 : 0);
        const isWindowOpening = y > 2.75 && y < 6.75 &&
          windowCenters.some(center => Math.abs(z - center) < 1.38);
        if (isWindowOpening) continue;

        const block = new THREE.BoxGeometry(0.66, 0.425, 2.52);
        const mesh = addMesh(THREE, church, block, wallMaterial, [x, y, z]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    }
  }

  // Substantial transverse end walls close the nave without a flat ceiling lid.
  addMesh(THREE, church, new THREE.BoxGeometry(13.1, 0.6, 0.42), wallMaterial, [0, 0.28, 6.15]);
  addMesh(THREE, church, new THREE.BoxGeometry(13.1, 0.5, 0.55), wallMaterial, [0, 0.22, -22.55]);

  // Narrow string courses articulate the wall height and make each bay legible.
  for (const y of [2.55, 6.72]) {
    for (const x of wallX) {
      addMesh(THREE, church, new THREE.BoxGeometry(0.18, 0.13, 30), trimMaterial, [x, y, -8]);
    }
  }

  // Exterior-facing buttress masses are visible in the nave as deep pilaster returns.
  for (const x of wallX) {
    for (let z = 4; z >= -20; z -= 4) {
      addMesh(THREE, church, new THREE.BoxGeometry(0.42, 6.25, 0.78), wallMaterial, [x + (x < 0 ? -0.28 : 0.28), 3.35, z]);
      addMesh(THREE, church, new THREE.BoxGeometry(0.58, 0.22, 0.94), trimMaterial, [x + (x < 0 ? -0.28 : 0.28), 6.55, z]);
    }
  }
}

export function buildGothicPiers(THREE, church, stoneMaterial, trimMaterial) {
  const coreMaterial = stoneMaterial;
  const shaftMaterial = stoneMaterial;
  const capitalMaterial = trimMaterial;

  for (const x of [-5.42, 5.42]) {
    for (let z = 5; z >= -19; z -= 4) {
      // Broad multi-stage plinth and torus mouldings, rather than a single cylinder base.
      addMesh(THREE, church, new THREE.BoxGeometry(1.08, 0.22, 1.08), stoneMaterial, [x, 0.16, z]);
      addMesh(THREE, church, new THREE.CylinderGeometry(0.48, 0.54, 0.22, 12), trimMaterial, [x, 0.38, z]);
      addMesh(THREE, church, new THREE.CylinderGeometry(0.39, 0.48, 0.16, 16), stoneMaterial, [x, 0.57, z]);

      // A clustered pier: central polygonal core surrounded by engaged shafts.
      addMesh(THREE, church, new THREE.CylinderGeometry(0.31, 0.36, 5.35, 12), coreMaterial, [x, 3.25, z]);
      for (let n = 0; n < 8; n++) {
        const angle = n * Math.PI / 4;
        const sx = x + Math.cos(angle) * 0.34;
        const sz = z + Math.sin(angle) * 0.34;
        addMesh(THREE, church, new THREE.CylinderGeometry(0.105, 0.135, 5.2, 10), shaftMaterial, [sx, 3.27, sz]);
        addMesh(THREE, church, new THREE.CylinderGeometry(0.15, 0.14, 0.18, 10), trimMaterial, [sx, 0.82, sz]);
        addMesh(THREE, church, new THREE.CylinderGeometry(0.15, 0.14, 0.18, 10), trimMaterial, [sx, 5.72, sz]);
      }

      // Layered abacus and impost receive the springing ribs from the vault.
      addMesh(THREE, church, new THREE.CylinderGeometry(0.48, 0.36, 0.2, 12), capitalMaterial, [x, 5.98, z]);
      addMesh(THREE, church, new THREE.BoxGeometry(1.12, 0.2, 1.12), stoneMaterial, [x, 6.18, z]);
      addMesh(THREE, church, new THREE.BoxGeometry(0.9, 0.12, 0.9), trimMaterial, [x, 6.34, z]);
    }
  }
}


export function buildCarvedCapitals(THREE, church, stoneMaterial, shadowMaterial) {
  // Leaf-carved capitals soften the transition from clustered shafts to the vault.
  const leafMaterial = stoneMaterial.clone();
  leafMaterial.color = new THREE.Color(0xc0b5a3);
  const beadMaterial = shadowMaterial.clone();
  beadMaterial.color = new THREE.Color(0x756b60);

  for (const x of [-5.42, 5.42]) {
    for (let z = 5; z >= -19; z -= 4) {
      // A continuous astragal ring anchors the foliage to the pier.
      addMesh(THREE, church, new THREE.TorusGeometry(0.39, 0.055, 8, 24), beadMaterial, [x, 5.78, z]);
      for (let n = 0; n < 12; n++) {
        const angle = n * Math.PI / 6;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), leafMaterial);
        leaf.position.set(x + Math.cos(angle) * 0.39, 5.91, z + Math.sin(angle) * 0.39);
        leaf.scale.set(0.105, 0.235, 0.075);
        leaf.rotation.z = -Math.cos(angle) * 0.32;
        leaf.rotation.x = Math.sin(angle) * 0.32;
        leaf.castShadow = true;
        leaf.receiveShadow = true;
        church.add(leaf);

        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.19, 7), leafMaterial);
        tip.position.set(x + Math.cos(angle) * 0.48, 6.08, z + Math.sin(angle) * 0.48);
        tip.rotation.z = -Math.PI / 2 + angle;
        tip.castShadow = true;
        church.add(tip);
      }
      // Small quatrefoil boss on the capital's outward face.
      const boss = new THREE.Group();
      for (let petal = 0; petal < 4; petal++) {
        const angle = petal * Math.PI / 2;
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 9), beadMaterial);
        lobe.position.set(Math.cos(angle) * 0.105, Math.sin(angle) * 0.105, 0);
        lobe.scale.set(1, 1.15, 0.42);
        boss.add(lobe);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 9), leafMaterial);
      center.position.z = 0.035;
      boss.add(center);
      boss.position.set(x, 6.02, z - 0.53);
      church.add(boss);
    }
  }

  // Carved bosses mark the meeting of the diagonal ribs in every vault bay.
  for (let z = 5; z >= -19; z -= 4) {
    const boss = new THREE.Group();
    for (let petal = 0; petal < 8; petal++) {
      const angle = petal * Math.PI / 4;
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), leafMaterial);
      lobe.position.set(Math.cos(angle) * 0.19, Math.sin(angle) * 0.19, 0);
      lobe.scale.set(1.05, 0.78, 0.55);
      boss.add(lobe);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), beadMaterial);
    core.position.z = 0.055;
    boss.add(core);
    boss.position.set(0, 8.34, z);
    church.add(boss);
  }
}

export function buildRibVaults(THREE, church, ribMaterial, mouldingMaterial) {
  const halfWidth = 5.42;
  const springY = 6.12;
  const crownY = 8.35;
  const bayDepth = 4;

  // Curved masonry webs form a real vaulted ceiling surface between the ribs.
  // Each bay is split at the ridge so its normals remain stable under lighting.
  for (let bay = 0; bay < 6; bay++) {
    const z0 = 5 - bay * bayDepth;
    const z1 = z0 - bayDepth;
    for (const side of [-1, 1]) {
      const positions = [];
      const indices = [];
      const uSteps = 18;
      const vSteps = 12;
      for (let v = 0; v <= vSteps; v++) {
        const vNorm = v / vSteps;
        const z = z0 + (z1 - z0) * vNorm;
        for (let u = 0; u <= uSteps; u++) {
          const uNorm = u / uSteps;
          const x = side * halfWidth * uNorm;
          const crossRise = (crownY - springY) * (1 - Math.pow(uNorm, 1.55));
          const bayCrown = 0.12 * Math.sin(Math.PI * vNorm) * (0.25 + 0.75 * uNorm);
          positions.push(x, springY + crossRise + bayCrown, z);
        }
      }
      for (let v = 0; v < vSteps; v++) {
        for (let u = 0; u < uSteps; u++) {
          const a = v * (uSteps + 1) + u;
          const b = a + uSteps + 1;
          if (side < 0) indices.push(a, b, a + 1, b, b + 1, a + 1);
          else indices.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      const webMaterial = ribMaterial.clone();
      webMaterial.side = THREE.DoubleSide;
      webMaterial.roughness = 0.98;
      webMaterial.color = new THREE.Color(0xbab0a0);
      addMesh(THREE, church, geometry, webMaterial, [0, 0, 0]);
    }
  }

  // Transverse pointed arches and longitudinal ridge ribs define six clear bays.
  for (let z = 5; z >= -19; z -= bayDepth) {
    const arch = new THREE.Mesh(
      new THREE.TubeGeometry(pointedArchCurve(THREE, halfWidth, springY, crownY, z), 64, 0.19, 12, false),
      ribMaterial
    );
    arch.castShadow = true;
    arch.receiveShadow = true;
    church.add(arch);

    for (const side of [-1, 1]) {
      const diagonal = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, crownY, z),
        new THREE.Vector3(side * 1.6, 8.05, z - 1.05),
        new THREE.Vector3(side * 3.55, 7.35, z - 2.55),
        new THREE.Vector3(side * halfWidth, springY, z - bayDepth)
      ]);
      const rib = new THREE.Mesh(new THREE.TubeGeometry(diagonal, 36, 0.105, 10, false), mouldingMaterial);
      rib.castShadow = true;
      rib.receiveShadow = true;
      church.add(rib);
    }
  }

  const ridge = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, crownY, 5.1),
    new THREE.Vector3(0, crownY + 0.04, -7),
    new THREE.Vector3(0, crownY, -19.2)
  ]);
  addMesh(THREE, church, new THREE.TubeGeometry(ridge, 72, 0.12, 12, false), mouldingMaterial, [0, 0, 0]);
}


export function buildExteriorButtresses(THREE, church, stoneMaterial, trimMaterial) {
  const buttressStone = stoneMaterial.clone();
  buttressStone.color = new THREE.Color(0x9b9182);
  const darkMoulding = trimMaterial.clone();
  darkMoulding.color = new THREE.Color(0x5d554c);

  // The flying arches bridge the high nave wall to independent outer piers.
  // They are repeated on both sides, one pair for each structural bay.
  for (const side of [-1, 1]) {
    for (let z = 4; z >= -20; z -= 4) {
      const outerX = side * 9.05;
      const innerX = side * 6.15;

      addMesh(THREE, church, new THREE.BoxGeometry(1.05, 0.72, 1.22),
        buttressStone, [outerX, 0.38, z]);
      addMesh(THREE, church, new THREE.BoxGeometry(0.78, 4.85, 0.88),
        buttressStone, [outerX, 2.95, z]);
      addMesh(THREE, church, new THREE.BoxGeometry(1.22, 0.28, 1.25),
        darkMoulding, [outerX, 5.38, z]);
      addMesh(THREE, church, new THREE.BoxGeometry(0.92, 0.34, 0.98),
        buttressStone, [outerX, 5.68, z]);

      // Two curved stone arms brace the clerestory, with a small open gap
      // beneath each arch rather than a solid diagonal slab.
      for (const dz of [-0.34, 0.34]) {
        const points = [
          new THREE.Vector3(side * 6.02, 6.18, z + dz),
          new THREE.Vector3(side * 6.65, 6.62, z + dz),
          new THREE.Vector3(side * 7.45, 6.12, z + dz),
          new THREE.Vector3(side * 8.28, 5.35, z + dz),
          new THREE.Vector3(side * 8.82, 5.34, z + dz)
        ];
        const curve = new THREE.CatmullRomCurve3(points);
        addMesh(THREE, church, new THREE.TubeGeometry(curve, 32, 0.19, 10, false),
          buttressStone, [0, 0, 0]);
      }

      // Pinnacle: square crocketed base, octagonal shaft and steep cap.
      addMesh(THREE, church, new THREE.BoxGeometry(0.96, 0.22, 0.96),
        darkMoulding, [outerX, 5.92, z]);
      addMesh(THREE, church, new THREE.CylinderGeometry(0.34, 0.46, 1.05, 8),
        buttressStone, [outerX, 6.53, z]);
      addMesh(THREE, church, new THREE.ConeGeometry(0.43, 0.9, 8),
        buttressStone, [outerX, 7.48, z]);
      for (let n = 0; n < 8; n++) {
        const angle = n * Math.PI / 4;
        const crock = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 6), darkMoulding);
        crock.position.set(outerX + Math.cos(angle) * 0.34, 6.9, z + Math.sin(angle) * 0.34);
        crock.rotation.z = -Math.PI / 2 + angle;
        crock.castShadow = true;
        church.add(crock);
      }
    }
  }

  // A steep paired roof silhouette caps the clerestory above the stone vault.
  const roofMaterial = stoneMaterial.clone();
  roofMaterial.color = new THREE.Color(0x625e5a);
  roofMaterial.roughness = 1;
  const roofPositions = [];
  const roofIndices = [];
  const roofLength = 30.6;
  for (const z of [-23.3, 7.3]) {
    roofPositions.push(-7.15, 6.45, z, 0, 9.35, z, 7.15, 6.45, z);
  }
  roofIndices.push(0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4);
  const roofGeometry = new THREE.BufferGeometry();
  roofGeometry.setAttribute("position", new THREE.Float32BufferAttribute(roofPositions, 3));
  roofGeometry.setIndex(roofIndices);
  roofGeometry.computeVertexNormals();
  const roof = new THREE.Mesh(roofGeometry, roofMaterial);
  roof.geometry = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    -7.15,6.45,-23.3, 0,9.35,-23.3, -7.15,6.45,7.3,
    0,9.35,-23.3, 0,9.35,7.3, -7.15,6.45,7.3,
    0,9.35,-23.3, 7.15,6.45,-23.3, 0,9.35,7.3,
    7.15,6.45,-23.3, 7.15,6.45,7.3, 0,9.35,7.3
  ]);
  roof.geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  roof.geometry.computeVertexNormals();
  roof.material.side = THREE.DoubleSide;
  roof.castShadow = true;
  roof.receiveShadow = true;
  church.add(roof);
}

export function buildClerestory(THREE, church, stoneMaterial, trimMaterial) {
  for (let z = 2; z >= -18; z -= 5) {
    for (const x of [-5.78, 5.78]) {
      // Deep jambs and sills make the glazing sit inside the masonry.
      addMesh(THREE, church, new THREE.BoxGeometry(0.34, 3.9, 0.18), stoneMaterial, [x, 4.7, z - 0.91]);
      addMesh(THREE, church, new THREE.BoxGeometry(0.34, 3.9, 0.18), stoneMaterial, [x, 4.7, z + 0.91]);
      addMesh(THREE, church, new THREE.BoxGeometry(0.48, 0.2, 2.08), trimMaterial, [x, 2.78, z]);
      addMesh(THREE, church, new THREE.BoxGeometry(0.48, 0.18, 2.08), trimMaterial, [x, 6.62, z]);

      // Pointed stone arch profile, with paired mouldings and a central mullion.
      for (const offset of [-0.16, 0.16]) {
        const points = [
          new THREE.Vector3(x + offset, 2.92, z - 0.88),
          new THREE.Vector3(x + offset, 4.55, z - 0.88),
          new THREE.Vector3(x + offset, 5.95, z - 0.52),
          new THREE.Vector3(x + offset, 6.62, z),
          new THREE.Vector3(x + offset, 5.95, z + 0.52),
          new THREE.Vector3(x + offset, 4.55, z + 0.88),
          new THREE.Vector3(x + offset, 2.92, z + 0.88)
        ];
        const curve = new THREE.CatmullRomCurve3(points);
        const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 42, 0.075, 8, false), stoneMaterial);
        arch.castShadow = true;
        arch.receiveShadow = true;
        church.add(arch);
      }

      for (const dz of [-0.48, 0, 0.48]) {
        addMesh(THREE, church, new THREE.BoxGeometry(0.055, 3.25, 0.055), trimMaterial, [x + (x < 0 ? 0.22 : -0.22), 4.65, z + dz]);
      }
      for (const y of [3.65, 4.65, 5.65]) {
        addMesh(THREE, church, new THREE.BoxGeometry(0.055, 0.055, 1.55), trimMaterial, [x + (x < 0 ? 0.22 : -0.22), y, z]);
      }
    }
  }
}
