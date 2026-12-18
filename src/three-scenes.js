import * as THREE from "three";
const D = window.U04;
const css = (n) =>
  getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const byId = Object.fromEntries(D.members.map((m) => [m.id, m]));
// The four skills-page orbit colors follow the first four member colors in data.js.
const orbitColors =
  D.site?.orbitColors || D.members.slice(0, 4).map((m) => m.color);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

function dotTex() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.beginPath();
  x.arc(32, 32, 28, 0, 7);
  x.fill();
  const t = new THREE.CanvasTexture(c);
  return t;
}
const TEX = dotTex();
function onPanel(id, cb) {
  const el = document.getElementById(id);
  cb(el.classList.contains("on"));
  addEventListener("panel", (e) => cb(e.detail === id));
}
function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  return r;
}
function fib(n, r) {
  const a = [],
    g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2,
      rr = Math.sqrt(1 - y * y),
      t = g * i;
    a.push(
      new THREE.Vector3(Math.cos(t) * rr * r, y * r, Math.sin(t) * rr * r),
    );
  }
  return a;
}
function ringPts(n, r, jit = 0) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2,
      rr = r + (Math.random() - 0.5) * jit;
    p.push(
      Math.cos(t) * rr,
      (Math.random() - 0.5) * jit * 0.3,
      Math.sin(t) * rr,
    );
  }
  return new Float32Array(p);
}
function pointsMat(size, opacity) {
  return new THREE.PointsMaterial({
    size,
    map: TEX,
    transparent: true,
    opacity,
    depthWrite: false,
    alphaTest: 0.05,
    sizeAttenuation: true,
  });
}

