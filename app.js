(() => {
  "use strict";

  const TOTAL_FRAMES = 238;
  const FRAME_DIR = "Watch_commercial_exploded_view_t_40d928cb_1080p-ezgif-split";

  const PRODUCTS = {
    bradshaw: {
      id: "bradshaw",
      name: "MICHAEL KORS BRADSHAW TWO-TONE CHRONOGRAPH",
      badge: "Signature",
      desc: "Timeless sophistication. An elegant combination of gold, silver and midnight blue.",
      img: "assets/products/bradshaw-two-tone.jpg",
      cover: true,
      finish: "Two-Tone Steel · Midnight-Blue Dial",
      specs: [
        ["Case", "42 mm Brushed Stainless Steel"],
        ["Bezel", "Polished Champagne Gold-Tone"],
        ["Dial", "Sunray Midnight Blue · Roman XII"],
        ["Movement", "Precision Quartz Chronograph"],
        ["Bracelet", "Two-Tone Gold & Silver Link"],
        ["Water Resistance", "10 ATM / 100 Meters"],
      ],
    },
    rhys: {
      id: "rhys",
      name: "MICHAEL KORS RHYS GOLD-TONE CHRONOGRAPH",
      badge: "New",
      desc: "Architectural elegance. Bold geometry meets golden sophistication.",
      img: "products/collection_mens_watches_mk.webp",
      cover: true,
      finish: "Gold-Tone Steel · Noir Dial",
      specs: [
        ["Case", "43 mm Sculpted Tonneau-Square"],
        ["Finish", "Brushed & Polished Gold-Tone"],
        ["Dial", "Textured Obsidian Black · Gold XII"],
        ["Movement", "3-Register Chronograph with Date"],
        ["Bracelet", "Integrated Architectural Gold Links"],
        ["Water Resistance", "5 ATM / 50 Meters"],
      ],
    },
    maritime: {
      id: "maritime",
      name: "MICHAEL KORS MARITIME CHRONOGRAPH",
      badge: "New",
      desc: "Modern versatility. Sport-inspired design with a refined finish.",
      img: "assets/products/maritime-chronograph.png",
      cover: false,
      finish: "Silver-Tone Steel · Navy Silicone Strap",
      specs: [
        ["Case", "44 mm Brushed Silver-Tone Steel"],
        ["Bezel", "Satin-Brushed Chamfered Ring"],
        ["Dial", "Midnight Navy · Warm Gold Accents"],
        ["Movement", "Chronograph + 24-Hour Sub-Dial"],
        ["Strap", "Ribbed Midnight-Navy Silicone"],
        ["Water Resistance", "10 ATM / 100 Meters"],
      ],
    },
    everest: {
      id: "everest",
      name: "MICHAEL KORS EVEREST GOLD & BLACK",
      badge: "Signature",
      desc: "Unmistakable presence. Commanding contrast. Confident character.",
      img: "assets/products/everest-gold-black.png",
      cover: false,
      finish: "Gold & Matte Black · Faceted Bezel",
      specs: [
        ["Case", "44 mm Faceted Octagonal Gold-Tone"],
        ["Bezel", "Brushed Champagne Gold Multi-Facet"],
        ["Dial", "Matte Jet Black · Luminous Gold Indices"],
        ["Movement", "Precision Chronograph + Date Window"],
        ["Bracelet", "Gold & Matte Black Center-Link"],
        ["Water Resistance", "10 ATM / 100 Meters"],
      ],
    },
  };

  const PRODUCT_ORDER = ["bradshaw", "rhys", "maritime", "everest"];

  // Chapter thresholds across scroll progress [0..1]
  const CHAPTERS = [
    { start: 0.0, end: 0.16, jump: 0.0 },   // 01. Hero
    { start: 0.16, end: 0.4, jump: 0.27 },  // 02. Exploded View
    { start: 0.4, end: 0.62, jump: 0.51 },  // 03. Dial Reveal
    { start: 0.62, end: 0.78, jump: 0.70 }, // 04. Metallic Finish
    { start: 0.78, end: 1.01, jump: 0.89 }, // 05. Watch Reassembly
  ];

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById("siteHeader");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const scrollTheater = document.getElementById("home");
  const watchCanvas = document.getElementById("watchCanvas");
  const ctx = watchCanvas.getContext("2d", { alpha: false });
  const preloadPill = document.getElementById("preloadPill");
  const preloadText = document.getElementById("preloadText");
  const scrollCue = document.getElementById("scrollCue");
  const storyLayers = Array.from(document.querySelectorAll(".story-layer"));
  const exploreDetailsBtn = document.getElementById("exploreDetailsBtn");

  // Collection & UI elements
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const viewAllBtn = document.getElementById("viewAllBtn");
  const prevSlideBtn = document.getElementById("prevSlideBtn");
  const nextSlideBtn = document.getElementById("nextSlideBtn");
  const productCards = Array.from(document.querySelectorAll(".product-card"));
  const exploreCollectionBtn = document.getElementById("exploreCollectionBtn");

  // Header utilities, Search, Modal, Drawer
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNavPanel = document.getElementById("mobileNavPanel");
  const searchToggleBtn = document.getElementById("searchToggleBtn");
  const searchOverlay = document.getElementById("searchOverlay");
  const searchCloseBtn = document.getElementById("searchCloseBtn");
  const collectionSearchInput = document.getElementById("collectionSearchInput");
  const searchResults = document.getElementById("searchResults");

  const wishlistBtn = document.getElementById("wishlistBtn");
  const wishlistCount = document.getElementById("wishlistCount");
  const bagToggleBtn = document.getElementById("bagToggleBtn");
  const bagCount = document.getElementById("bagCount");
  const bagDrawer = document.getElementById("bagDrawer");
  const drawerScrim = document.getElementById("drawerScrim");
  const bagCloseBtn = document.getElementById("bagCloseBtn");
  const bagItemsEl = document.getElementById("bagItems");
  const requestConciergeBtn = document.getElementById("requestConciergeBtn");
  const conciergeBtn = document.getElementById("conciergeBtn");

  const productModal = document.getElementById("productModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalMediaBox = document.getElementById("modalMediaBox");
  const modalImg = document.getElementById("modalImg");
  const modalBadge = document.getElementById("modalBadge");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalSpecs = document.getElementById("modalSpecs");
  const modalAddBagBtn = document.getElementById("modalAddBagBtn");
  const modalSaveBtn = document.getElementById("modalSaveBtn");
  const toastEl = document.getElementById("toast");

  /* ------------------------------------------------------------------------
     238-Frame Loader & Scroll-Controlled Canvas Engine
     ------------------------------------------------------------------------ */
  const frames = new Array(TOTAL_FRAMES + 1).fill(null);
  let loadedCount = 0;
  let targetProgress = 0;
  let renderedProgress = 0;
  let lastDrawnFrameIndex = -1;
  let canvasWidth = 0;
  let canvasHeight = 0;

  function framePath(index) {
    const padded = String(index).padStart(3, "0");
    return `${FRAME_DIR}/ezgif-frame-${padded}.jpg`;
  }

  function loadSingleFrame(index) {
    return new Promise((resolve) => {
      if (frames[index]) {
        resolve(frames[index]);
        return;
      }
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        frames[index] = img;
        loadedCount++;
        if (index === 1 && lastDrawnFrameIndex === -1) {
          drawFrame(1);
        }
        if (loadedCount >= TOTAL_FRAMES) {
          preloadPill.classList.add("is-ready");
        } else if (loadedCount % 16 === 0) {
          const pct = Math.min(99, Math.round((loadedCount / TOTAL_FRAMES) * 100));
          preloadText.textContent = `CALIBRATING ${pct}%`;
        }
        resolve(img);
      };
      img.onerror = () => {
        loadedCount++;
        resolve(null);
      };
      img.src = framePath(index);
    });
  }

  async function preloadAllFrames() {
    // 1. Frame 1 immediately for instant hero paint
    await loadSingleFrame(1);

    // 2. Keyframes every 8 frames so rapid initial scrolling is responsive
    const keyIndices = [];
    for (let i = 2; i <= TOTAL_FRAMES; i += 8) {
      keyIndices.push(i);
    }
    await Promise.all(keyIndices.map(loadSingleFrame));

    // 3. Remaining frames in batches of 12
    const remaining = [];
    for (let i = 2; i <= TOTAL_FRAMES; i++) {
      if (!frames[i]) remaining.push(i);
    }
    for (let i = 0; i < remaining.length; i += 12) {
      const batch = remaining.slice(i, i + 12);
      await Promise.all(batch.map(loadSingleFrame));
    }
    preloadPill.classList.add("is-ready");
  }

  function mapProgressToFrame(p) {
    const clamped = Math.max(0, Math.min(1, p));
    // 0.00 -> 0.78 explodes forward (frames 1 -> 238)
    // 0.78 -> 1.00 smoothly reassembles (frames 238 -> 1) for Section 05
    if (clamped <= 0.78) {
      const t = clamped / 0.78;
      return Math.max(1, Math.min(TOTAL_FRAMES, Math.round(1 + t * (TOTAL_FRAMES - 1))));
    }
    const tRev = (clamped - 0.78) / 0.22;
    return Math.max(1, Math.min(TOTAL_FRAMES, Math.round(TOTAL_FRAMES - tRev * (TOTAL_FRAMES - 1))));
  }

  function findNearestLoadedFrame(desired) {
    if (frames[desired]) return frames[desired];
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      if (desired - offset >= 1 && frames[desired - offset]) {
        return frames[desired - offset];
      }
      if (desired + offset <= TOTAL_FRAMES && frames[desired + offset]) {
        return frames[desired + offset];
      }
    }
    return null;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = watchCanvas.getBoundingClientRect();
    canvasWidth = Math.max(1, Math.round(rect.width));
    canvasHeight = Math.max(1, Math.round(rect.height));
    watchCanvas.width = Math.round(canvasWidth * dpr);
    watchCanvas.height = Math.round(canvasHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lastDrawnFrameIndex = -1;
    drawFrame(mapProgressToFrame(renderedProgress));
  }

  function drawFrame(frameIndex) {
    const img = findNearestLoadedFrame(frameIndex);
    if (!img || !canvasWidth || !canvasHeight) return;

    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const iw = img.naturalWidth || 1920;
    const ih = img.naturalHeight || 1080;
    const cw = canvasWidth;
    const ch = canvasHeight;

    const scaleCover = Math.max(cw / iw, ch / ih);
    const scaleContain = Math.min(cw / iw, ch / ih);
    // Keep full exploded watch visible on narrower portrait screens while staying cinematic on desktop
    // Slightly pull back scale during exploded frames so components stay clear of the left copy column
    const aspect = cw / ch;
    const explosionDepth = renderedProgress <= 0.78
      ? Math.sin((renderedProgress / 0.78) * Math.PI * 0.5)
      : Math.cos(((renderedProgress - 0.78) / 0.22) * Math.PI * 0.5);
    const blend = aspect < 1.15 ? 0.15 : 0.92 - explosionDepth * 0.18;
    const scale = scaleContain + (scaleCover - scaleContain) * blend;

    const drawW = iw * scale;
    const drawH = ih * scale;
    // Rightward framing offset on desktop so left-aligned story copy sits cleanly over dark obsidian space
    const shiftX = aspect >= 1.2 ? cw * (0.09 + explosionDepth * 0.04) : 0;
    const dx = (cw - drawW) / 2 + shiftX;
    const dy = (ch - drawH) / 2;

    ctx.drawImage(img, dx, dy, drawW, drawH);
    lastDrawnFrameIndex = frameIndex;
  }

  function getTheaterProgress() {
    const rect = scrollTheater.getBoundingClientRect();
    const totalScrollable = Math.max(1, scrollTheater.offsetHeight - window.innerHeight);
    const scrolled = Math.max(0, -rect.top);
    return Math.max(0, Math.min(1, scrolled / totalScrollable));
  }

  function updateNarrativeOverlays(p) {
    let activeChapter = 0;
    for (let i = 0; i < CHAPTERS.length; i++) {
      if (p >= CHAPTERS[i].start && p < CHAPTERS[i].end) {
        activeChapter = i;
        break;
      }
      if (i === CHAPTERS.length - 1 && p >= CHAPTERS[i].start) {
        activeChapter = i;
      }
    }

    storyLayers.forEach((layer, idx) => {
      layer.classList.toggle("is-visible", idx === activeChapter);
    });

    if (scrollCue) {
      scrollCue.style.opacity = p < 0.06 ? "1" : "0";
    }
  }

  function scrollToTheaterProgress(progress) {
    const theaterTop = scrollTheater.offsetTop;
    const totalScrollable = Math.max(1, scrollTheater.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: theaterTop + progress * totalScrollable,
      behavior: "smooth",
    });
  }

  function animationTick() {
    targetProgress = getTheaterProgress();
    const diff = targetProgress - renderedProgress;
    if (Math.abs(diff) > 0.0004) {
      renderedProgress += diff * 0.14;
    } else {
      renderedProgress = targetProgress;
    }

    const desiredFrame = mapProgressToFrame(renderedProgress);
    if (desiredFrame !== lastDrawnFrameIndex) {
      drawFrame(desiredFrame);
    }

    updateNarrativeOverlays(renderedProgress);
    requestAnimationFrame(animationTick);
  }

  /* ------------------------------------------------------------------------
     Header & Navigation State
     ------------------------------------------------------------------------ */
  function updateHeaderOnScroll() {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 40);

    const sections = [
      { id: "home", href: "#home" },
      { id: "collection", href: "#collection" },
      { id: "our-story", href: "#our-story" },
      { id: "contact", href: "#contact" },
    ];
    const marker = window.scrollY + window.innerHeight * 0.35;
    let currentHref = "#home";
    for (const sec of sections) {
      const el = document.getElementById(sec.id);
      if (el && el.offsetTop <= marker) {
        currentHref = sec.href;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === currentHref);
    });
  }

  /* ------------------------------------------------------------------------
     Collection Filtering, Carousel Highlight & Search
     ------------------------------------------------------------------------ */
  let highlightedIndex = 0;

  function applyFilter(filter) {
    filterTabs.forEach((tab) => {
      const active = tab.dataset.filter === filter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    productCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(" ");
      const visible = filter === "all" || categories.includes(filter);
      card.classList.toggle("is-hidden", !visible);
      card.classList.remove("is-highlighted");
    });
  }

  function stepHighlight(delta) {
    const visibleCards = productCards.filter((c) => !c.classList.contains("is-hidden"));
    if (!visibleCards.length) return;

    highlightedIndex = (highlightedIndex + delta + visibleCards.length) % visibleCards.length;
    productCards.forEach((c) => c.classList.remove("is-highlighted"));
    const targetCard = visibleCards[highlightedIndex];
    targetCard.classList.add("is-highlighted");

    if (window.innerWidth <= 960) {
      targetCard.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }

  function renderSearchResults(query) {
    const q = query.trim().toLowerCase();
    const matches = PRODUCT_ORDER.map((id) => PRODUCTS[id]).filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.finish.toLowerCase().includes(q)
    );
    searchResults.innerHTML = "";
    if (!matches.length) {
      searchResults.innerHTML = `<p style="color:var(--silver-muted);font-size:13px;">No matching timepieces found.</p>`;
      return;
    }
    matches.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-result-item";
      btn.innerHTML = `<img src="${p.img}" alt="${p.name}" /><span>${p.name}</span>`;
      btn.addEventListener("click", () => {
        searchOverlay.hidden = true;
        openProductModal(p.id);
      });
      searchResults.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     Saved List, Selection Bag & Quick-View Modal
     ------------------------------------------------------------------------ */
  let bag = [];
  let saved = new Set();
  let activeModalProductId = null;
  let toastTimer = null;

  try {
    const rawBag = localStorage.getItem("mk_sig_bag");
    const rawSaved = localStorage.getItem("mk_sig_saved");
    if (rawBag) bag = JSON.parse(rawBag);
    if (rawSaved) saved = new Set(JSON.parse(rawSaved));
  } catch {
    // Ignore storage restrictions
  }

  function persistState() {
    try {
      localStorage.setItem("mk_sig_bag", JSON.stringify(bag));
      localStorage.setItem("mk_sig_saved", JSON.stringify(Array.from(saved)));
    } catch {
      // Ignore storage restrictions
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  function syncBadgesAndCards() {
    bagCount.textContent = String(bag.length);
    bagCount.classList.toggle("is-hidden", bag.length === 0);

    wishlistCount.textContent = String(saved.size);
    wishlistCount.classList.toggle("is-hidden", saved.size === 0);

    document.querySelectorAll("[data-save]").forEach((btn) => {
      btn.classList.toggle("is-saved", saved.has(btn.dataset.save));
    });

    if (activeModalProductId) {
      modalSaveBtn.textContent = saved.has(activeModalProductId) ? "Saved" : "Save Piece";
    }
  }

  function addToBag(id) {
    const product = PRODUCTS[id];
    if (!product) return;
    if (!bag.includes(id)) {
      bag.push(id);
      persistState();
    }
    syncBadgesAndCards();
    renderBag();
    showToast(`Added ${product.name} to your selection`);
  }

  function toggleSaved(id) {
    const product = PRODUCTS[id];
    if (!product) return;
    if (saved.has(id)) {
      saved.delete(id);
      showToast(`Removed ${product.name} from saved pieces`);
    } else {
      saved.add(id);
      showToast(`Saved ${product.name}`);
    }
    persistState();
    syncBadgesAndCards();
  }

  function renderBag() {
    bagItemsEl.innerHTML = "";
    if (!bag.length) {
      bagItemsEl.innerHTML = `<p class="bag-empty">Your private selection is currently empty. Explore the Signature Collection to add a timepiece.</p>`;
      return;
    }
    bag.forEach((id) => {
      const p = PRODUCTS[id];
      if (!p) return;
      const row = document.createElement("div");
      row.className = "bag-item";
      row.innerHTML = `
        <img src="${p.img}" alt="${p.name}" />
        <div>
          <p class="bag-item-name">${p.name}</p>
          <span class="bag-item-sub">${p.finish}</span>
        </div>
        <button type="button" class="bag-remove-btn" aria-label="Remove ${p.name}">&times;</button>
      `;
      row.querySelector(".bag-remove-btn").addEventListener("click", () => {
        bag = bag.filter((item) => item !== id);
        persistState();
        syncBadgesAndCards();
        renderBag();
      });
      bagItemsEl.appendChild(row);
    });
  }

  function openBag() {
    renderBag();
    bagDrawer.hidden = false;
    drawerScrim.hidden = false;
  }

  function closeBag() {
    bagDrawer.hidden = true;
    drawerScrim.hidden = true;
  }

  function openProductModal(id) {
    const p = PRODUCTS[id];
    if (!p) return;
    activeModalProductId = id;
    modalImg.src = p.img;
    modalImg.alt = p.name;
    modalImg.classList.toggle("is-cover", Boolean(p.cover));
    modalBadge.textContent = `THE SIGNATURE COLLECTION · ${p.badge.toUpperCase()}`;
    modalTitle.textContent = p.name;
    modalDesc.textContent = p.desc;
    modalSpecs.innerHTML = p.specs
      .map(([label, val]) => `<div><dt>${label}</dt><dd>${val}</dd></div>`)
      .join("");
    syncBadgesAndCards();
    productModal.hidden = false;
  }

  function closeProductModal() {
    productModal.hidden = true;
    activeModalProductId = null;
  }

  /* ------------------------------------------------------------------------
     Event Bindings
     ------------------------------------------------------------------------ */
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });

  exploreDetailsBtn.addEventListener("click", () => {
    scrollToTheaterProgress(CHAPTERS[1].jump);
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => applyFilter(tab.dataset.filter));
  });

  viewAllBtn.addEventListener("click", () => {
    applyFilter("all");
    document.getElementById("productGrid").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  prevSlideBtn.addEventListener("click", () => stepHighlight(-1));
  nextSlideBtn.addEventListener("click", () => stepHighlight(1));

  exploreCollectionBtn.addEventListener("click", () => {
    applyFilter("all");
    openProductModal("bradshaw");
  });

  document.querySelectorAll("[data-open-modal]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-save]")) return;
      openProductModal(el.dataset.openModal);
    });
  });

  document.querySelectorAll("[data-save]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSaved(btn.dataset.save);
    });
  });

  document.querySelectorAll("[data-add-bag]").forEach((btn) => {
    btn.addEventListener("click", () => addToBag(btn.dataset.addBag));
  });

  modalCloseBtn.addEventListener("click", closeProductModal);
  productModal.addEventListener("click", (e) => {
    if (e.target === productModal) closeProductModal();
  });
  modalAddBagBtn.addEventListener("click", () => {
    if (activeModalProductId) addToBag(activeModalProductId);
  });
  modalSaveBtn.addEventListener("click", () => {
    if (activeModalProductId) toggleSaved(activeModalProductId);
  });

  bagToggleBtn.addEventListener("click", openBag);
  bagCloseBtn.addEventListener("click", closeBag);
  drawerScrim.addEventListener("click", closeBag);

  wishlistBtn.addEventListener("click", () => {
    if (!saved.size) {
      showToast("Bookmark any timepiece card to save it here");
      return;
    }
    const firstSaved = Array.from(saved)[0];
    openProductModal(firstSaved);
  });

  requestConciergeBtn.addEventListener("click", () => {
    closeBag();
    showToast("Private viewing concierge request noted");
  });

  conciergeBtn.addEventListener("click", () => {
    openProductModal("bradshaw");
  });

  searchToggleBtn.addEventListener("click", () => {
    searchOverlay.hidden = !searchOverlay.hidden;
    if (!searchOverlay.hidden) {
      renderSearchResults(collectionSearchInput.value);
      collectionSearchInput.focus();
    }
  });
  searchCloseBtn.addEventListener("click", () => {
    searchOverlay.hidden = true;
  });
  collectionSearchInput.addEventListener("input", () => {
    renderSearchResults(collectionSearchInput.value);
  });

  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = !mobileNavPanel.hidden;
    mobileNavPanel.hidden = isOpen;
    mobileMenuBtn.setAttribute("aria-expanded", String(!isOpen));
  });
  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNavPanel.hidden = true;
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProductModal();
      closeBag();
      searchOverlay.hidden = true;
    }
  });

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  resizeCanvas();
  updateHeaderOnScroll();
  syncBadgesAndCards();
  preloadAllFrames();
  requestAnimationFrame(animationTick);
})();
