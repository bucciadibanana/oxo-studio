import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CylinderGeometry, EdgesGeometry, ExtrudeGeometry,
  Group, Line, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  OrthographicCamera, Scene, Shape, Vector3, WebGLRenderer,
} from "three";

function lineMaterial(color, opacity) {
  return new LineBasicMaterial({ color, opacity, transparent: true, depthWrite: false, blending: AdditiveBlending });
}

function frame(width, height, depth, material) {
  const box = new BoxGeometry(width, height, depth);
  const edges = new EdgesGeometry(box);
  box.dispose();
  return new LineSegments(edges, material);
}

function catalogScene() {
  const object = new Group();
  const bright = lineMaterial(0x4bddff, 0.6);
  const dim = lineMaterial(0x6592ff, 0.28);
  const plates = [-0.62, -0.31, 0].map((z, index) => {
    const plate = frame(3.15, 3.78, 0.04, index === 2 ? bright : dim);
    plate.position.z = z;
    object.add(plate);
    return plate;
  });
  const beam = frame(3.24, 0.045, 0.64, bright);
  beam.position.z = -0.27;
  object.add(beam);

  return {
    object,
    update(progress, mode) {
      beam.position.y = 1.65 - (progress * 0.7 + mode * 0.3) * 3.3;
      plates.forEach((plate, index) => {
        plate.position.z = (index - 2) * (0.25 + progress * 0.19 + mode * 0.22);
      });
    },
  };
}

function architectureMaterials() {
  return {
    surface: new MeshBasicMaterial({ color: 0x101922 }),
    edge: lineMaterial(0x9db9cb, 0.43),
    detail: lineMaterial(0x748c9e, 0.28),
    accent: lineMaterial(0x59d7f0, 0.30),
  };
}

function architecturalSolid(parent, geometry, material, x, y, z) {
  const part = new Group();
  part.position.set(x, y, z);
  part.add(new Mesh(geometry, material.surface), new LineSegments(new EdgesGeometry(geometry), material.edge));
  parent.add(part);
}

function block(parent, material, x, y, z, width, height, depth) {
  architecturalSolid(parent, new BoxGeometry(width, height, depth), material, x, y, z);
}

function addFlutes(parent, material, x, z) {
  const segments = [];
  for (let index = 0; index < 18; index += 1) {
    const angle = index * Math.PI / 9;
    const dx = Math.cos(angle);
    const dz = Math.sin(angle);
    segments.push(
      new Vector3(x + dx * 0.205, -1.32, z + dz * 0.205),
      new Vector3(x + dx * 0.169, 0.92, z + dz * 0.169)
    );
  }
  parent.add(new LineSegments(new BufferGeometry().setFromPoints(segments), material));
}

function museumScene() {
  const object = new Group();
  const materials = architectureMaterials();
  for (let step = 0; step < 3; step += 1) {
    block(object, materials, 0, -1.93 + step * 0.13, 0, 5.55 - step * 0.27, 0.13, 2.25 - step * 0.18);
  }
  for (const z of [-0.74, 0.72]) {
    for (const x of [-1.94, -0.65, 0.65, 1.94]) {
      block(object, materials, x, -1.53, z, 0.62, 0.19, 0.62);
      architecturalSolid(object, new CylinderGeometry(0.167, 0.203, 2.31, 24), materials, x, -0.18, z);
      addFlutes(object, materials.detail, x, z);
      architecturalSolid(object, new CylinderGeometry(0.26, 0.17, 0.16, 24), materials, x, 1.055, z);
      block(object, materials, x, 1.18, z, 0.56, 0.11, 0.57);
    }
  }
  for (const [y, width, height, depth] of [[1.31, 4.93, 0.15, 2.02], [1.50, 5.10, 0.23, 2.12], [1.67, 5.34, 0.11, 2.26]]) {
    block(object, materials, 0, y, 0, width, height, depth);
  }
  const pediment = new Shape();
  pediment.moveTo(-2.66, 0);
  pediment.lineTo(0, 1.0);
  pediment.lineTo(2.66, 0);
  pediment.closePath();
  const roof = new ExtrudeGeometry(pediment, { depth: 2.15, bevelEnabled: false });
  architecturalSolid(object, roof, materials, 0, 1.72, -1.075);
  object.add(new Line(new BufferGeometry().setFromPoints([
    new Vector3(-2.25, 1.82, 1.078), new Vector3(0, 2.57, 1.078), new Vector3(2.25, 1.82, 1.078),
  ]), materials.detail));

  return {
    object,
    update(progress) { materials.edge.opacity = 0.43 + progress * 0.15; },
  };
}

function arch(parent, x, front, materials) {
  const archProfile = new Shape();
  const radius = 0.76;
  archProfile.absarc(0, 0, radius, 0, Math.PI);
  archProfile.lineTo(-0.63, 0);
  archProfile.absarc(0, 0, 0.63, Math.PI, 0, true);
  archProfile.closePath();
  const lintel = new ExtrudeGeometry(archProfile, { depth: 0.48, bevelEnabled: false, curveSegments: 22 });
  architecturalSolid(parent, lintel, materials, x, 0.79, front - 0.24);
}

function shelves(parent, x, z, materials) {
  const cases = [];
  for (const y of [-1.0, -0.52, -0.04, 0.44]) {
    block(parent, materials, x, y, z, 1.25, 0.065, 0.44);
    const row = new Group();
    const lines = [];
    for (let book = 0; book < 8; book += 1) {
      const left = x - 0.58 + book * 0.145;
      const top = y + 0.23 + ((book * 7) % 4) * 0.04;
      const right = left + 0.103;
      const bottom = y + 0.037;
      const front = z + 0.19;
      for (const [a, b, c, d] of [
        [left, bottom, left, top], [left, top, right, top],
        [right, top, right, bottom], [left, top - 0.07, right, top - 0.07],
      ]) lines.push(new Vector3(a, b, front), new Vector3(c, d, front));
    }
    const books = new LineSegments(new BufferGeometry().setFromPoints(lines), materials.detail);
    row.add(books);
    parent.add(row);
    cases.push(books);
  }
  return cases;
}

