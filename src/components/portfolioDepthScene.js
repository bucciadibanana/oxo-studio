import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, EdgesGeometry, ExtrudeGeometry,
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

function openBook(parent, material) {
  for (const direction of [-1, 1]) {
    const page = new Group();
    page.rotation.z = direction * 0.13;
    page.position.set(0, -0.75, 0.08);
    block(page, material, direction * 0.64, -0.12, 0, 1.31, 0.13, 1.89);
    block(page, material, direction * 0.615, 0, 0, 1.24, 0.10, 1.8);
    const rules = [];
    for (let row = 0; row < 7; row += 1) {
      const z = -0.49 + row * 0.17;
      rules.push(new Vector3(direction * 0.18, 0.052, z), new Vector3(direction * (row === 0 || row === 6 ? 0.81 : 1.02), 0.052, z));
    }
    page.add(new LineSegments(new BufferGeometry().setFromPoints(rules), material.detail));
    parent.add(page);
  }
  block(parent, material, 0, -0.88, 0.08, 0.16, 0.18, 1.9);
}

function catalogScene() {
  const object = new Group();
  const materials = architectureMaterials();
  block(object, materials, 0, -1.56, 0, 4.65, 0.16, 3.2);
  block(object, materials, 0, -1.38, 0, 4.35, 0.21, 2.98);
  block(object, materials, 0, -1.07, 0, 3.63, 0.34, 2.56);
  block(object, materials, 0, -0.88, -1.15, 2.82, 0.14, 0.62);
  for (const x of [-1.12, 1.12]) {
    block(object, materials, x, 0.19, -1.17, 0.14, 2.01, 0.24);
    block(object, materials, x, 1.21, -0.37, 0.14, 0.16, 1.65);
  }
  block(object, materials, 0, 1.16, 0.48, 3.2, 0.32, 0.55);
  block(object, materials, 0, 0.954, 0.48, 0.81, 0.1, 0.34);
  openBook(object, materials);
  const beam = frame(2.57, 0.032, 0.06, materials.accent);
  beam.position.y = -0.53;
  const projection = new BufferGeometry().setFromPoints([
    new Vector3(-0.3, 0.9, 0.48), new Vector3(0.3, 0.9, 0.48), new Vector3(1.28, -0.53, 0),
    new Vector3(-0.3, 0.9, 0.48), new Vector3(1.28, -0.53, 0), new Vector3(-1.28, -0.53, 0),
  ]);
  const projectionMaterial = new MeshBasicMaterial({
    color: 0x45dafa, transparent: true, opacity: 0.14, side: DoubleSide,
    depthWrite: false, blending: AdditiveBlending,
  });
  const light = new Mesh(projection, projectionMaterial);
  light.frustumCulled = false;
  object.add(beam, light);

  const matches = new Group();
  for (const x of [-0.62, 0.62]) {
    const marker = frame(1.02, 0.025, 1.32, materials.accent);
    marker.position.set(x, -0.56, 0.05);
    matches.add(marker);
  }
  const result = new Group();
  result.position.set(1.18, 0.22, 0.66);
  result.rotation.y = 0.23;
  result.add(frame(1.67, 1.07, 0.04, materials.accent));
  const resultLines = [];
  for (let row = 0; row < 3; row += 1) {
    const y = 0.27 - row * 0.27;
    resultLines.push(
      new Vector3(-0.6, y, 0.027), new Vector3(-0.39, y, 0.027),
      new Vector3(-0.23, y, 0.027), new Vector3(0.57 - row * 0.11, y, 0.027)
    );
  }
  result.add(new LineSegments(new BufferGeometry().setFromPoints(resultLines), materials.accent));
  object.add(matches, result);

  return {
    object,
    update(progress, mode, scan) {
      const capture = mode < 0.25;
      beam.visible = capture;
      light.visible = capture;
      matches.visible = !capture && mode < 0.75;
      result.visible = mode >= 0.75;
      beam.position.z = -0.72 + (scan ?? (0.36 + progress * 0.46)) * 1.56;
      if (capture) {
        const points = projection.attributes.position;
        for (const index of [2, 4, 5]) points.setZ(index, beam.position.z);
        points.needsUpdate = true;
      }
      projectionMaterial.opacity = scan === null || scan === 1 ? 0.07 : 0.17;
      materials.accent.opacity = 0.66 + progress * 0.20;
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

export function museumScene() {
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

export function libraryScene() {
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
  catalog: { create: catalogScene, x: 0.30, y: -0.50, z: 0.012, turn: 0.21, view: 5.4, minAspect: 1.18 },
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
  // The actual header model stays on screen throughout the library split.
  const libraryWing = theme === "library" ? composition.create() : null;
  let handoff = 0;
  if (libraryWing) { libraryWing.object.visible = false; scene.add(libraryWing.object); }
  const easeRange = (v,a,b) => {const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};

  let visible = true;
  let frameId = 0;
  let progress = animated ? Number(opening.style.getPropertyValue("--travel")) || 0 : 0;
  let x = 0;
  let y = 0;
  let pointerX = 0;
  let pointerY = 0;
  let mode = Number(canvas.dataset.mode);
  let targetMode = mode;
  const canScan = theme === "catalog" && animated;
  let scanStartedAt = canScan && mode === 0 ? performance.now() : null;
  let scanComplete = false;

  function draw(now) {
    frameId = 0;
    x += (pointerX - x) * 0.2;
    y += (pointerY - y) * 0.2;
    mode += (targetMode - mode) * (animated ? 0.12 : 1);
    object.rotation.set(
      composition.x - y * 0.4 + progress * 0.24,
      composition.y + x * 0.48 + progress * composition.turn,
      composition.z + progress * 0.09
    );
    if(libraryWing){
      const turn=easeRange(handoff,.045,.095);
      const split=easeRange(handoff,.095,.19);
      const portrait=window.matchMedia("(max-width: 767px)").matches;
      const separation=portrait?2.45:3.35;
      const align=easeRange(handoff,.095,.19);
      const rx=object.rotation.x*(1-turn)+.08*turn;
      const ry=object.rotation.y*(1-turn)-.12*turn;
      object.rotation.set(rx*(1-align),ry*(1-align)+Math.PI*.5*align,0);
      object.position.x=separation*split;
      libraryWing.object.visible=handoff>.095;
      libraryWing.object.position.copy(object.position);
      libraryWing.object.position.x=-separation*split;
      libraryWing.object.rotation.set(rx*(1-align),ry*(1-align)-Math.PI*.5*align,0);
      libraryWing.update(progress,mode);
    }
    const scan = scanStartedAt === null ? (scanComplete ? 1 : null) : Math.max(0, Math.min(1, (now - scanStartedAt) / 1680));
    update(progress, mode, scan);
    renderer.render(scene, camera);
    if (scan === 1) {
      scanStartedAt = null;
      scanComplete = true;
    }
    if (scanStartedAt !== null || Math.abs(pointerX - x) + Math.abs(pointerY - y) + Math.abs(targetMode - mode) > 0.004) schedule();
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

  function followHandoff(event) { handoff=Number(event.detail)||0; schedule(); }

  function followMode(event) {
    targetMode = event.detail;
    scanStartedAt = canScan && targetMode === 0 ? performance.now() : null;
    scanComplete = false;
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
  if(libraryWing)canvas.addEventListener("library:handoff",followHandoff);
  resize();
  canvas.dataset.webgl = "ready";

  return () => {
    cancelAnimationFrame(frameId);
    sizeObserver.disconnect();
    visibilityObserver.disconnect();
    opening.removeEventListener("portfolio:travel", followScroll);
    canvas.removeEventListener("portfolio:mode", followMode);
    canvas.removeEventListener("library:handoff",followHandoff);
    pointerArea.removeEventListener("pointermove", followPointer);
    pointerArea.removeEventListener("pointerleave", centerPointer);
    const geometries = new Set();
    const materials = new Set([...extraMaterials,...(libraryWing?.extraMaterials||[])]);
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
