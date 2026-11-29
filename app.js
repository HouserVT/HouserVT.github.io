(function () {
  const PHOTOS = window.PHOTOS;
  const SERIES = [
    { key: "streets", name: "Streets", blurb: "Strangers, regulars, and people who never saw me.", cover: "p043" },
    { key: "lucia", name: "L.", blurb: "Two of us, a self-timer, and a lot of sunsets.", cover: "p020" },
    { key: "night", name: "After Dark", blurb: "Three a.m. light. Back rooms, towers, bad news on a phone screen.", cover: "p053" },
    { key: "motion", name: "In Motion", blurb: "Bikes, coupes, rotors, and one very wet jumbo jet.", cover: "p083" },
    { key: "skyline", name: "Skyline", blurb: "Vice City from the top floors, the gondolas, and the seawall.", cover: "p073" },
    { key: "work", name: "On Assignment", blurb: "Commercial jobs. The bits the clients let me keep.", cover: "p037" },
    { key: "wild", name: "Out There", blurb: "Grassrivers, the Keys, the vineyards. Where the map gives up.", cover: "p077" },
    { key: "self", name: "Self-Portraits", blurb: "The photographer, reluctantly.", cover: "p025" }
  ];
  const byKey = Object.fromEntries(SERIES.map(s => [s.key, s]));
  const byId = Object.fromEntries(PHOTOS.map(p => [p.id, p]));
  const $ = s => document.querySelector(s);
  const thumb = id => `thumbs/${id}.jpg`;
  const full = id => `photos/${id}.jpg`;

  document.getElementById("statCount").textContent = PHOTOS.length;

  /* ---------- hero ---------- */
  const HERO = ["p069", "p073", "p014", "p081", "p034", "p080", "p024"];
  const slides = $("#heroSlides"), label = $("#heroLabel");
  HERO.forEach((id, i) => {
    const img = new Image();
    img.alt = byId[id].t;
    img.src = full(id);
    if (i === 0) img.className = "on";
    slides.appendChild(img);
  });
  let h = 0;
  const setLabel = () => {
    const p = byId[HERO[h]];
    label.innerHTML = `<b>${p.t}</b><br>${p.loc} · ${byKey[p.s].name}`;
  };
  setLabel();
  setInterval(() => {
    const imgs = slides.children;
    imgs[h].classList.remove("on");
    h = (h + 1) % HERO.length;
    imgs[h].classList.add("on");
    label.style.opacity = 0;
    setTimeout(() => { setLabel(); label.style.opacity = 1; }, 500);
  }, 6500);

  /* ---------- series cards ---------- */
  const sg = $("#seriesGrid");
  SERIES.forEach((s, i) => {
    const n = PHOTOS.filter(p => p.s === s.key).length;
    const b = document.createElement("button");
    b.className = "scard";
    b.innerHTML = `<img src="${thumb(s.cover)}" alt="" loading="lazy">
      <div class="scard__txt"><span class="scard__n">${String(i + 1).padStart(2, "0")} · ${n} frames</span>
      <h3>${s.name}</h3><p>${s.blurb}</p></div>`;
    b.addEventListener("click", () => { setFilter(s.key); $("#archive").scrollIntoView(); });
    sg.appendChild(b);
  });

  /* ---------- filters + grid ---------- */
  const filters = $("#filters"), grid = $("#grid");
  let current = "all", visible = PHOTOS;
  const chips = [{ key: "all", name: "All" }, ...SERIES].map(s => {
    const c = document.createElement("button");
    c.className = "chip";
    c.setAttribute("role", "tab");
    const n = s.key === "all" ? PHOTOS.length : PHOTOS.filter(p => p.s === s.key).length;
    c.innerHTML = `${s.name}<sup>${n}</sup>`;
    c.dataset.key = s.key;
    c.addEventListener("click", () => setFilter(s.key));
    filters.appendChild(c);
    return c;
  });

  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { const im = e.target; im.src = im.dataset.src; io.unobserve(im); } });
  }, { rootMargin: "600px 0px" }) : null;

  const colCount = () => (innerWidth < 640 ? 1 : innerWidth < 1100 ? 2 : 3);
  let cols = colCount();
  addEventListener("resize", () => { if (colCount() !== cols) { cols = colCount(); render(); } });

  function render() {
    grid.innerHTML = "";
    const colEls = [], heights = [];
    for (let k = 0; k < cols; k++) {
      const c = document.createElement("div");
      c.className = "gcol";
      grid.appendChild(c); colEls.push(c); heights.push(0);
    }
    visible.forEach((p, i) => {
      const b = document.createElement("button");
      b.className = "tile";
      b.setAttribute("aria-label", `${p.t}, ${p.loc}`);
      const img = document.createElement("img");
      img.width = p.w; img.height = p.h; img.alt = p.t;
      img.style.aspectRatio = `${p.w}/${p.h}`;
      img.addEventListener("load", () => img.classList.add("ld"));
      if (io) { img.dataset.src = thumb(p.id); io.observe(img); } else img.src = thumb(p.id);
      b.appendChild(img);
      b.insertAdjacentHTML("beforeend", `<span class="tile__cap"><b>${p.t}</b><span>${p.loc}</span></span>`);
      b.addEventListener("click", () => openLB(i));
      const k = heights.indexOf(Math.min(...heights));
      colEls[k].appendChild(b);
      heights[k] += p.h / p.w + 0.03;
    });
  }
  function setFilter(key) {
    current = key;
    visible = key === "all" ? PHOTOS : PHOTOS.filter(p => p.s === key);
    chips.forEach(c => c.setAttribute("aria-selected", c.dataset.key === key));
    render();
  }
  setFilter("all");

  /* ---------- lightbox ---------- */
  const lb = $("#lb"), lbImg = $("#lbImg");
  let idx = 0, lastFocus = null;
  function show(i) {
    idx = (i + visible.length) % visible.length;
    const p = visible[idx];
    lbImg.style.opacity = 0;
    const im = new Image();
    im.onload = () => { lbImg.src = im.src; lbImg.alt = p.t; lbImg.style.opacity = 1; };
    im.src = full(p.id);
    if (!lbImg.src) lbImg.src = thumb(p.id);
    $("#lbSeries").textContent = byKey[p.s].name;
    $("#lbTitle").textContent = p.t;
    $("#lbText").textContent = p.c;
    $("#lbLoc").textContent = p.loc;
    $("#lbMeta").textContent = `${p.m} · ${p.d}`;
    $("#lbCount").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(visible.length).padStart(2, "0")}`;
    history.replaceState(null, "", "#" + p.id);
    [idx - 1, idx + 1].forEach(j => { const q = visible[(j + visible.length) % visible.length]; new Image().src = full(q.id); });
  }
  function openLB(i) {
    lastFocus = document.activeElement;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add("open"));
    document.body.style.overflow = "hidden";
    lbImg.removeAttribute("src");
    show(i);
    $("#lbClose").focus();
  }
  function closeLB() {
    lb.classList.remove("open");
    setTimeout(() => { lb.hidden = true; }, 250);
    document.body.style.overflow = "";
    history.replaceState(null, "", location.pathname + location.search);
    if (lastFocus) lastFocus.focus();
  }
  $("#lbClose").onclick = closeLB;
  $("#lbPrev").onclick = () => show(idx - 1);
  $("#lbNext").onclick = () => show(idx + 1);
  lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb__frame")) closeLB(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "ArrowRight") show(idx + 1);
  });
  let tx = null;
  lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    tx = null;
  });

  // deep link: site/#p069 opens that photo
  const hash = location.hash.slice(1);
  if (byId[hash]) openLB(PHOTOS.findIndex(p => p.id === hash));

  /* ---------- booking form (in-world) ---------- */
  const REPLIES = [
    "Got it. Jason will call from a number you won't recognize. Pick up.",
    "Message received. He's out in the Keys this week — expect a reply when there's signal.",
    "Received. Do not send cash in the mail. Do not send cash at all, actually."
  ];
  $("#bookForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    if (!f.elements.name.value.trim() || !f.elements.msg.value.trim()) {
      $("#bookNote").textContent = "Name and a few words about the job, please. I'm good, not psychic.";
      return;
    }
    $("#bookNote").textContent = REPLIES[Math.floor(Math.random() * REPLIES.length)];
    f.reset();
  });
})();
