(function () {
  const D = window.U04,
    $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const byId = Object.fromEntries(D.members.map((m) => [m.id, m]));
  const css = (n) =>
    getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const screen = $("#screen");

  /* ---------- theme ---------- */
  const root = document.documentElement,
    tl = $("#themeLbl");
  function setTheme(t) {
    root.dataset.theme = t;
    tl.textContent = t.toUpperCase();
    try {
      localStorage.setItem("a07-theme", t);
    } catch (e) {}
    window.dispatchEvent(new Event("themechange"));
  }
  tl.textContent = root.dataset.theme.toUpperCase();
  $("#themeBtn").onclick = () =>
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");

  /* ---------- clock ---------- */
  const clk = $("#clock");
  function tick() {
    const d = new Date(
      Date.now() + (330 + new Date().getTimezoneOffset()) * 60000,
    );
    clk.textContent = "IST " + d.toTimeString().slice(0, 8);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- crosshair ---------- */
  const cr = $(".cross"),
    cx = $(".cx"),
    cy = $(".cy"),
    cxy = $(".cxy");
  screen.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = screen.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    cr.classList.add("on");
    cx.style.transform = `translateY(${y}px)`;
    cy.style.transform = `translateX(${x}px)`;
    cxy.style.transform = `translate(${x + 8}px,${y + 6}px)`;
    cxy.textContent = `X ${String(Math.round(x)).padStart(4, "0")} / Y ${String(Math.round(y)).padStart(4, "0")}`;
  });
  screen.addEventListener("pointerleave", () => cr.classList.remove("on"));

  /* =========================================================
   PAGER â€” one screen at a time
   ========================================================= */
  const panels = $$(".panel"),
    N = panels.length;
  const nnav = $("#nnav"),
    ntab = $("#ntab"),
    ntabLbl = $("#ntabLbl"),
    idx = $("#idx"),
    hfill = $("#hfill"),
    wire = $("#wire");
  const STEP = 30;
  panels.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "ndot";
    b.style.top = i * STEP + "px";
    b.setAttribute("aria-label", p.dataset.label);
    b.innerHTML = `<i></i><span class="tip">${p.dataset.label}</span>`;
    b.onclick = () => go(i);
    nnav.insertBefore(b, ntab);
  });
  let cur = -1,
    busy = false,
    lastScroll = 0;
  panels.forEach((p) =>
    p
      .querySelector(".scroller")
      .addEventListener("scroll", () => (lastScroll = performance.now()), {
        passive: true,
      }),
  );

  function drawWire() {
    if (reduce) return;
    const W = screen.clientWidth,
      H = screen.clientHeight,
      R = Math.random;
    let s = "",
      pts = [];
    for (let k = 0; k < 6; k++) {
      const w = W * (0.1 + R() * 0.18),
        h = H * (0.14 + R() * 0.24),
        x = W * 0.08 + R() * (W * 0.84 - w),
        y = H * 0.12 + R() * (H * 0.8 - h);
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" pathLength="1" style="animation-delay:${k * 45}ms"/>`;
      pts.push([x + R() * w, y + R() * h]);
    }
    const hub = pts[0];
    pts.slice(1).forEach((p, k) => {
      s += `<line x1="${hub[0]}" y1="${hub[1]}" x2="${p[0]}" y2="${p[1]}" pathLength="1" style="animation-delay:${120 + k * 40}ms"/><text x="${p[0] + 6}" y="${p[1] - 6}">${1100 + Math.floor(R() * 160)}</text>`;
    });
    s += `<text x="${hub[0] + 6}" y="${hub[1] + 14}">${1240 + Math.floor(R() * 20)}</text>`;
    wire.innerHTML = s;
    wire.classList.remove("run");
    void wire.getBoundingClientRect();
    wire.classList.add("run");
  }

  function setNav(i, instant) {
    ntab.style.top = i * STEP + "px";
    const lbl = panels[i].dataset.label;
    if (instant) {
      ntabLbl.textContent = lbl;
    } else {
      ntabLbl.classList.remove("sw");
      void ntabLbl.offsetWidth;
      ntabLbl.classList.add("sw");
      setTimeout(() => (ntabLbl.textContent = lbl), 280);
    }
    idx.textContent = `${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")} â€” ${lbl}`;
    hfill.style.width = ((i + 1) / N) * 100 + "%";
    history.replaceState(null, "", "#" + panels[i].id);
  }

  function go(i, instant) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === cur || busy) return;
    const prev = panels[cur],
      next = panels[i],
      dir = i > cur ? 1 : -1;
    next.querySelector(".scroller").scrollTop = dir > 0 ? 0 : 0;
    next.classList.remove("in");
    next.classList.add("on");
    setNav(i, instant || cur < 0);
    const was = cur;
    cur = i;
    window.dispatchEvent(new CustomEvent("panel", { detail: next.id }));
    if (instant || was < 0 || reduce) {
      if (prev) {
        prev.classList.remove("on", "in");
      }
      requestAnimationFrame(() => next.classList.add("in"));
      return;
    }
    busy = true;
    drawWire();
    prev.classList.add("leaving");
    prev.classList.remove("on");
    const ease = "cubic-bezier(.77,0,.18,1)";
    prev.animate(
      [
        { transform: "none", opacity: 1, filter: "blur(0px)" },
        {
          transform: `translateY(${-7 * dir}%) scale(.9)`,
          opacity: 0,
          filter: "blur(10px)",
        },
      ],
      { duration: 950, easing: ease, fill: "forwards" },
    ).onfinish = function () {
      prev.classList.remove("leaving", "in");
      this.cancel();
    };
    const from =
      dir > 0
        ? "inset(100% 0% 0% 0% round 20px)"
        : "inset(0% 0% 100% 0% round 20px)";
    next.animate(
      [
        { clipPath: from, transform: `translateY(${9 * dir}%) scale(1.06)` },
        { clipPath: "inset(0% 0% 0% 0% round 20px)", transform: "none" },
      ],
      { duration: 1050, easing: ease },
    );
    setTimeout(() => next.classList.add("in"), 380);
    setTimeout(() => {
      busy = false;
    }, 1250);
  }
  window.A07go = go;

  const scr = () => panels[cur].querySelector(".scroller");
  const atBot = () => {
    const s = scr();
    return s.scrollTop + s.clientHeight >= s.scrollHeight - 2;
  };
  const atTop = () => scr().scrollTop <= 1;
  const settled = () => performance.now() - lastScroll > 260;

  screen.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      if (busy) {
        e.preventDefault();
        return;
      }
      if (e.deltaY > 2 && atBot() && settled()) {
        e.preventDefault();
        go(cur + 1);
      } else if (e.deltaY < -2 && atTop() && settled()) {
        e.preventDefault();
        go(cur - 1);
      }
    },
    { passive: false },
  );

  let ty = 0,
    tx = 0,
    tTop = false,
    tBot = false;
  screen.addEventListener(
    "touchstart",
    (e) => {
      ty = e.touches[0].clientY;
      tx = e.touches[0].clientX;
      tTop = atTop();
      tBot = atBot();
    },
    { passive: true },
  );
  screen.addEventListener(
    "touchend",
    (e) => {
      const dy = ty - e.changedTouches[0].clientY,
        dx = tx - e.changedTouches[0].clientX;
      if (Math.abs(dy) < 60 || Math.abs(dx) > Math.abs(dy)) return;
      if (dy > 0 && tBot) go(cur + 1);
      else if (dy < 0 && tTop) go(cur - 1);
    },
    { passive: true },
  );

  addEventListener("keydown", (e) => {
    if ($("#drawer").classList.contains("open")) return;
    if (["ArrowDown", "PageDown", " "].includes(e.key)) {
      if (atBot()) {
        e.preventDefault();
        go(cur + 1);
      }
    } else if (["ArrowUp", "PageUp"].includes(e.key)) {
      if (atTop()) {
        e.preventDefault();
        go(cur - 1);
      }
    } else if (e.key === "Home") {
      go(0);
    } else if (e.key === "End") {
      go(N - 1);
    }
  });
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const t = panels.findIndex((p) => "#" + p.id === a.getAttribute("href"));
    if (t >= 0) {
      e.preventDefault();
      go(t);
    }
  });
  $("#nhandle").onclick = () => go(cur + 1 >= N ? 0 : cur + 1);

  /* ---------- marquee-free counters (run on home arrival) ---------- */
  function countUp(scope) {
    scope.querySelectorAll("[data-count]").forEach((el) => {
      const n = +el.dataset.count,
        t0 = performance.now();
      (function f(t) {
        const p = Math.min(1, (t - t0) / 1300);
        el.textContent = String(
          Math.round(n * (1 - Math.pow(1 - p, 3))),
        ).padStart(2, "0");
        if (p < 1) requestAnimationFrame(f);
      })(t0);
    });
  }
  addEventListener("panel", (e) => {
    const p = document.getElementById(e.detail);
    p.querySelectorAll(".rv").forEach(
      (el, k) => (el.style.transitionDelay = k * 60 + "ms"),
    );
    if (e.detail === "home") setTimeout(() => countUp(p), 400);
    p.querySelectorAll("[data-w]").forEach((b) => {
      b.style.width = "0";
      setTimeout(() => (b.style.width = b.dataset.w + "%"), 450);
    });
  });

  /* ---------- hero dot field + tracking boxes ---------- */
  (function () {
    const c = $("#field"),
      x = c.getContext("2d"),
      host = $("#home"),
      svg = $("#track");
    let W,
      H,
      pts = [],
      mx = -999,
      my = -999,
      dpr = Math.min(devicePixelRatio, 2);
    let boxes = [];
    function size() {
      W = host.clientWidth;
      H = host.clientHeight;
      c.width = W * dpr;
      c.height = H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      const g = 20;
      for (let i = g / 2; i < W; i += g)
        for (let j = g / 2; j < H; j += g) pts.push({ x: i, y: j });
      boxes = [
        [0.6, 0.5, 0.1, 0.18, 1241],
        [0.74, 0.42, 0.08, 0.15, 1199],
        [0.5, 0.6, 0.07, 0.12, 1247],
        [0.82, 0.26, 0.07, 0.13, 1114],
      ].map((b) => {
        const w = Math.max(b[2] * W, 60),
          h = Math.min(b[3] * H, w * 1.3);
        return {
          x: Math.min(b[0] * W, W - w - 20),
          y: b[1] * H,
          w,
          h,
          n: b[4],
        };
      });
    }
    size();
    addEventListener("resize", size);
    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    });
    host.addEventListener("pointerleave", () => {
      mx = my = -999;
    });
    let t = 0,
      active = true;
    addEventListener("panel", (e) => {
      const was = active;
      active = e.detail === "home";
      if (active && !was) loop();
    });
    function loop() {
      if (!active) return;
      requestAnimationFrame(loop);
      t += 0.012;
      x.clearRect(0, 0, W, H);
      const ink = css("--ink"),
        acc = css("--acc");
      for (const p of pts) {
        const w =
          Math.sin(p.x * 0.011 + t * 2) * Math.cos(p.y * 0.028 - t) * 0.5 + 0.5;
        let dx = p.x - mx,
          dy = p.y - my,
          d = Math.hypot(dx, dy),
          k = Math.max(0, 1 - d / 150);
        const ox = (dx / (d || 1)) * k * 16,
          oy = (dy / (d || 1)) * k * 16,
          r = 0.5 + w * 1.2 + k * 2.4;
        x.globalAlpha = 0.1 + w * 0.32 + k * 0.5;
        x.fillStyle = k > 0.35 ? acc : ink;
        x.beginPath();
        x.arc(p.x + ox, p.y + oy, r, 0, 7);
        x.fill();
      }
      x.globalAlpha = 1;
      // tracking hub follows cursor, or drifts on its own
      const hx = mx > 0 ? mx : W * (0.56 + Math.sin(t * 0.7) * 0.12),
        hy = mx > 0 ? my : H * (0.48 + Math.cos(t * 0.9) * 0.1);
      let s = "";
      boxes.forEach((b, i) => {
        const bx = b.x + Math.sin(t + i * 2) * 8,
          by = b.y + Math.cos(t * 0.8 + i) * 8;
        s += `<rect x="${bx}" y="${by}" width="${b.w}" height="${b.h}"/>`;
        const px = bx + b.w * 0.5,
          py = by + b.h * 0.5;
        s += `<line x1="${hx}" y1="${hy}" x2="${px}" y2="${py}"/><text x="${px + 5}" y="${py - 5}">${b.n}</text>`;
      });
      s += `<text x="${hx + 8}" y="${hy + 14}">${String(Math.round(hx)).padStart(4, "0")}</text>`;
      svg.innerHTML = s;
    }
    loop();
  })();

  /* ---------- team ---------- */
  function dotAvatar(cv, seed, color) {
    const sw = (cv.width = 320),
      sh = (cv.height = 240),
      x = cv.getContext("2d");
    let r = seed;
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    function draw() {
      r = seed;
      x.clearRect(0, 0, sw, sh);
      const ink = css("--ink");
      const g = 12;
      for (let i = 0; i < sw / g; i++)
        for (let j = 0; j < sh / g; j++) {
          const px = i * g + g / 2,
            py = j * g + g / 2,
            dx = (px - sw / 2) / sh,
            dy = (py - sh * 0.42) / sh;
          const head = Math.hypot(dx, dy * 1.15) < 0.2,
            body = dy > 0.2 && Math.abs(dx) < 0.42 - (0.62 - dy) * 0.3;
          let v = head ? 0.9 : body ? 0.7 : 0.06 + rnd() * 0.08;
          if (rnd() < 0.06 && (head || body)) v = 0.3;
          x.globalAlpha = v;
          x.fillStyle = head && rnd() < 0.12 ? color : ink;
          x.beginPath();
          x.arc(px, py, head || body ? 2.5 + rnd() * 1.4 : 1, 0, 7);
          x.fill();
        }
      x.globalAlpha = 1;
    }
    draw();
    return draw;
  }
  const avDraw = [];
  $("#members").innerHTML = D.members
    .map(
      (m, i) => `<article class="mem rv" data-id="${m.id}" tabindex="0">
  <div class="mem-top"><span class="mono mem-id">NODE-0${i + 1}</span><span class="mono mem-status"><i class="live"></i>ONLINE</span></div>
  <div class="avatar"><canvas></canvas><span class="ini">${m.ini} // ${m.id.toUpperCase()}-0${i + 1}</span></div>
  <div><h3>${m.name}</h3><div class="mono role">${m.role}</div></div>
  <p class="bio">${m.bio}</p>
  <div class="chips">${m.stack.map((s) => `<span class="chip">${s}</span>`).join("")}</div>
  <div class="bars">${m.levels.map((l) => `<div class="bar"><span>${l[0]}</span><span>${l[1]}</span><div class="tr"><b data-w="${l[1]}"></b></div></div>`).join("")}</div>
</article>`,
    )
    .join("");
  $$(".mem").forEach((el, i) => {
    avDraw.push(
      dotAvatar(el.querySelector("canvas"), (i + 3) * 977, D.members[i].color),
    );
    const pick = () => {
      selectMember(el.dataset.id);
      go(panels.findIndex((p) => p.id === "skills"));
    };
    el.addEventListener("click", pick);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter") pick();
    });
  });
  addEventListener("themechange", () => avDraw.forEach((f) => f()));

  /* ---------- skills ---------- */
  const fl = $("#filters");
  fl.innerHTML =
    `<button class="on" data-m="all"><i style="background:var(--ink)"></i>ALL NODES</button>` +
    D.members
      .map(
        (m) =>
          `<button data-m="${m.id}"><i style="background:${m.color}"></i>${m.name}</button>`,
      )
      .join("");
  function selectMember(id) {
    $$("#filters button").forEach((b) =>
      b.classList.toggle("on", b.dataset.m === id),
    );
    $$(".mem").forEach((el) =>
      el.classList.toggle("sel", el.dataset.id === id),
    );
    const list =
      id === "all" ? D.skills : D.skills.filter((s) => s[2].includes(id));
    const cats = {};
    list.forEach((s) => (cats[s[1]] = (cats[s[1]] || 0) + 1));
    $("#legend").innerHTML = Object.entries(cats)
      .sort((a, b) => b[1] - a[1])
      .map(
        ([k, v]) =>
          `<div><span>${k}</span><b>${String(v).padStart(2, "0")}</b></div>`,
      )
      .join("");
    $("#gstat").textContent =
      `SKILLS: ${String(list.length).padStart(2, "0")} // ${id === "all" ? "ALL NODES" : byId[id].name.toUpperCase()}`;
    window.dispatchEvent(new CustomEvent("member", { detail: id }));
  }
  fl.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) selectMember(b.dataset.m);
  });
  selectMember("all");

  /* ---------- projects ---------- */
  function art(kind, seed) {
    let s = "",
      r = seed;
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    if (kind === "bars") {
      for (let i = 0; i < 22; i++) {
        const h = 15 + rnd() * 80;
        s += `<rect x="${i * 4.5 + 1}" y="${100 - h}" width="2.4" height="${h}" fill="${i % 5 === 3 ? "var(--acc)" : "currentColor"}"/>`;
      }
    } else if (kind === "orbit") {
      for (let i = 1; i < 6; i++)
        s += `<ellipse cx="50" cy="50" rx="${i * 9}" ry="${i * 3.4}" fill="none" stroke="currentColor" stroke-width=".4" transform="rotate(${-18 + i * 4} 50 50)"/>`;
      s +=
        '<circle cx="50" cy="50" r="7" fill="var(--acc)"/><circle cx="84" cy="40" r="2" fill="currentColor"/>';
    } else if (kind === "wave") {
      for (let k = 0; k < 7; k++) {
        let d = "M0 " + (30 + k * 7);
        for (let i = 0; i <= 100; i += 5)
          d += ` L${i} ${30 + k * 7 + Math.sin(i * 0.09 + k * 0.7) * 8}`;
        s += `<path d="${d}" fill="none" stroke="${k === 3 ? "var(--acc)" : "currentColor"}" stroke-width="${k === 3 ? 1.2 : 0.5}"/>`;
      }
    } else if (kind === "grid") {
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 10; j++) {
          const on = rnd();
          s += `<rect x="${i * 10 + 2}" y="${j * 10 + 2}" width="6" height="6" fill="${on > 0.92 ? "var(--acc)" : "currentColor"}" opacity="${on > 0.5 ? 0.9 : 0.15}"/>`;
        }
    } else if (kind === "scan") {
      s +=
        '<rect x="18" y="18" width="64" height="64" fill="none" stroke="currentColor" stroke-width=".5"/>';
      [
        [18, 18],
        [82, 18],
        [18, 82],
        [82, 82],
      ].forEach(
        ([a, b]) =>
          (s += `<circle cx="${a}" cy="${b}" r="1.6" fill="currentColor"/>`),
      );
      s +=
        '<line x1="10" y1="52" x2="90" y2="52" stroke="var(--acc)" stroke-width="1"/><text x="50" y="44" text-anchor="middle" font-size="9" font-family="JetBrains Mono" fill="currentColor">HELLO / à¤¨à¤®à¤¸à¥à¤¤à¥‡</text>';
    } else {
      for (let i = 0; i < 14; i++)
        for (let j = 0; j < 14; j++) {
          const dx = i - 6.5,
            dy = j - 6.5,
            d = Math.hypot(dx, dy);
          s += `<circle cx="${i * 7 + 4}" cy="${j * 7 + 4}" r="${Math.max(0.3, 2.6 - d * 0.32)}" fill="${d < 1.5 ? "var(--acc)" : "currentColor"}"/>`;
        }
    }
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="${kind === "bars" || kind === "wave" ? "none" : "xMidYMid meet"}" style="position:absolute;inset:0;width:100%;height:100%;padding:10px">${s}</svg>`;
  }
  const who = (ids) =>
    `<span class="who">${ids.map((id) => `<span style="background:${byId[id].color}" title="${byId[id].name}">${byId[id].ini}</span>`).join("")}</span>`;
  $("#pgrid").innerHTML = D.projects
    .map(
      (p, i) => `<button class="proj rv" data-i="${i}" data-cat="${p.cat}">
  <div class="pt mono"><span>P-0${i + 1} // ${p.cat}</span><span>${p.yr}</span></div>
  <div class="art">${art(p.art, i * 311 + 7)}</div>
  <h3>${p.t}</h3><p>${p.d}</p>
  <div class="pf">${who(p.who)}<span class="go">VIEW CASE â†’</span></div></button>`,
    )
    .join("");
  const cats = ["ALL", ...new Set(D.projects.map((p) => p.cat))];
  $("#pfilters").innerHTML = cats
    .map(
      (c, i) => `<button class="${i ? "" : "on"}" data-c="${c}">${c}</button>`,
    )
    .join("");
  $("#pfilters").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $$("#pfilters button").forEach((x) => x.classList.toggle("on", x === b));
    $$(".proj").forEach((p) =>
      p.classList.toggle(
        "hide",
        b.dataset.c !== "ALL" && p.dataset.cat !== b.dataset.c,
      ),
    );
  });

  /* ---------- drawer ---------- */
  const dr = $("#drawer");
  const closeD = () => {
    dr.classList.remove("open");
    dr.setAttribute("aria-hidden", "true");
  };
  $("#pgrid").addEventListener("click", (e) => {
    const b = e.target.closest(".proj");
    if (!b) return;
    const i = +b.dataset.i,
      p = D.projects[i];
    $("#dBody").innerHTML =
      `<span class="mono tiny muted">P-0${i + 1} // ${p.cat} // ${p.yr}</span><h3 class="d-title" id="dTitle">${p.t}</h3>
  <div class="d-art">${art(p.art, i * 311 + 7)}</div><p class="d-p">${p.d}</p>
  <div class="d-grid">${p.m.map((m) => `<div><span class="mono tiny muted">${m[0]}</span><b>${m[1]}</b></div>`).join("")}</div>
  <span class="mono tiny muted">STACK</span><div class="chips" style="margin:10px 0 24px">${p.stack.map((s) => `<span class="chip">${s}</span>`).join("")}</div>
  <span class="mono tiny muted">BUILT BY</span><div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">${p.who.map((id) => `<div style="display:flex;align-items:center;gap:12px">${who([id])}<span style="font-stretch:125%;font-weight:600">${byId[id].name}</span><span class="mono tiny muted">${byId[id].role}</span></div>`).join("")}</div>`;
    dr.classList.add("open");
    dr.setAttribute("aria-hidden", "false");
    dr.querySelector(".close").focus();
  });
  dr.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeD();
  });
  dr.addEventListener("wheel", (e) => e.stopPropagation());
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeD();
  });

  /* ---------- fit wordmark to its space ---------- */
  function fitMark() {
    const el = $(".wordmark"),
      bot = $(".h-bot"),
      left = $(".h-left");
    if (!el) return;
    const mobile = innerWidth <= 760;
    const avail = bot.clientWidth - (mobile ? 0 : left.offsetWidth + 40);
    el.style.fontSize = "100px";
    const w = el.scrollWidth || 1;
    el.style.fontSize =
      Math.max(
        56,
        Math.min(
          (avail / w) * 100 * 0.98,
          innerHeight * (mobile ? 0.2 : 0.28),
          320,
        ),
      ) + "px";
  }
  fitMark();
  addEventListener("resize", fitMark);
  if (document.fonts) document.fonts.ready.then(fitMark);

  /* ---------- start ---------- */
  const start = Math.max(
    0,
    panels.findIndex((p) => "#" + p.id === location.hash),
  );
  go(start, true);
})();
