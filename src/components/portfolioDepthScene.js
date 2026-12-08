import {
  AdditiveBlending, BoxGeometry, BufferGeometry, DoubleSide, EdgesGeometry,
  Group, Line, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  OrthographicCamera, PlaneGeometry, Scene, TorusGeometry, Vector3, WebGLRenderer,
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

function museumScene() {
  const object = new Group();
  const rings = [
    { radius: 1.59, thickness: 0.012, opacity: 0.72, tilt: 0.38, axis: 0.56 },
    { radius: 1.93, thickness: 0.009, opacity: 0.52, tilt: 1.02, axis: -0.44 },
    { radius: 2.19, thickness: 0.009, opacity: 0.38, tilt: -0.77, axis: -0.28 },
  ].map(({ radius, thickness, opacity, tilt, axis }) => {
    const ring = new Mesh(
      new TorusGeometry(radius, thickness, 5, 96),
      new MeshBasicMaterial({ color: 0x61ffe2, transparent: true, opacity, depthWrite: false, blending: AdditiveBlending })
    );
    ring.rotation.set(tilt, axis, 0);
    object.add(ring);
    return ring;
  });

  return {
    object,
    update(progress, mode) {
      rings.forEach((ring, index) => {
        ring.scale.setScalar(1 - mode * (0.13 + index * 0.04));
        ring.rotation.z = (index - 1) * (0.24 + progress * 2.5);
        ring.rotation.y = (index - 1) * 0.52 + progress * 0.72;
      });
    },
  };
}

function curvedPage(direction, material, outline, print) {
  const geometry = new PlaneGeometry(1.65, 2.42, 16, 1);
  const points = geometry.attributes.position;
  for (let index = 0; index < points.count; index += 1) {
    const distance = points.getX(index) + 0.825;
    points.setX(index, distance * direction);
    points.setZ(index, 0.16 * Math.sin(distance * 1.65));
  }
  const page = new Group();
  page.add(new Mesh(geometry, material));

  const border = [];
  for (let index = 0; index < 17; index += 1) {
    border.push(new Vector3().fromBufferAttribute(points, index));
  }
  for (let index = 33; index >= 17; index -= 1) {
    border.push(new Vector3().fromBufferAttribute(points, index));
  }
  border.push(border[0]);
  page.add(new Line(new BufferGeometry().setFromPoints(border), outline));
  if (print) {
    for (let row = 0; row < 7; row += 1) {
      const rule = Array.from({ length: 10 }, (_, index) => {
        const distance = 0.28 + index * (row === 0 || row === 6 ? 0.085 : 0.12);
        return new Vector3(direction * distance, 0.73 - row * 0.23, 0.018 + 0.16 * Math.sin(distance * 1.65));
      });
      page.add(new Line(new BufferGeometry().setFromPoints(rule), print));
    }
  }
  return page;
}

function libraryScene() {
  const object = new Group();
  const fill = new MeshBasicMaterial({
    color: 0x392966, opacity: 0.92, side: DoubleSide, transparent: true,
  });
  const cover = new MeshBasicMaterial({ color: 0x17122d, side: DoubleSide });
  const edge = lineMaterial(0xcab4ff, 0.82);
  const print = lineMaterial(0x9fe5ff, 0.66);
  for (const side of [-1, 1]) {
    const binding = curvedPage(side, cover, edge);
    binding.scale.set(1.075, 1.075, 1);
    binding.position.z = -0.07;
    object.add(binding, curvedPage(side, fill, edge, print));
  }
  const leaves = Array.from({ length: 3 }, (_, index) => {
    const page = curvedPage(1, fill, edge, print);
    page.position.z = (index + 1) * 0.018;
    object.add(page);
    return page;
  });

  return {
    object,
    update(progress, mode) {
      leaves.forEach((leaf, index) => {
        leaf.rotation.y = -(index + 1) * (0.12 + progress * 0.19 + mode * 0.36);
      });
    },
  };
}

const compositions = {
  catalog: { create: catalogScene, x: -0.16, y: 0.32, z: -0.1, turn: -0.82, view: 4.7 },
  museum: { create: museumScene, x: 0.14, y: -0.26, z: 0, turn: 1.1, view: 5.1 },
  library: { create: libraryScene, x: -0.27, y: -0.23, z: -0.13, turn: 0.42, view: 3.54 },
};

export function mountPortfolioDepth(canvas, theme) {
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
  const { object, update } = composition.create();
  scene.add(object);

  let visible = true;
  let frameId = 0;
  let progress = Number(opening.style.getPropertyValue("--travel")) || 0;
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
    mode += (targetMode - mode) * 0.12;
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
    const halfHeight = composition.view / 2 * Math.max(1, 0.9 / aspect);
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
  opening.addEventListener("portfolio:travel", followScroll);
  canvas.addEventListener("portfolio:mode", followMode);
  pointerArea.addEventListener("pointermove", followPointer);
  pointerArea.addEventListener("pointerleave", centerPointer);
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
    const materials = new Set();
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