/* ================= GLOBE ================= */
(function () {
  const wrap = document.querySelector(".globe-wrap"),
    canvas = document.getElementById("globe"),
    labelsEl = document.getElementById("labels");
  const renderer = makeRenderer(canvas),
    scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  cam.position.set(0, 0, 6.4);
  const world = new THREE.Group();
  scene.add(world);
  world.rotation.x = 0.35;
  const spin = new THREE.Group();
  world.add(spin);

  // sphere surface dots
  const sp = fib(1600, 1.55),
    sg = new THREE.BufferGeometry().setFromPoints(sp);
  const sMat = pointsMat(0.028, 0.55),
    sphere = new THREE.Points(sg, sMat);
  spin.add(sphere);
  // latitude rings
  const latMat = new THREE.LineBasicMaterial({
    transparent: true,
    opacity: 0.12,
  });
  [-0.9, -0.45, 0, 0.45, 0.9].forEach((y) => {
    const r = Math.sqrt(1.55 * 1.55 - (y * y * 1.55 * 1.55) / 1),
      pts = [];
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(Math.cos(t) * r, y * 1.55 * 0.62, Math.sin(t) * r),
      );
    }
    const yy = y * 1.55 * 0.62,
      rr = Math.sqrt(1.55 * 1.55 - yy * yy);
    const p2 = pts.map(
      (v) => new THREE.Vector3((v.x / r) * rr, yy, (v.z / r) * rr),
    );
    spin.add(
      new THREE.Line(new THREE.BufferGeometry().setFromPoints(p2), latMat),
    );
  });

  // skill nodes
  const N = D.skills.length,
    nodePos = fib(N, 1.62);
  const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodePos);
  const nodeCols = new Float32Array(N * 3);
  nodeGeo.setAttribute("color", new THREE.BufferAttribute(nodeCols, 3));
  const nodeMat = new THREE.PointsMaterial({
    size: 5,
    map: TEX,
    transparent: true,
    opacity: 1,
    vertexColors: true,
    sizeAttenuation: false,
    depthTest: false,
    depthWrite: false,
    alphaTest: 0.02,
  });
  const skillPoints = new THREE.Points(nodeGeo, nodeMat);
  skillPoints.renderOrder = 3;
  spin.add(skillPoints);
  // connection lines between nodes sharing a member
  const lineGeo = new THREE.BufferGeometry(),
    lineMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.35 });
  spin.add(new THREE.LineSegments(lineGeo, lineMat));

  // orbit rings of revolving dots
  const rings = [];
  [
    [2.05, 0.35, 0.6, 140, 0.004],
    [2.35, -0.5, 1.9, 110, -0.003],
    [2.65, 1.25, 0.2, 90, 0.0022],
    [1.85, -1.1, -0.8, 70, -0.005],
  ].forEach(([r, tx, tz, n, sp], k) => {
    const g = new THREE.Group();
    g.rotation.set(tx, 0, tz);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(ringPts(n, r, 0.05), 3),
    );
    const m = pointsMat(k === 0 ? 0.05 : 0.035, 0.75);
    const p = new THREE.Points(geo, m);
    g.add(p);
    // satellites
    const sat = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 16),
      new THREE.MeshBasicMaterial(),
    );
    sat.position.set(r, 0, 0);
    g.add(sat);
    world.add(g);
    rings.push({ g, p, m, sp, sat, isAcc: k % 2 === 0 });
  });

  // labels
  const labels = D.skills.map((s, i) => {
    const el = document.createElement("span");
    el.className = "lbl";
    el.textContent = s[0];
    labelsEl.appendChild(el);
    return el;
  });

  let sel = "all";
  function paint() {
    const ink = new THREE.Color(css("--ink")),
      acc = new THREE.Color(css("--acc"));
    sMat.color = ink;
    latMat.color = ink;
    lineMat.color = sel === "all" ? ink : new THREE.Color(byId[sel].color);
    rings.forEach((r, i) => {
      const orbitColor = new THREE.Color(
        orbitColors[i % orbitColors.length] || acc,
      );
      r.m.color = orbitColor;
      r.sat.material.color = orbitColor;
    });
    const seg = [];
    D.skills.forEach((s, i) => {
      const on = sel === "all" || s[2].includes(sel);
      const c = new THREE.Color(byId[s[2][0]].color);
      const cc =
        sel === "all"
          ? c
          : on
            ? new THREE.Color(byId[sel].color)
            : ink.clone().multiplyScalar(0.5);
      nodeCols.set([cc.r, cc.g, cc.b], i * 3);
      labels[i].style.setProperty(
        "--c",
        byId[sel === "all" ? s[2][0] : sel].color,
      );
      labels[i].classList.toggle("hi", sel !== "all" && on);
      labels[i].classList.toggle("dim", sel !== "all" && !on);
    });
    nodeGeo.attributes.color.needsUpdate = true;
    // lines: connect consecutive skills of the selected member (or each member chain for all)
    const ids = sel === "all" ? D.members.map((m) => m.id) : [sel];
    ids.forEach((id) => {
      const idx = D.skills
        .map((s, i) =>
          s[2][0] === id || (sel !== "all" && s[2].includes(id)) ? i : -1,
        )
        .filter((i) => i >= 0);
      for (let k = 0; k < idx.length - 1; k++) {
        seg.push(nodePos[idx[k]], nodePos[idx[k + 1]]);
      }
    });
    lineGeo.setFromPoints(seg);
    lineMat.opacity = sel === "all" ? 0.18 : 0.55;
  }
  paint();
  addEventListener("themechange", paint);
  addEventListener("member", (e) => {
    sel = e.detail;
    paint();
  });

  // drag
  let drag = false,
    lx = 0,
    ly = 0,
    vx = 0.0025,
    vy = 0;
  wrap.addEventListener("pointerdown", (e) => {
    drag = true;
    lx = e.clientX;
    ly = e.clientY;
    wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!drag) return;
    vx = (e.clientX - lx) * 0.005;
    vy = (e.clientY - ly) * 0.004;
    lx = e.clientX;
    ly = e.clientY;
  });
  wrap.addEventListener("pointerup", () => (drag = false));
  wrap.style.touchAction = "pan-y";

  function resize() {
    const w = wrap.clientWidth,
      h = wrap.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.position.z = w < 600 ? 8 : 6.4;
    cam.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);

  let on = false;
  onPanel("skills", (v) => {
    if (v) {
      resize();
      if (!on) {
        on = true;
        loop();
      }
    } else on = false;
  });
  const v3 = new THREE.Vector3(),
    wp = new THREE.Vector3(),
    camDir = new THREE.Vector3();
  function loop() {
    if (!on) return;
    requestAnimationFrame(loop);
    if (!drag) {
      vx += (0.0025 - vx) * 0.03;
      vy *= 0.92;
    }
    if (!reduce) {
      spin.rotation.y += vx;
      world.rotation.x += vy * 0.3;
    }
    rings.forEach((r) => {
      if (!reduce) r.g.rotation.y += r.sp * (drag ? 2 : 1);
    });
    renderer.render(scene, cam);
    world.updateMatrixWorld(true);
    cam.updateMatrixWorld(true);
    const w = wrap.clientWidth,
      h = wrap.clientHeight;
    nodePos.forEach((p, i) => {
      const worldPos = v3.copy(p).applyMatrix4(spin.matrixWorld),
        front = worldPos
          .clone()
          .normalize()
          .dot(camDir.copy(cam.position).normalize());
      const projected = worldPos.clone().project(cam),
        x = (projected.x * 0.5 + 0.5) * w,
        y = (-projected.y * 0.5 + 0.5) * h,
        el = labels[i];
      if (Number.isFinite(x) && Number.isFinite(y))
        el.style.transform = `translate(${x + 8}px,${y - 10}px)`;
      if (!el.classList.contains("dim")) el.style.opacity = 1;
      el.style.zIndex = front > 0 ? 3 : 2;
    });
  }
})();