function libraryScene() {
  const object = new Group();
  const materials = architectureMaterials();
  for (const [y, width, depth] of [[-1.42, 6.10, 2.65], [-1.3, 5.8, 2.38]]) {
    block(object, materials, 0, y, 0, width, 0.12, depth);
  }
  const shelfGroups = [];
  for (const x of [-1.64, 0, 1.64]) {
    arch(object, x, 0.76, materials);
    shelfGroups.push(shelves(object, x, -0.15, materials));
    block(object, materials, x, -0.1, -0.78, 1.58, 2.36, 0.16);
  }
  for (const x of [-2.46, -0.82, 0.82, 2.46]) {
    block(object, materials, x, -1.17, 0.77, 0.25, 0.15, 0.58);
    block(object, materials, x, -0.16, 0.77, 0.15, 1.96, 0.48);
    block(object, materials, x, 0.8, 0.77, 0.27, 0.13, 0.57);
  }
  block(object, materials, 0, 1.63, 0, 5.3, 0.10, 2.1);
  block(object, materials, 0, 1.77, 0, 5.58, 0.17, 2.26);

  return {
    object,
    update(progress, mode) {
      materials.accent.opacity = 0.4 + progress * 0.16;
      const activeShelf = mode < 0.5 ? 0 : 2;
      shelfGroups.forEach((shelf, index) => {
        const material = index === activeShelf ? materials.accent : materials.detail;
        shelf.forEach((books) => { books.material = material; });
      });
    },
    extraMaterials: [materials.detail, materials.accent],
  };
}

const compositions = {
  catalog: { create: catalogScene, x: -0.16, y: 0.32, z: -0.1, turn: -0.82, view: 4.7 },
  museum: { create: museumScene, x: 0.16, y: -0.52, z: 0.015, turn: 0.27, view: 5.8, minAspect: 1.12 },
  library: { create: libraryScene, x: 0.23, y: -0.43, z: 0.012, turn: 0.22, view: 4.63, minAspect: 1.46 },
};

export function mountPortfolioDepth(canvas, theme, animated) {
  const opening = canvas.closest(".portfolio-opening");
  const pointerArea = canvas.closest("[data-opening-pointer]");
  const settings = { alpha: true, antialias: true, powerPreference: "low-power" };
  const context = canvas.getContext("webgl2", settings);
  if (!context) return undefined;

  const renderer = new WebGLRenderer({ canvas, context, ...settings });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  camera.position.z = 10;

  const composition = compositions[theme];
  const { object, update, extraMaterials = [] } = composition.create();
  scene.add(object);

  let visible = true;
  let frameId = 0;
  let progress = animated ? Number(opening.style.getPropertyValue("--travel")) || 0 : 0;
  let x = 0;
  let y = 0;
  let pointerX = 0;
  let pointerY = 0;
  let mode = Number(canvas.dataset.mode);
  let targetMode = mode;

  function draw() {
    frameId = 0;
    x += (pointerX - x) * 0.2;
    y += (pointerY - y) * 0.2;
    mode += (targetMode - mode) * (animated ? 0.12 : 1);
    object.rotation.set(
      composition.x - y * 0.4 + progress * 0.24,
      composition.y + x * 0.48 + progress * composition.turn,
      composition.z + progress * 0.09
    );
    update(progress, mode);
    renderer.render(scene, camera);
    if (Math.abs(pointerX - x) + Math.abs(pointerY - y) + Math.abs(targetMode - mode) > 0.004) schedule();
  }

  function schedule() {
    if (visible && !frameId) frameId = requestAnimationFrame(draw);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const halfHeight = composition.view / 2 * Math.max(1, (composition.minAspect ?? 0.9) / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    schedule();
  }

  function followScroll(event) {
    progress = event.detail;
    schedule();
  }

  function followMode(event) {
    targetMode = event.detail;
    schedule();
  }

  function followPointer(event) {
    if (event.pointerType === "touch") return;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const clamp = (value) => Math.max(-0.5, Math.min(0.5, value - 0.5));
    pointerX = clamp((event.clientX - left) / width);
    pointerY = clamp((event.clientY - top) / height);
    schedule();
  }

  function centerPointer() {
    pointerX = 0;
    pointerY = 0;
    schedule();
  }

  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(canvas);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  });
  visibilityObserver.observe(canvas);
  if (animated) {
    opening.addEventListener("portfolio:travel", followScroll);
    pointerArea.addEventListener("pointermove", followPointer);
    pointerArea.addEventListener("pointerleave", centerPointer);
  }
  canvas.addEventListener("portfolio:mode", followMode);
  resize();
  canvas.dataset.webgl = "ready";

  return () => {
    cancelAnimationFrame(frameId);
    sizeObserver.disconnect();
    visibilityObserver.disconnect();
    opening.removeEventListener("portfolio:travel", followScroll);
    canvas.removeEventListener("portfolio:mode", followMode);
    pointerArea.removeEventListener("pointermove", followPointer);
    pointerArea.removeEventListener("pointerleave", centerPointer);
    const geometries = new Set();
    const materials = new Set(extraMaterials);
    scene.traverse((node) => {
      if (node.geometry) geometries.add(node.geometry);
      if (node.material) materials.add(node.material);
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    renderer.clear();
    renderer.dispose();
    delete canvas.dataset.webgl;
  };
}
