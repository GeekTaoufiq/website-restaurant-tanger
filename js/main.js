(() => {
  const page = document.body.dataset.page || "home";
  let lang = localStorage.getItem("lang") || "en";
  if (!I18N[lang]) lang = "en";
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;

  /* ---------------- Scroll reveal ---------------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  const observe = (root = document) => root.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));

  /* ---------------- Menu rendering ---------------- */
  let currentCat = "all";
  const dishCard = (d, i, anim) => `
    <article class="dish ${anim}" style="--d:${(i % 3) * 0.12}s">
      <div class="dish-img">
        <img src="${IMG(d.img)}" alt="${d.name[lang]}" loading="lazy" onerror="this.style.opacity=0">
        ${d.chef ? `<span class="badge">${t("badge.chef")}</span>` : ""}
      </div>
      <div class="dish-body">
        <div class="dish-head"><h3>${d.name[lang]}</h3><span class="price">${d.price} ${t("currency")}</span></div>
        <p>${d.desc[lang]}</p>
      </div>
    </article>`;

  function renderMenu(anim = "reveal") {
    const grid = document.getElementById("menuGrid");
    if (!grid) return;
    const items = currentCat === "all" ? MENU : MENU.filter((d) => d.cat === currentCat);
    grid.innerHTML = items.map((d, i) => dishCard(d, i, anim)).join("");
    observe(grid);
  }
  function renderSignature() {
    const grid = document.getElementById("signatureGrid");
    if (!grid) return;
    grid.innerHTML = MENU.filter((d) => d.sig).map((d, i) => dishCard(d, i, "reveal")).join("");
    observe(grid);
  }
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
      tab.classList.add("active");
      currentCat = tab.dataset.cat;
      renderMenu("pop");
    });
  });

  /* ---------------- Language ---------------- */
  function applyLang(l) {
    lang = l;
    localStorage.setItem("lang", l);
    const html = document.documentElement;
    html.lang = l;
    html.dir = l === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
    document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("active", b.dataset.lang === l));
    document.title = `${t("brand")} | ${t("title." + page)}`;
    renderMenu();
    renderSignature();
  }
  document.querySelectorAll(".lang button").forEach((b) =>
    b.addEventListener("click", () => applyLang(b.dataset.lang))
  );

  /* ---------------- Header / nav ---------------- */
  const header = document.getElementById("header");
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  burger && burger.addEventListener("click", () => {
    burger.classList.toggle("open");
    nav.classList.toggle("open");
  });
  nav && nav.querySelectorAll("a").forEach((a) => {
    if (a.dataset.page === page) a.classList.add("active");
    a.addEventListener("click", () => { nav.classList.remove("open"); burger.classList.remove("open"); });
  });

  /* ---------------- Scroll effects ---------------- */
  const progress = document.querySelector(".progress");
  const toTop = document.querySelector(".to-top");
  const parallax = document.querySelectorAll("[data-parallax]");
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 60);
    const h = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    if (toTop) toTop.classList.toggle("show", y > 600);
    parallax.forEach((el) => {
      if (y < innerHeight * 1.2) el.style.transform = `translate3d(0,${y * parseFloat(el.dataset.parallax)}px,0)`;
    });
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  toTop && toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------------- Counters ---------------- */
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || 0);
      const suffix = el.dataset.suffix || "";
      const dur = 2000, start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * eased).toFixed(dec) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach((el) => counterIO.observe(el));

  /* ---------------- Gallery lightbox ---------------- */
  const lb = document.querySelector(".lightbox");
  if (lb) {
    const lbImg = lb.querySelector("img");
    document.querySelectorAll(".gallery a").forEach((a) =>
      a.addEventListener("click", (e) => { e.preventDefault(); lbImg.src = a.href; lb.classList.add("open"); })
    );
    lb.addEventListener("click", () => lb.classList.remove("open"));
    addEventListener("keydown", (e) => e.key === "Escape" && lb.classList.remove("open"));
  }

  /* ---------------- Booking form (demo) ---------------- */
  const form = document.getElementById("bookingForm");
  if (form) {
    const date = form.querySelector('input[type="date"]');
    if (date) date.min = new Date().toISOString().split("T")[0];
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.querySelector(".success").classList.add("show");
      form.reset();
    });
  }

  /* ---------------- Init ---------------- */
  document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));
  applyLang(lang);
  observe();
  onScroll();
  addEventListener("load", () => {
    document.querySelector(".loader")?.classList.add("done");
    document.body.classList.add("loaded");
  });
  // Safety: never keep the loader more than 2.5s
  setTimeout(() => {
    document.querySelector(".loader")?.classList.add("done");
    document.body.classList.add("loaded");
  }, 2500);
})();