/* ================= PROJECT ORBIT ================= */
(function () {
  const sec = document.getElementById("projects"),
    canvas = document.getElementById("orbit");
  const renderer = makeRenderer(canvas),
    scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  cam.position.set(0, 0, 10);
  const g = new THREE.Group();
  scene.add(g);
  g.rotation.x = 1.15;
  const rings = [];
  [
    [5.6, 420, 0.0012, 0.04, 0],
    [6.6, 360, -0.0009, 0.03, 0.25],
    [7.7, 300, 0.0007, 0.025, -0.2],
    [4.6, 220, -0.0016, 0.035, 0.5],
  ].forEach(([r, n, s, sz, tilt], k) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(ringPts(n, r, k === 2 ? 0.6 : 0.15), 3),
    );
    const m = pointsMat(sz, k === 0 ? 0.6 : 0.42);
    const p = new THREE.Points(geo, m);
    const h = new THREE.Group();
    h.rotation.z = tilt;
    h.add(p);
    g.add(h);
    rings.push({ p, m, s, k });
  });
  // drifting globe of dots on the right
  const small = new THREE.Points(
    new THREE.BufferGeometry().setFromPoints(fib(500, 1.4)),
    pointsMat(0.03, 0.5),
  );
  small.position.set(5.5, 3.5, -2);
  scene.add(small);
  function paint() {
    const ink = new THREE.Color(css("--ink")),
      acc = new THREE.Color(css("--acc"));
    rings.forEach((r) => (r.m.color = r.k === 0 ? acc : ink));
    small.material.color = ink;
  }
  paint();
  addEventListener("themechange", paint);
  function resize() {
    const w = sec.clientWidth,
      h = sec.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = w < 700 ? 70 : 45;
    cam.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);
  new ResizeObserver(resize).observe(sec);
  let mx = 0,
    my = 0;
  sec.addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  });
  let on = false;
  onPanel("projects", (v) => {
    if (v) {
      resize();
      if (!on) {
        on = true;
        loop();
      }
    } else on = false;
  });
  function loop() {
    if (!on) return;
    requestAnimationFrame(loop);
    if (!reduce) {
      rings.forEach((r) => (r.p.rotation.y += r.s));
      small.rotation.y += 0.003;
      small.rotation.x += 0.001;
    }
    g.rotation.x += (1.15 + my * 0.25 - g.rotation.x) * 0.04;
    g.rotation.y += (mx * 0.3 - g.rotation.y) * 0.04;
    renderer.render(scene, cam);
  }
})();
