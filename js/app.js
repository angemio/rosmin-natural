import {
  WHATSAPP_NUMBER,
  WHATSAPP_DISPLAY,
  INSTAGRAM_URL,
  BASE_SOAP_PRICE,
  MOLDS,
  MOLD_ORDER,
  COMBOS,
  STORAGE_KEY,
  getUnitPrice,
  getComboPrice,
  formatPrice,
  formatCardPrice,
} from './data/config.js?v=20261205l';
import { CATEGORIES, SOAPS, getSoapById } from './data/soaps.js?v=20261205l';
import { getSoapDna } from './data/dna.js?v=20261205l';
import {
  playIntroLoader,
  prepareHomeEntrance,
  playHomeEntrance,
  initHomeSmoothScroll,
  setHomeScrollLocked,
  resizeHomeScroll,
  animateCatalogFilter,
  prepareDetailEntrance,
  playDetailEntrance,
  animateSoapSwitch,
  bindDetailSwipe,
  cleanupDetailAnimations,
  animateMoldChange,
  animateButtonPress,
  animateQtyOdometer,
  animateAddToCart,
  animateCartBounce,
  animateScreenOpen,
  animateScreenClose,
  animateElementPop,
  initInteractiveFeedback,
  createDnaCutController,
  animateDnaSoapSwap,
  animateDnaArrowSwap,
  bindDnaSwipe,
  animateDnaCardSwap,
  animateDnaAddFeedback,
  animateToastIn,
  animateToastOut,
} from './animations.js?v=20261205l';

const CART_ICONS = {
  minus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"></path></svg>`,
  plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>`,
  trash: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M10 11v6M14 11v6"></path></svg>`,
  check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"></path></svg>`,
};

const MOLD_ICONS = {
  clasica: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="6" width="16" height="12" rx="3"></rect></svg>`,
  floral: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.5"></circle><path d="M12 4.5a2.5 2.5 0 0 1 2.5 2.5c0 .9-.5 1.7-1.2 2.1M19.5 12a2.5 2.5 0 0 1-2.5 2.5c-.9 0-1.7-.5-2.1-1.2M12 19.5a2.5 2.5 0 0 1-2.5-2.5c0-.9.5-1.7 1.2-2.1M4.5 12A2.5 2.5 0 0 1 7 9.5c.9 0 1.7.5 2.1 1.2"></path></svg>`,
  masajeador: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="4"></rect><circle cx="9" cy="10" r="1"></circle><circle cx="15" cy="10" r="1"></circle><circle cx="9" cy="14" r="1"></circle><circle cx="15" cy="14" r="1"></circle></svg>`,
};

const PILL_ICONS = {
  drop: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>`,
  spark: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"></path></svg>`,
  leaf: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path></svg>`,
};

const EXTRA_ICONS = {
  skin: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2"></path><path d="M9 10h.01M15 10h.01"></path></svg>`,
  benefit: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"></path></svg>`,
  ingredients: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path></svg>`,
};

const state = {
  category: 'todos',
  cart: loadCart(),
  detail: {
    soapId: SOAPS[0].id,
    targetSoapId: null,
    moldId: 'clasica',
    qty: 1,
  },
  dna: {
    soapId: 'sandia',
    activeLayerId: 'active',
    isOpen: false,
    hasTappedOnce: false,
  },
  combo: {
    editingUid: null,
    comboId: 'duo',
    slots: [
      { soapId: null, moldId: 'clasica' },
      { soapId: null, moldId: 'clasica' },
      { soapId: null, moldId: 'clasica' },
    ],
    activeSlotIndex: 0,
  },
  favorites: {
    moldId: 'clasica',
  },
  cartNoteOpen: false,
};

const el = {
  filterBar: document.getElementById('filter-bar'),
  collectionCount: document.getElementById('collection-count'),
  soapGrid: document.getElementById('soap-grid'),
  promoDuo: document.getElementById('promo-duo'),
  promoTrio: document.getElementById('promo-trio'),
  openComboBtn: document.getElementById('open-combo-btn'),
  openDnaBtn: document.getElementById('open-dna-btn'),
  footerWaLink: document.getElementById('footer-wa-link'),
  footerWaNum: document.getElementById('footer-wa-num'),
  footerIgLink: document.getElementById('footer-ig-link'),
  footerComboBtn: document.getElementById('footer-combo-btn'),
  footerDnaBtn: document.getElementById('footer-dna-btn'),

  headerCartBtn: document.getElementById('header-cart-btn'),
  headerCartBadge: document.getElementById('header-cart-badge'),
  floatingCartBtn: document.getElementById('floating-cart-btn'),
  floatingCartPill: document.getElementById('floating-cart-pill'),

  // Detail
  detailOverlay: document.getElementById('detail-overlay'),
  detailFrame: document.getElementById('detail-frame'),
  detailHero: document.querySelector('.detail-hero'),
  detailPrevBtn: document.getElementById('detail-prev-btn'),
  detailNextBtn: document.getElementById('detail-next-btn'),
  detailPager: document.getElementById('detail-pager'),
  detailCloseBtn: document.getElementById('detail-close-btn'),
  detailCartBtn: document.getElementById('detail-cart-btn'),
  detailCartCount: document.getElementById('detail-cart-count'),
  detailTitle: document.getElementById('detail-title'),
  detailSubtitle: document.getElementById('detail-subtitle'),
  detailWeight: document.getElementById('detail-weight'),
  detailMoldBtn: document.getElementById('detail-mold-btn'),
  detailMoldLabel: document.getElementById('detail-mold-label'),
  detailWordTop: document.getElementById('detail-word-top'),
  detailWordBottom: document.getElementById('detail-word-bottom'),
  detailGarnishLayer: document.getElementById('detail-garnish-layer'),
  detailSoapPhoto: document.getElementById('detail-soap-photo'),
  detailCardDesc: document.getElementById('detail-card-desc'),
  detailPills: document.getElementById('detail-pills'),
  detailExtraDetails: document.getElementById('detail-extra-details'),
  detailQtyMinus: document.getElementById('detail-qty-minus'),
  detailQtyNum: document.getElementById('detail-qty-num'),
  detailQtyPlus: document.getElementById('detail-qty-plus'),
  detailComboPill: document.getElementById('detail-combo-pill'),
  detailAddBtn: document.getElementById('detail-add-btn'),
  detailCtaPrice: document.getElementById('detail-cta-price'),

  // ADN de Nuestros Jabones
  themeColorMeta: document.getElementById('theme-color-meta'),
  dnaOverlay: document.getElementById('dna-overlay'),
  dnaFrame: document.getElementById('dna-frame'),
  dnaScroll: document.getElementById('dna-scroll'),
  dnaCloseBtn: document.getElementById('dna-close-btn'),
  dnaPrevBtn: document.getElementById('dna-prev-btn'),
  dnaNextBtn: document.getElementById('dna-next-btn'),
  dnaTitle: document.getElementById('dna-title'),
  dnaCartBtn: document.getElementById('dna-cart-btn'),
  dnaCartCount: document.getElementById('dna-cart-count'),
  dnaStage: document.getElementById('dna-stage'),
  dnaPeekPrev: document.getElementById('dna-peek-prev'),
  dnaPeekNext: document.getElementById('dna-peek-next'),
  dnaIngredientsLayer: document.getElementById('dna-ingredients-layer'),
  dnaIngredientsImg: document.getElementById('dna-ingredients-img'),
  dnaIngredientsFallback: document.getElementById('dna-ingredients-fallback'),
  dnaSoapLayer: document.getElementById('dna-soap-layer'),
  dnaIntactImg: document.getElementById('dna-intact-img'),
  dnaCutImg: document.getElementById('dna-cut-img'),
  dnaSplitFallback: document.getElementById('dna-split-fallback'),
  dnaSplitLeftImg: document.getElementById('dna-split-left-img'),
  dnaSplitRightImg: document.getElementById('dna-split-right-img'),
  dnaCounter: document.getElementById('dna-counter'),
  dnaDots: document.getElementById('dna-dots'),
  dnaTapHint: document.getElementById('dna-tap-hint'),
  dnaLayerTabs: document.getElementById('dna-layer-tabs'),
  dnaInfoBody: document.getElementById('dna-info-body'),
  dnaDockPrice: document.getElementById('dna-dock-price'),
  dnaAddBtn: document.getElementById('dna-add-btn'),
  dnaAddLabel: document.getElementById('dna-add-label'),

  // Mold modal
  moldModal: document.getElementById('mold-modal'),
  moldCloseBtn: document.getElementById('mold-close-btn'),
  moldList: document.getElementById('mold-list'),

  // Combo modal
  comboModal: document.getElementById('combo-modal'),
  comboCloseBtn: document.getElementById('combo-close-btn'),
  comboSizeRow: document.getElementById('combo-size-row'),
  comboSlotsCounter: document.getElementById('combo-slots-counter'),
  comboSlots: document.getElementById('combo-slots'),
  comboDockSummary: document.getElementById('combo-dock-summary'),
  comboSaveBtn: document.getElementById('combo-save-btn'),

  // Aroma modal
  aromaModal: document.getElementById('aroma-modal'),
  aromaCloseBtn: document.getElementById('aroma-close-btn'),
  aromaList: document.getElementById('aroma-list'),

  // Cart modal
  cartModal: document.getElementById('cart-modal'),
  cartCloseBtn: document.getElementById('cart-close-btn'),
  cartTitle: document.getElementById('cart-title'),
  cartOpenFavBtn: document.getElementById('cart-open-fav-btn'),
  cartItems: document.getElementById('cart-items'),
  cartNoteToggle: document.getElementById('cart-note-toggle'),
  cartNoteToggleLabel: document.getElementById('cart-note-toggle-label'),
  cartNoteWrap: document.getElementById('cart-note-wrap'),
  cartNote: document.getElementById('cart-note'),
  cartCombosRow: document.getElementById('cart-combos-row'),
  cartSinglesRow: document.getElementById('cart-singles-row'),
  cartCombosTotal: document.getElementById('cart-combos-total'),
  cartSinglesTotal: document.getElementById('cart-singles-total'),
  cartGrandTotal: document.getElementById('cart-grand-total'),
  cartWaBtn: document.getElementById('cart-wa-btn'),

  // Favorites modal
  favoritesModal: document.getElementById('favorites-modal'),
  favCloseBtn: document.getElementById('fav-close-btn'),
  favVariantTabs: document.getElementById('fav-variant-tabs'),
  favList: document.getElementById('fav-list'),
  favFooterSum: document.getElementById('fav-footer-sum'),
  favDoneBtn: document.getElementById('fav-done-btn'),

  // Global toast
  appToast: document.getElementById('app-toast'),
};

function loadCart() {
  const empty = { singles: [], combos: [], note: '' };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      singles: Array.isArray(parsed.singles) ? parsed.singles : [],
      combos: Array.isArray(parsed.combos) ? parsed.combos : [],
      note: typeof parsed.note === 'string' ? parsed.note : '',
    };
  } catch {
    return empty;
  }
}

function saveCart() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // ignore storage errors
  }
}

function lockScroll() {
  const open = [
    el.detailOverlay,
    el.dnaOverlay,
    el.moldModal,
    el.comboModal,
    el.aromaModal,
    el.cartModal,
    el.favoritesModal,
  ].some((node) => node && !node.hidden);
  document.body.style.overflow = open ? 'hidden' : '';
  setHomeScrollLocked(open);
}

function addSingle(soapId, moldId = 'clasica', qty = 1) {
  const item = state.cart.singles.find((x) => x.soapId === soapId && x.moldId === moldId);
  if (item) {
    item.qty += qty;
  } else {
    state.cart.singles.push({ soapId, moldId, qty });
  }
  saveCart();
  syncUI();
}

function adjustSingle(soapId, moldId, delta) {
  const idx = state.cart.singles.findIndex((x) => x.soapId === soapId && x.moldId === moldId);
  if (idx === -1) {
    if (delta > 0) addSingle(soapId, moldId, delta);
    return;
  }
  state.cart.singles[idx].qty += delta;
  if (state.cart.singles[idx].qty <= 0) {
    state.cart.singles.splice(idx, 1);
  }
  saveCart();
  syncUI();
}

function saveCombo(comboId, slots, editingUid = null) {
  const size = (COMBOS[comboId] || COMBOS.duo).size;
  const cleanSlots = slots.slice(0, size).map((s) => ({
    soapId: getSoapById(s.soapId).id,
    moldId: MOLDS[s.moldId] ? s.moldId : 'clasica',
  }));

  if (editingUid) {
    const existing = state.cart.combos.find((c) => c.uid === editingUid);
    if (existing) {
      existing.comboId = comboId;
      existing.slots = cleanSlots;
      saveCart();
      syncUI();
      return;
    }
  }

  state.cart.combos.push({
    uid: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    comboId,
    slots: cleanSlots,
    qty: 1,
  });
  saveCart();
  syncUI();
}

function adjustCombo(uid, delta) {
  const idx = state.cart.combos.findIndex((c) => c.uid === uid);
  if (idx === -1) return;
  state.cart.combos[idx].qty += delta;
  if (state.cart.combos[idx].qty <= 0) {
    state.cart.combos.splice(idx, 1);
  }
  saveCart();
  syncUI();
}

function getCartTotals() {
  let totalSoaps = 0;
  let combosTotal = 0;
  let singlesTotal = 0;

  state.cart.combos.forEach((c) => {
    const cfg = COMBOS[c.comboId] || COMBOS.duo;
    const price = getComboPrice(c.comboId, c.slots);
    totalSoaps += cfg.size * c.qty;
    combosTotal += price.total * c.qty;
  });

  state.cart.singles.forEach((s) => {
    totalSoaps += s.qty;
    singlesTotal += getUnitPrice(s.moldId) * s.qty;
  });

  return {
    totalSoaps,
    combosTotal,
    singlesTotal,
    grandTotal: combosTotal + singlesTotal,
  };
}

function buildWhatsAppUrl() {
  const totals = getCartTotals();
  if (totals.totalSoaps === 0) return `https://wa.me/${WHATSAPP_NUMBER}`;

  const lines = ['Hola ROSMIN Natural, este es mi pedido:', ''];

  if (state.cart.combos.length) {
    lines.push('Combos:');
    state.cart.combos.forEach((c, i) => {
      const cfg = COMBOS[c.comboId] || COMBOS.duo;
      const p = getComboPrice(c.comboId, c.slots);
      lines.push(`${i + 1}. ${cfg.label} x${c.qty} — ${formatPrice(p.total * c.qty)}`);
      c.slots.forEach((slot) => {
        const soap = getSoapById(slot.soapId);
        const mold = MOLDS[slot.moldId] || MOLDS.clasica;
        lines.push(`   · ${soap.shortName} (${mold.name})`);
      });
    });
    lines.push('');
  }

  if (state.cart.singles.length) {
    lines.push('Jabones individuales:');
    state.cart.singles.forEach((s, i) => {
      const soap = getSoapById(s.soapId);
      const mold = MOLDS[s.moldId] || MOLDS.clasica;
      const unit = getUnitPrice(s.moldId);
      lines.push(
        `${i + 1}. ${soap.shortName} · ${mold.name} x${s.qty} — ${formatPrice(unit * s.qty)}`
      );
    });
    lines.push('');
  }

  lines.push(`Total: ${totals.totalSoaps} jabones · ${formatPrice(totals.grandTotal)}`);
  if (state.cart.note.trim()) {
    lines.push(`Nota: ${state.cart.note.trim()}`);
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function renderFilters() {
  el.filterBar.innerHTML = CATEGORIES.map(
    (c) => `
      <button
        type="button"
        class="filter-pill"
        style="--pill-bg:${c.bg}"
        data-cat="${c.id}"
        aria-pressed="${state.category === c.id}"
      >${c.label}</button>
    `
  ).join('');
}

function renderCatalog() {
  const list =
    state.category === 'todos'
      ? SOAPS
      : SOAPS.filter((s) => s.category === state.category);

  el.collectionCount.textContent =
    list.length === 1 ? '1 jabón hecho a mano' : `${list.length} jabones hechos a mano`;

  el.soapGrid.innerHTML = list
    .map((soap) => {
      const found = state.cart.singles.find(
        (x) => x.soapId === soap.id && x.moldId === 'clasica'
      );
      const qty = found ? found.qty : 0;

      const actionHtml =
        qty > 0
          ? `
            <div class="soap-stepper">
              <button type="button" class="soap-stepper-btn" data-card-minus="${soap.id}" aria-label="Restar">−</button>
              <span class="soap-stepper-num">${qty}</span>
              <button type="button" class="soap-stepper-btn" data-card-plus="${soap.id}" aria-label="Sumar">+</button>
            </div>
          `
          : `
            <button type="button" class="soap-add-btn" data-card-add="${soap.id}">
              Agregar al pedido
            </button>
          `;

      return `
        <article class="soap-card" data-flip-id="${soap.id}" data-card-open="${soap.id}">
          <button
            type="button"
            class="soap-thumb-btn"
            style="--card-bg:${soap.theme.cardBg}"
            data-open-detail="${soap.id}"
            aria-label="Ver ${soap.cardTitle}"
          >
            <img class="soap-thumb-img" src="${soap.images.thumb}" alt="${soap.cardTitle}" width="128" height="128" loading="lazy" decoding="async">
            <span class="soap-thumb-badge" style="--badge-bg:${soap.badgeBg}">${soap.badgeLabel}</span>
            <span class="soap-thumb-cam" aria-hidden="true">
              <img src="./assets/icon-camera.svg" alt="" width="14" height="14" decoding="async">
            </span>
          </button>

          <div class="soap-info">
            <div>
              <button type="button" class="soap-title-btn" data-open-detail="${soap.id}">
                <h3 class="soap-title">${soap.cardTitle}</h3>
              </button>
              <p class="soap-desc">${soap.cardDesc}</p>
            </div>

            <div class="soap-price-block">
              <div>
                <span class="soap-price-val">${formatCardPrice(BASE_SOAP_PRICE)}</span>
                <span class="soap-price-sub">Hecho a mano</span>
              </div>
              ${actionHtml}
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  resizeHomeScroll();
}

/* ==========================================================================
   Vista de Detalle (Figma 39:433 & 70:*)
   ========================================================================== */
function getDetailSoapList() {
  const filtered = getFilteredSoaps();
  return filtered.some((s) => s.id === state.detail.soapId) ? filtered : SOAPS;
}

function renderDetailPager(activeSoapId, list) {
  const singleOnly = list.length <= 1;
  el.detailPrevBtn.hidden = singleOnly;
  el.detailNextBtn.hidden = singleOnly;
  el.detailPager.hidden = singleOnly;
  if (singleOnly) {
    el.detailPager.innerHTML = '';
    return;
  }

  el.detailPager.innerHTML = list
    .map(
      (s) => `
      <button
        type="button"
        class="detail-pager-dot"
        role="tab"
        aria-selected="${s.id === activeSoapId}"
        aria-label="Ver ${s.shortName}"
        data-pager-soap="${s.id}"
      ></button>
    `
    )
    .join('');
}

const preloadCache = new Map();
const decodedImages = new Set();

function preloadImage(src) {
  if (!src) return Promise.resolve();
  if (preloadCache.has(src)) return preloadCache.get(src);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    decodedImages.add(img);
    if (typeof img.decode === 'function') {
      img.decode().then(resolve, resolve);
    } else {
      img.onload = resolve;
      img.onerror = resolve;
    }
  });
  preloadCache.set(src, p);
  return p;
}

function preloadSoapAssets(soap) {
  if (!soap) return Promise.resolve();
  const urls = [soap.images.main, ...(soap.images.garnishes || []).map((g) => g.src)];
  return Promise.all(urls.map(preloadImage));
}

function decodeImgEl(imgEl) {
  if (!imgEl) return Promise.resolve();
  if (typeof imgEl.decode === 'function') {
    return imgEl.decode().catch(() => {});
  }
  if (imgEl.complete) return Promise.resolve();
  return new Promise((resolve) => {
    imgEl.addEventListener('load', resolve, { once: true });
    imgEl.addEventListener('error', resolve, { once: true });
  });
}

function waitForDetailImagesDecode(frameEl, soap, maxWaitMs = 350) {
  const liveImgs = frameEl
    ? [
        el.detailSoapPhoto,
        ...frameEl.querySelectorAll('.detail-garnish-layer img'),
      ].filter(Boolean)
    : [];
  return Promise.race([
    Promise.all([preloadSoapAssets(soap), ...liveImgs.map(decodeImgEl)]),
    new Promise((resolve) => setTimeout(resolve, maxWaitMs)),
  ]);
}

function preloadAllDetailAssets(currentSoapId) {
  const list = getDetailSoapList();
  const idx = list.findIndex((s) => s.id === currentSoapId);
  if (idx !== -1 && list.length > 1) {
    preloadSoapAssets(list[(idx + 1) % list.length]);
    preloadSoapAssets(list[(idx - 1 + list.length) % list.length]);
  }
  const rest = list.filter((s) => s.id !== currentSoapId);
  const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 120));
  schedule(() => rest.forEach((s) => preloadSoapAssets(s)));
}

function populateDetailView(soapId) {
  const soap = getSoapById(soapId);
  state.detail = {
    soapId: soap.id,
    targetSoapId: soap.id,
    moldId: 'clasica',
    qty: 1,
    isAdding: false,
    isSwitching: state.detail.isSwitching,
  };

  const t = soap.theme;
  const s = el.detailFrame.style;
  s.setProperty('--detail-bg', t.detailBg);
  s.setProperty('--detail-split-top', t.splitTopBg);
  s.setProperty('--detail-header-color', t.headerColor || '#232B22');
  s.setProperty('--detail-header-shadow', t.headerShadow || 'none');
  s.setProperty('--detail-subtitle-color', soap.detailSubtitleColor);
  s.setProperty('--word-top-color', t.wordTopColor);
  s.setProperty('--word-top-size', t.wordTopSize);
  s.setProperty('--word-bottom-color', t.wordBottomColor);
  s.setProperty('--word-bottom-size', t.wordBottomSize);
  s.setProperty('--detail-halo', t.haloBg);
  s.setProperty('--detail-glass-bg', t.glassBg);
  s.setProperty('--detail-wing-bg', t.wingBg);
  s.setProperty('--detail-action-bg', t.actionBg);
  s.setProperty('--detail-action-text', t.actionText);
  s.setProperty('--detail-action-price', t.actionPrice);
  s.setProperty('--detail-qty-label', t.qtyLabelColor);

  el.detailTitle.textContent = soap.detailTitle;
  el.detailSubtitle.textContent = soap.detailSubtitle;
  el.detailWeight.textContent = soap.weight;
  el.detailWordTop.textContent = soap.displayWords[0];
  el.detailWordBottom.textContent = soap.displayWords[1];
  el.detailWordTop.classList.toggle('detail-word--drop', t.wordTopShadow === 'drop');
  el.detailWordTop.classList.toggle('detail-word--inner', t.wordTopShadow === 'inner');
  el.detailWordBottom.classList.toggle('detail-word--drop', t.wordBottomShadow === 'drop');
  el.detailWordBottom.classList.toggle('detail-word--inner', t.wordBottomShadow === 'inner');
  el.detailSoapPhoto.decoding = 'async';
  el.detailSoapPhoto.fetchPriority = 'high';
  el.detailSoapPhoto.src = soap.images.main;
  el.detailSoapPhoto.alt = soap.cardTitle;
  el.detailGarnishLayer.innerHTML = soap.images.garnishes
    .map(
      (g) =>
        `<img class="${g.cls}" src="${g.src}" alt="" decoding="async" style="opacity:0;visibility:hidden">`
    )
    .join('');
  el.detailCardDesc.textContent = soap.detailDesc;
  el.detailPills.innerHTML = soap.benefits
    .map(
      (b) => `
      <span class="detail-pill">
        ${PILL_ICONS[b.icon] || PILL_ICONS.leaf}
        <span>${b.text}</span>
      </span>
    `
    )
    .join('');

  el.detailExtraDetails.innerHTML = (soap.extraDetails || [])
    .map(
      (item) => `
      <div class="detail-extra-row">
        <span class="detail-extra-icon" aria-hidden="true">${EXTRA_ICONS[item.icon] || EXTRA_ICONS.ingredients}</span>
        <span class="detail-extra-text">
          <strong class="detail-extra-label">${item.label}:</strong>
          <span class="detail-extra-val">${item.value}</span>
        </span>
      </div>
    `
    )
    .join('');

  renderDetailPager(soap.id, getDetailSoapList());
  renderDetailPricing();
}

let handlingPopstate = false;

function hasOtherTopScreenOpen(excludeEl) {
  return [el.detailOverlay, el.dnaOverlay, el.comboModal, el.cartModal].some(
    (node) => node && node !== excludeEl && !node.hidden
  );
}

function ensureHistoryState() {
  if (handlingPopstate) return;
  try {
    if (!window.history.state?.rosminOverlay) {
      window.history.pushState({ rosminOverlay: true }, '');
    }
  } catch {
    // ignore history restrictions
  }
}

let detailOpenToken = 0;

async function openDetail(soapId, { immediate = false, skipHistory = false } = {}) {
  const token = ++detailOpenToken;
  const soap = getSoapById(soapId);
  state.detail.isSwitching = false;
  populateDetailView(soapId);
  if (!immediate) prepareDetailEntrance(el.detailFrame);
  if (!skipHistory) ensureHistoryState();
  animateScreenOpen(el.detailOverlay, {
    variant: 'detail',
    immediate,
    recessHome: true,
  });
  el.detailOverlay.scrollTop = 0;
  lockScroll();
  preloadAllDetailAssets(soapId);

  if (!immediate) {
    await waitForDetailImagesDecode(el.detailFrame, soap, 350);
  }
  if (token !== detailOpenToken || el.detailOverlay.hidden) {
    el.detailFrame?.classList.remove('is-detail-pending');
    return;
  }
  playDetailEntrance(el.detailFrame, { direction: 0 });
}

function switchToDetailSoap(nextSoap, dir) {
  state.detail.targetSoapId = nextSoap.id;
  state.detail.isSwitching = true;
  renderDetailPager(nextSoap.id, getDetailSoapList());
  preloadSoapAssets(nextSoap);
  animateSoapSwitch(
    el.detailFrame,
    dir,
    async () => {
      populateDetailView(nextSoap.id);
      await waitForDetailImagesDecode(el.detailFrame, nextSoap, 220);
      preloadAllDetailAssets(nextSoap.id);
    },
    () => {
      if (state.detail.targetSoapId === nextSoap.id) {
        state.detail.isSwitching = false;
      }
      el.detailOverlay.scrollTop = 0;
    }
  );
}

function navigateDetailSoap(delta) {
  if (state.detail.isAdding) return;
  const list = getDetailSoapList();
  if (list.length <= 1) return;
  const activeId = state.detail.targetSoapId || state.detail.soapId;
  const currentIdx = list.findIndex((s) => s.id === activeId);
  const nextIdx = ((currentIdx === -1 ? 0 : currentIdx) + delta + list.length) % list.length;
  switchToDetailSoap(list[nextIdx], delta >= 0 ? 1 : -1);
}

function jumpDetailSoap(targetSoapId) {
  const activeId = state.detail.targetSoapId || state.detail.soapId;
  if (state.detail.isAdding || targetSoapId === activeId) {
    return;
  }
  const list = getDetailSoapList();
  const currentIdx = list.findIndex((s) => s.id === activeId);
  const targetIdx = list.findIndex((s) => s.id === targetSoapId);
  if (targetIdx === -1) return;
  switchToDetailSoap(list[targetIdx], targetIdx >= currentIdx ? 1 : -1);
}

function renderDetailPricing(animateQtyDir = 0) {
  const mold = MOLDS[state.detail.moldId] || MOLDS.clasica;
  el.detailMoldLabel.textContent = mold.name;
  const total = getUnitPrice(state.detail.moldId) * state.detail.qty;
  el.detailCtaPrice.textContent = formatPrice(total);
  if (animateQtyDir) {
    animateQtyOdometer(el.detailQtyNum, state.detail.qty, animateQtyDir, el.detailCtaPrice);
  } else {
    el.detailQtyNum.textContent = String(state.detail.qty);
  }
}

function closeDetail({ immediate = false, keepHomeRecessed = false, onClosed } = {}) {
  detailOpenToken += 1;
  el.detailFrame?.classList.remove('is-detail-pending', 'is-detail-switching');
  state.detail.isAdding = false;
  state.detail.isSwitching = false;
  state.detail.targetSoapId = null;
  cleanupDetailAnimations();
  animateScreenClose(el.detailOverlay, {
    variant: 'detail',
    immediate,
    restoreHome: !keepHomeRecessed && !hasOtherTopScreenOpen(el.detailOverlay),
    durationScale: keepHomeRecessed ? 0.8 : 1,
    onComplete: () => {
      lockScroll();
      onClosed?.();
    },
  });
}

/* ==========================================================================
   Sección Interactiva: ADN de Nuestros Jabones
   ========================================================================== */
const DNA_GARNISH_OFFSETS = [
  { gx: -84, gy: -42 },
  { gx: 84, gy: 36 },
  { gx: -72, gy: 44 },
  { gx: 74, gy: -40 },
];

let dnaController = null;
let dnaAddResetTimer = null;
let dnaHintHideTimer = null;
let dnaSwapToken = 0;

function preloadDnaSoapAssets(soapId) {
  const dna = getSoapDna(soapId);
  const soap = getSoapById(soapId);
  const urls = [dna.intactImg, dna.cutImg, dna.ingredientsImg].filter(Boolean);
  if (!dna.ingredientsImg && soap?.images?.garnishes) {
    soap.images.garnishes.slice(0, 4).forEach((g) => urls.push(g.src));
  }
  return Promise.all(urls.map(preloadImage));
}

function preloadAllDnaAssets(prioritySoapId = state.dna.soapId) {
  const idx = SOAPS.findIndex((s) => s.id === prioritySoapId);
  if (idx !== -1) {
    preloadDnaSoapAssets(SOAPS[idx].id);
    if (SOAPS.length > 1) {
      preloadDnaSoapAssets(SOAPS[(idx + 1) % SOAPS.length].id);
      preloadDnaSoapAssets(SOAPS[(idx - 1 + SOAPS.length) % SOAPS.length].id);
    }
  }
  const rest = SOAPS.filter((s) => s.id !== prioritySoapId);
  const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 180));
  schedule(() => rest.forEach((s) => preloadDnaSoapAssets(s.id)));
}

function dismissDnaTapHint() {
  if (state.dna.hasTappedOnce) return;
  state.dna.hasTappedOnce = true;
  if (!el.dnaTapHint) return;
  el.dnaTapHint.style.opacity = '0';
  if (dnaHintHideTimer) clearTimeout(dnaHintHideTimer);
  dnaHintHideTimer = setTimeout(() => {
    dnaHintHideTimer = null;
    if (el.dnaTapHint) el.dnaTapHint.hidden = true;
  }, 220);
}

function syncDnaStageFocus() {
  if (!el.dnaStage) return;
  el.dnaStage.dataset.open = String(state.dna.isOpen);
  el.dnaStage.dataset.focusLayer = state.dna.activeLayerId;
}

function getDnaController() {
  if (dnaController) return dnaController;
  dnaController = createDnaCutController(el.dnaFrame, {
    onOpenChange: (open) => {
      state.dna.isOpen = open;
      el.dnaStage?.setAttribute('aria-expanded', String(open));
      syncDnaStageFocus();
    },
  });
  return dnaController;
}

function renderDnaDots() {
  if (!el.dnaDots) return;
  el.dnaDots.innerHTML = SOAPS.map(
    (soap) => `
      <button
        type="button"
        class="dna-dot-btn"
        data-dna-soap="${soap.id}"
        aria-label="Ver ${soap.shortName}"
        aria-current="${soap.id === state.dna.soapId}"
      ></button>
    `
  ).join('');
}

function syncActiveDnaLayer() {
  const activeId = state.dna.activeLayerId;
  el.dnaLayerTabs?.querySelectorAll('.dna-seg-btn').forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.dataset.dnaTab === activeId));
  });
  syncDnaStageFocus();
}

function renderDnaLayerTabs() {
  if (!el.dnaLayerTabs) return;
  const dna = getSoapDna(state.dna.soapId);
  el.dnaLayerTabs.innerHTML = dna.layers
    .map(
      (layer) => `
      <button
        type="button"
        class="dna-seg-btn"
        role="tab"
        data-dna-tab="${layer.id}"
        aria-selected="${layer.id === state.dna.activeLayerId}"
      >${layer.label}</button>
    `
    )
    .join('');

  syncActiveDnaLayer();
}

function renderDnaInfoCard({ animate = false } = {}) {
  if (!el.dnaInfoBody) return;
  const dna = getSoapDna(state.dna.soapId);
  const layer = dna.layers.find((l) => l.id === state.dna.activeLayerId) || dna.layers[0];

  el.dnaInfoBody.innerHTML = `
    <span class="dna-layer-name">${layer.layerName}</span>
    <h3 class="dna-layer-headline">${layer.headline}</h3>
    <p class="dna-layer-summary">${layer.summary}</p>
  `;

  if (animate) animateDnaCardSwap(el.dnaInfoBody);
}

function setThemeColor(hex) {
  el.themeColorMeta?.setAttribute('content', hex);
}

function navigateDnaSoap(delta) {
  const currentIdx = SOAPS.findIndex((s) => s.id === state.dna.soapId);
  const nextIdx = ((currentIdx === -1 ? 0 : currentIdx) + delta + SOAPS.length) % SOAPS.length;
  populateDnaView(SOAPS[nextIdx].id, {
    preserveOpen: false,
    waitDecode: true,
    swipeDir: delta >= 0 ? 1 : -1,
  });
}

async function populateDnaView(
  soapId,
  { preserveOpen = false, waitDecode = false, swipeDir = 0 } = {}
) {
  const token = ++dnaSwapToken;
  const soap = getSoapById(soapId);
  const dna = getSoapDna(soap.id);
  const soapIdx = Math.max(0, SOAPS.findIndex((s) => s.id === soap.id));
  const prevSoap = SOAPS[(soapIdx - 1 + SOAPS.length) % SOAPS.length];
  const nextSoap = SOAPS[(soapIdx + 1) % SOAPS.length];

  state.dna.soapId = soap.id;
  if (el.dnaTitle) el.dnaTitle.textContent = soap.detailTitle;
  if (el.dnaCounter) el.dnaCounter.textContent = `${soapIdx + 1} / ${SOAPS.length} · ${soap.shortName}`;
  if (el.dnaDockPrice) el.dnaDockPrice.textContent = formatPrice(getUnitPrice('clasica'));
  if (el.dnaAddLabel) el.dnaAddLabel.textContent = 'Agregar al pedido';
  if (el.dnaTapHint) {
    el.dnaTapHint.hidden = state.dna.hasTappedOnce;
    if (!state.dna.hasTappedOnce) el.dnaTapHint.style.opacity = '';
  }
  renderDnaDots();

  if (el.dnaPeekPrev) el.dnaPeekPrev.src = getSoapDna(prevSoap.id).intactImg;
  if (el.dnaPeekNext) el.dnaPeekNext.src = getSoapDna(nextSoap.id).intactImg;

  if (waitDecode) {
    await Promise.race([
      preloadDnaSoapAssets(soap.id),
      new Promise((resolve) => setTimeout(resolve, 260)),
    ]);
    if (token !== dnaSwapToken) return;
  } else {
    preloadDnaSoapAssets(soap.id);
  }

  const prevOpen = preserveOpen ? getDnaController().isOpen() : false;
  state.dna.isOpen = prevOpen;

  if (el.dnaFrame) {
    el.dnaFrame.dataset.dnaDedicatedCut = String(Boolean(dna.cutImg));
    const fs = el.dnaFrame.style;
    fs.setProperty('--accent', dna.accent);
    fs.setProperty('--accent-rgb', dna.accentRgb);
  }

  if (el.dnaIntactImg) {
    el.dnaIntactImg.decoding = 'async';
    el.dnaIntactImg.fetchPriority = 'high';
    el.dnaIntactImg.src = dna.intactImg;
    el.dnaIntactImg.alt = `Jabón artesanal de ${soap.detailTitle}`;
  }

  if (dna.cutImg) {
    if (el.dnaCutImg) {
      el.dnaCutImg.hidden = false;
      el.dnaCutImg.src = dna.cutImg;
      el.dnaCutImg.alt = `Corte interior de ${soap.detailTitle}`;
    }
    if (el.dnaSplitFallback) el.dnaSplitFallback.hidden = true;
  } else {
    if (el.dnaCutImg) {
      el.dnaCutImg.hidden = true;
      el.dnaCutImg.removeAttribute('src');
    }
    if (el.dnaSplitFallback) el.dnaSplitFallback.hidden = false;
    if (el.dnaSplitLeftImg) el.dnaSplitLeftImg.src = dna.intactImg;
    if (el.dnaSplitRightImg) el.dnaSplitRightImg.src = dna.intactImg;
  }

  el.dnaIngredientsLayer?.classList.toggle('is-fallback-ingredients', !dna.ingredientsImg);

  if (dna.ingredientsImg) {
    if (el.dnaIngredientsImg) {
      el.dnaIngredientsImg.hidden = false;
      el.dnaIngredientsImg.src = dna.ingredientsImg;
    }
    if (el.dnaIngredientsFallback) {
      el.dnaIngredientsFallback.hidden = true;
      el.dnaIngredientsFallback.innerHTML = '';
    }
  } else {
    if (el.dnaIngredientsImg) {
      el.dnaIngredientsImg.hidden = true;
      el.dnaIngredientsImg.removeAttribute('src');
    }
    if (el.dnaIngredientsFallback) {
      el.dnaIngredientsFallback.hidden = false;
      el.dnaIngredientsFallback.innerHTML = (soap.images.garnishes || [])
        .slice(0, 4)
        .map((g, i) => {
          const vec = DNA_GARNISH_OFFSETS[i % DNA_GARNISH_OFFSETS.length];
          return `<img class="dna-fallback-garnish" src="${g.src}" alt="" decoding="async" style="left:calc(50% + ${vec.gx}px);top:calc(50% + ${vec.gy}px)">`;
        })
        .join('');
    }
  }

  if (waitDecode) {
    const liveImgs = [
      el.dnaIntactImg,
      ...(dna.cutImg ? [el.dnaCutImg] : [el.dnaSplitLeftImg, el.dnaSplitRightImg]),
      ...(dna.ingredientsImg
        ? [el.dnaIngredientsImg]
        : [...(el.dnaIngredientsFallback?.querySelectorAll('img') || [])]),
    ].filter(Boolean);
    await Promise.race([
      Promise.all(liveImgs.map(decodeImgEl)),
      new Promise((resolve) => setTimeout(resolve, 120)),
    ]);
    if (token !== dnaSwapToken) return;
  }

  renderDnaLayerTabs();
  renderDnaInfoCard({ animate: Boolean(swipeDir) });
  getDnaController().rebuild(prevOpen);
  syncDnaStageFocus();
  if (swipeDir) animateDnaSoapSwap(el.dnaStage, swipeDir);
}

function openDna(soapId = state.dna.soapId, { immediate = false, skipHistory = false } = {}) {
  setThemeColor('#0b0e0c');
  populateDnaView(soapId, { preserveOpen: false, waitDecode: false });
  if (!skipHistory) ensureHistoryState();
  animateScreenOpen(el.dnaOverlay, {
    variant: 'dna',
    immediate,
    recessHome: true,
  });
  if (el.dnaScroll) el.dnaScroll.scrollTop = 0;
  lockScroll();
  preloadAllDnaAssets(soapId);
}

function closeDna({ immediate = false, keepHomeRecessed = false, onClosed } = {}) {
  dnaSwapToken += 1;
  setThemeColor('#3c4f38');
  if (dnaHintHideTimer) {
    clearTimeout(dnaHintHideTimer);
    dnaHintHideTimer = null;
  }
  if (dnaAddResetTimer) {
    clearTimeout(dnaAddResetTimer);
    dnaAddResetTimer = null;
  }
  animateScreenClose(el.dnaOverlay, {
    variant: 'dna',
    immediate,
    restoreHome: !keepHomeRecessed && !hasOtherTopScreenOpen(el.dnaOverlay),
    durationScale: keepHomeRecessed ? 0.8 : 1,
    onComplete: () => {
      dnaController?.destroy();
      dnaController = null;
      lockScroll();
      onClosed?.();
    },
  });
}

function openMoldModal() {
  el.moldList.innerHTML = MOLD_ORDER.map((mId) => {
    const m = MOLDS[mId];
    return `
      <button
        type="button"
        class="mold-row"
        role="radio"
        aria-checked="${state.detail.moldId === m.id}"
        data-pick-mold="${m.id}"
      >
        <span>
          <span class="mold-row__name">${m.name}</span>
          <span class="mold-row__note">${m.note}</span>
        </span>
        <span class="mold-row__price">${formatPrice(getUnitPrice(m.id))}</span>
      </button>
    `;
  }).join('');
  ensureHistoryState();
  animateScreenOpen(el.moldModal, {
    variant: 'dialog',
    staggerSelector: '.mold-row',
  });
  lockScroll();
}

function closeMoldModal({ immediate = false, onClosed } = {}) {
  animateScreenClose(el.moldModal, {
    variant: 'dialog',
    immediate,
    onComplete: () => {
      lockScroll();
      onClosed?.();
    },
  });
}

/* ==========================================================================
   Configurador Arma tu propio combo (Figma 836:6 & 836:136)
   ========================================================================== */
function openComboModal(existing = null, { immediate = false, skipHistory = false } = {}) {
  if (existing) {
    state.combo.editingUid = existing.uid;
    state.combo.comboId = existing.comboId;
    const copy = existing.slots.map((s) => ({
      soapId: s.soapId || null,
      moldId: MOLDS[s.moldId] ? s.moldId : 'clasica',
    }));
    while (copy.length < 3) {
      copy.push({ soapId: null, moldId: 'clasica' });
    }
    state.combo.slots = copy;
  } else {
    state.combo.editingUid = null;
    state.combo.comboId = 'duo';
    state.combo.slots = [
      { soapId: null, moldId: 'clasica' },
      { soapId: null, moldId: 'clasica' },
      { soapId: null, moldId: 'clasica' },
    ];
  }
  renderComboModal();
  if (!skipHistory) ensureHistoryState();
  animateScreenOpen(el.comboModal, {
    variant: 'sheet',
    immediate,
    recessHome: true,
    staggerSelector: '.combo-size-card, .combo-slot-empty, .combo-slot-card',
  });
  const scroller = el.comboModal.querySelector('.combo-scroll');
  if (scroller) scroller.scrollTop = 0;
  lockScroll();
}

function closeComboModal({ immediate = false, keepHomeRecessed = false, onClosed } = {}) {
  animateScreenClose(el.comboModal, {
    variant: 'sheet',
    immediate,
    restoreHome: !keepHomeRecessed && !hasOtherTopScreenOpen(el.comboModal),
    durationScale: keepHomeRecessed ? 0.8 : 1,
    onComplete: () => {
      lockScroll();
      onClosed?.();
    },
  });
}

function renderComboModal() {
  el.comboSizeRow.innerHTML = ['duo', 'trio']
    .map((id) => {
      const cfg = COMBOS[id];
      return `
        <button
          type="button"
          class="combo-size-card"
          data-combo-size="${id}"
          aria-pressed="${state.combo.comboId === id}"
        >
          <span class="combo-size-card__top">
            <span class="combo-size-card__title">${cfg.shortLabel}</span>
            <span class="combo-size-card__price">${formatPrice(cfg.basePrice)}</span>
          </span>
          <span class="combo-size-card__saving">Ahorras ${formatPrice(cfg.savings)}</span>
        </button>
      `;
    })
    .join('');

  const activeCfg = COMBOS[state.combo.comboId] || COMBOS.duo;
  const activeSlots = state.combo.slots.slice(0, activeCfg.size);
  const filledCount = activeSlots.filter((s) => Boolean(s.soapId)).length;
  const firstFilledIdx = activeSlots.findIndex((s) => Boolean(s.soapId));

  if (el.comboSlotsCounter) {
    el.comboSlotsCounter.textContent = `${filledCount} de ${activeCfg.size} elegidos`;
    el.comboSlotsCounter.classList.toggle('is-complete', filledCount === activeCfg.size);
  }

  el.comboSlots.innerHTML = activeSlots
    .map((slot, idx) => {
      if (!slot.soapId) {
        return `
          <button type="button" class="combo-slot-empty" data-open-aroma="${idx}">
            <span class="combo-slot-empty__icon">${CART_ICONS.plus}</span>
            <span class="combo-slot-empty__label">Elige tu jabón ${idx + 1}</span>
          </button>
        `;
      }

      const soap = getSoapById(slot.soapId);
      const moldsHtml = MOLD_ORDER.map((mId) => {
        const m = MOLDS[mId];
        return `
          <button
            type="button"
            class="combo-mold-pill"
            data-slot-idx="${idx}"
            data-slot-mold="${m.id}"
            aria-pressed="${slot.moldId === m.id}"
          >
            <span class="combo-mold-pill__top">${MOLD_ICONS[m.id]}<span>${m.shortName}</span></span>
            <span class="combo-mold-pill__price">+${formatPrice(m.comboSurcharge)}</span>
          </button>
        `;
      }).join('');

      const descriptor =
        idx === firstFilledIdx
          ? '<p class="combo-mold-hint">Molde: Clásica (lisa) · Floral (relieve) · Masajeador (con textura)</p>'
          : '';

      return `
        <div class="combo-slot-card">
          <button type="button" class="combo-slot-header-btn" data-open-aroma="${idx}">
            <img class="combo-slot-thumb" src="${soap.images.thumb}" alt="" width="48" height="48" decoding="async">
            <span class="combo-slot-name">${soap.shortName}</span>
            <span class="combo-slot-change">Cambiar</span>
          </button>
          ${descriptor}
          <div class="combo-slot-molds">${moldsHtml}</div>
        </div>
      `;
    })
    .join('');

  const pricing = getComboPrice(state.combo.comboId, activeSlots);
  if (el.comboDockSummary) {
    el.comboDockSummary.textContent = `${activeCfg.shortLabel} + moldes · +${formatPrice(pricing.moldExtra)}`;
  }

  const allFilled = filledCount === activeCfg.size;
  el.comboSaveBtn.disabled = !allFilled;
  const verb = state.combo.editingUid ? 'Actualizar combo' : 'Agregar combo al carrito';
  el.comboSaveBtn.textContent = `${verb} · ${formatPrice(pricing.total)}`;
}

function openAromaModal(slotIndex) {
  state.combo.activeSlotIndex = slotIndex;
  const currentId = state.combo.slots[slotIndex]?.soapId;
  el.aromaList.innerHTML = SOAPS.map(
    (s) => `
      <button
        type="button"
        class="aroma-row"
        data-pick-aroma="${s.id}"
        aria-selected="${s.id === currentId}"
      >
        <img src="${s.images.thumb}" alt="" width="44" height="44" decoding="async">
        <span>${s.shortName}</span>
      </button>
    `
  ).join('');
  ensureHistoryState();
  animateScreenOpen(el.aromaModal, {
    variant: 'dialog',
    staggerSelector: '.aroma-row',
  });
  lockScroll();
}

function closeAromaModal({ immediate = false, onClosed } = {}) {
  animateScreenClose(el.aromaModal, {
    variant: 'dialog',
    immediate,
    onComplete: () => {
      lockScroll();
      onClosed?.();
    },
  });
}

/* ==========================================================================
   Carrito único (Tu pedido) + Suma tus favoritos + Toast global
   ========================================================================== */
let toastHideTimer = null;

function isSoapMoldAvailable(soap, moldId) {
  if (!soap) return false;
  if (Array.isArray(soap.availableMolds) && !soap.availableMolds.includes(moldId)) return false;
  if (Array.isArray(soap.unavailableMolds) && soap.unavailableMolds.includes(moldId)) return false;
  return true;
}

function getSingleQty(soapId, moldId) {
  const item = state.cart.singles.find((x) => x.soapId === soapId && x.moldId === moldId);
  return item ? item.qty : 0;
}

function getVariantTotalQty(moldId) {
  return state.cart.singles
    .filter((x) => x.moldId === moldId)
    .reduce((sum, x) => sum + x.qty, 0);
}

function autoSizeCartNote() {
  const area = el.cartNote;
  if (!area) return;
  area.style.height = 'auto';
  const maxHeight = 120;
  const scrollHeight = area.scrollHeight;
  if (scrollHeight > maxHeight) {
    area.style.height = `${maxHeight}px`;
    area.style.overflowY = 'auto';
  } else {
    area.style.height = `${Math.max(54, scrollHeight)}px`;
    area.style.overflowY = 'hidden';
  }
}

function setCartNoteExpanded(expanded, { focus = false } = {}) {
  state.cartNoteOpen = Boolean(expanded);
  if (el.cartNoteWrap) el.cartNoteWrap.hidden = !state.cartNoteOpen;
  if (el.cartNoteToggle) {
    el.cartNoteToggle.setAttribute('aria-expanded', String(state.cartNoteOpen));
  }
  if (el.cartNoteToggleLabel) {
    if (state.cartNoteOpen) {
      el.cartNoteToggleLabel.textContent = 'Ocultar nota';
    } else {
      el.cartNoteToggleLabel.textContent = state.cart.note.trim() ? 'Editar nota' : 'Agregar nota';
    }
  }
  if (state.cartNoteOpen) {
    autoSizeCartNote();
    if (focus) el.cartNote?.focus();
  }
}

function showCartToast(message) {
  if (!el.appToast) return;
  if (toastHideTimer) {
    clearTimeout(toastHideTimer);
    toastHideTimer = null;
  }

  el.appToast.innerHTML = `${CART_ICONS.check}<span></span>`;
  const textSpan = el.appToast.querySelector('span');
  if (textSpan) textSpan.textContent = message;
  el.appToast.hidden = false;
  animateToastIn(el.appToast);

  toastHideTimer = setTimeout(() => {
    toastHideTimer = null;
    animateToastOut(el.appToast, () => {
      if (el.appToast) el.appToast.hidden = true;
    });
  }, 2000);
}

function openCartModal({ immediate = false, skipHistory = false } = {}) {
  state.cartNoteOpen = state.cart.note.trim().length > 0;
  renderCartModal();
  if (!skipHistory) ensureHistoryState();
  animateScreenOpen(el.cartModal, {
    variant: 'sheet',
    immediate,
    recessHome: true,
    staggerSelector: '.cart-combo-box, .cart-single-box',
  });
  lockScroll();
}

function closeCartModal({ immediate = false, keepHomeRecessed = false, onClosed } = {}) {
  animateScreenClose(el.cartModal, {
    variant: 'sheet',
    immediate,
    restoreHome: !keepHomeRecessed && !hasOtherTopScreenOpen(el.cartModal),
    durationScale: keepHomeRecessed ? 0.8 : 1,
    onComplete: () => {
      lockScroll();
      onClosed?.();
    },
  });
}

function renderCartModal() {
  const totals = getCartTotals();
  if (el.cartTitle) el.cartTitle.textContent = `Tu pedido (${totals.totalSoaps})`;

  const combosHtml = state.cart.combos
    .map((c) => {
      const cfg = COMBOS[c.comboId] || COMBOS.duo;
      const p = getComboPrice(c.comboId, c.slots);
      const slotRows = c.slots
        .map((slot) => {
          const soap = getSoapById(slot.soapId);
          const mold = MOLDS[slot.moldId] || MOLDS.clasica;
          return `<li><span>${soap.shortName}</span><span>${mold.name}</span></li>`;
        })
        .join('');
      const minusIcon = c.qty === 1 ? CART_ICONS.trash : CART_ICONS.minus;
      const minusLabel = c.qty === 1 ? `Eliminar ${cfg.label}` : `Disminuir ${cfg.label}`;

      return `
        <div class="cart-combo-box">
          <div class="cart-row-top">
            <img class="cart-row-thumb" src="./assets/combo-soaps.jpg" alt="" width="52" height="52" decoding="async">
            <div class="cart-row-meta">
              <p class="cart-row-title">${cfg.label}</p>
              <p class="cart-row-sub">${cfg.shortLabel} a elección</p>
            </div>
            <span class="cart-row-total">${formatPrice(p.total * c.qty)}</span>
          </div>
          <ul class="cart-combo-lines">${slotRows}</ul>
          <div class="cart-row-bottom">
            <button type="button" class="cart-edit-btn" data-edit-combo="${c.uid}">Editar combo</button>
            <div class="cart-qty-control">
              <button type="button" class="cart-qty-btn${c.qty === 1 ? ' cart-qty-btn--trash' : ''}" data-combo-delta="-1" data-combo-uid="${c.uid}" aria-label="${minusLabel}">${minusIcon}</button>
              <span class="cart-qty-val">${c.qty}</span>
              <button type="button" class="cart-qty-btn" data-combo-delta="1" data-combo-uid="${c.uid}" aria-label="Aumentar ${cfg.label}">${CART_ICONS.plus}</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  const singlesHtml = state.cart.singles
    .map((s) => {
      const soap = getSoapById(s.soapId);
      const mold = MOLDS[s.moldId] || MOLDS.clasica;
      const unit = getUnitPrice(s.moldId);
      const minusIcon = s.qty === 1 ? CART_ICONS.trash : CART_ICONS.minus;
      const minusLabel = s.qty === 1 ? `Eliminar ${soap.shortName}` : `Disminuir ${soap.shortName}`;

      return `
        <div class="cart-single-box">
          <img class="cart-single-thumb" src="${soap.images.thumb}" alt="" width="56" height="56" decoding="async">
          <div class="cart-row-meta">
            <p class="cart-row-title">${soap.shortName}</p>
            <p class="cart-row-sub">${mold.name}</p>
          </div>
          <div class="cart-row-right">
            <span class="cart-row-total">${formatPrice(unit * s.qty)}</span>
            <div class="cart-qty-control">
              <button type="button" class="cart-qty-btn${s.qty === 1 ? ' cart-qty-btn--trash' : ''}" data-single-delta="-1" data-soap-id="${s.soapId}" data-mold-id="${s.moldId}" aria-label="${minusLabel}">${minusIcon}</button>
              <span class="cart-qty-val">${s.qty}</span>
              <button type="button" class="cart-qty-btn" data-single-delta="1" data-soap-id="${s.soapId}" data-mold-id="${s.moldId}" aria-label="Aumentar ${soap.shortName}">${CART_ICONS.plus}</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  el.cartItems.innerHTML =
    combosHtml + singlesHtml ||
    `<p class="cart-empty-msg">Aún no has agregado jabones a tu pedido.</p>`;

  if (el.cartNote) el.cartNote.value = state.cart.note;
  setCartNoteExpanded(state.cartNoteOpen);

  const showBreakdown = totals.combosTotal > 0 && totals.singlesTotal > 0;
  if (el.cartCombosRow) el.cartCombosRow.hidden = !showBreakdown;
  if (el.cartSinglesRow) el.cartSinglesRow.hidden = !showBreakdown;
  el.cartCombosTotal.textContent = formatPrice(totals.combosTotal);
  el.cartSinglesTotal.textContent = formatPrice(totals.singlesTotal);
  el.cartGrandTotal.textContent = formatPrice(totals.grandTotal);
  el.cartWaBtn.href = buildWhatsAppUrl();
  el.cartWaBtn.setAttribute('aria-disabled', totals.totalSoaps === 0 ? 'true' : 'false');
}

function openFavoritesModal() {
  renderFavoritesModal();
  ensureHistoryState();
  animateScreenOpen(el.favoritesModal, {
    variant: 'dialog',
    staggerSelector: '.fav-row',
  });
  lockScroll();
}

function closeFavoritesModal({ immediate = false, onClosed } = {}) {
  animateScreenClose(el.favoritesModal, {
    variant: 'dialog',
    immediate,
    onComplete: () => {
      lockScroll();
      onClosed?.();
    },
  });
}

function renderFavoritesModal() {
  const activeMold = MOLDS[state.favorites.moldId] ? state.favorites.moldId : 'clasica';
  const totals = getCartTotals();

  if (el.favVariantTabs) {
    el.favVariantTabs.innerHTML = MOLD_ORDER.map((mId) => {
      const m = MOLDS[mId];
      const count = getVariantTotalQty(mId);
      const selected = mId === activeMold;
      return `
        <button
          type="button"
          class="fav-seg-btn"
          role="tab"
          data-fav-variant="${m.id}"
          aria-selected="${selected}"
        >
          <span class="fav-seg-name">${m.shortName}</span>
          <span class="fav-seg-price">${formatPrice(getUnitPrice(m.id))}</span>
          ${count > 0 ? `<span class="fav-seg-badge" aria-label="${count} en pedido">${count}</span>` : ''}
        </button>
      `;
    }).join('');
  }

  if (el.favList) {
    if (el.favList.children.length !== SOAPS.length) {
      el.favList.innerHTML = SOAPS.map((s) => `
        <div class="fav-row" data-fav-row="${s.id}">
          <img class="fav-row__thumb" src="${s.images.thumb}" alt="" width="48" height="48" decoding="async">
          <div class="fav-row__meta">
            <span class="fav-row__name">${s.shortName}</span>
            <span class="fav-row__status" hidden>No disponible</span>
          </div>
          <div class="fav-stepper">
            <button type="button" class="fav-stepper__btn" data-fav-soap="${s.id}" data-fav-delta="-1" aria-label="Quitar ${s.shortName}">${CART_ICONS.minus}</button>
            <span class="fav-stepper__count">0</span>
            <button type="button" class="fav-stepper__btn" data-fav-soap="${s.id}" data-fav-delta="1" aria-label="Agregar ${s.shortName}">${CART_ICONS.plus}</button>
          </div>
        </div>
      `).join('');
    }

    SOAPS.forEach((s) => {
      const row = el.favList.querySelector(`[data-fav-row="${s.id}"]`);
      if (!row) return;
      const available = isSoapMoldAvailable(s, activeMold);
      const qty = available ? getSingleQty(s.id, activeMold) : 0;

      row.classList.toggle('is-disabled', !available);
      const statusEl = row.querySelector('.fav-row__status');
      if (statusEl) statusEl.hidden = available;

      const stepper = row.querySelector('.fav-stepper');
      const countEl = row.querySelector('.fav-stepper__count');
      const minusBtn = row.querySelector('[data-fav-delta="-1"]');
      const plusBtn = row.querySelector('[data-fav-delta="1"]');

      stepper?.classList.toggle('is-active', available && qty > 0);
      if (countEl) countEl.textContent = String(qty);
      if (minusBtn) minusBtn.disabled = !available || qty === 0;
      if (plusBtn) plusBtn.disabled = !available;
    });
  }

  el.favFooterSum.textContent = `${totals.totalSoaps} ${
    totals.totalSoaps === 1 ? 'jabón' : 'jabones'
  } · ${formatPrice(totals.grandTotal)}`;
}

function syncUI() {
  const totals = getCartTotals();
  el.headerCartBadge.textContent = String(totals.totalSoaps);
  el.headerCartBadge.setAttribute('data-count', String(totals.totalSoaps));
  el.detailCartCount.textContent = String(totals.totalSoaps);
  if (el.dnaCartCount) el.dnaCartCount.textContent = String(totals.totalSoaps);
  if (el.dnaCartBtn) {
    el.dnaCartBtn.setAttribute('aria-label', `Ver pedido (${totals.totalSoaps})`);
  }
  el.floatingCartPill.textContent = `${totals.totalSoaps} ${
    totals.totalSoaps === 1 ? 'jabón' : 'jabones'
  } · ${formatPrice(totals.grandTotal)}`;

  renderCatalog();
  if (!el.cartModal.hidden) renderCartModal();
  if (!el.favoritesModal.hidden) renderFavoritesModal();
}

/* ==========================================================================
   Eventos
   ========================================================================== */
function getFilteredSoaps() {
  return state.category === 'todos'
    ? SOAPS
    : SOAPS.filter((s) => s.category === state.category);
}

function bindEvents() {
  el.filterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderFilters();
    animateCatalogFilter(() => renderCatalog());
  });

  el.soapGrid.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-card-add]');
    if (addBtn) {
      const soapId = addBtn.dataset.cardAdd;
      addSingle(soapId, 'clasica', 1);
      animateCartBounce(el.headerCartBtn, el.floatingCartBtn);
      const stepper = el.soapGrid.querySelector(`[data-flip-id="${soapId}"] .soap-stepper`);
      animateElementPop(stepper);
      return;
    }

    const plusBtn = e.target.closest('[data-card-plus]');
    if (plusBtn) {
      adjustSingle(plusBtn.dataset.cardPlus, 'clasica', 1);
      animateCartBounce(el.headerCartBtn, el.floatingCartBtn);
      return;
    }

    const minusBtn = e.target.closest('[data-card-minus]');
    if (minusBtn) return adjustSingle(minusBtn.dataset.cardMinus, 'clasica', -1);

    const detailBtn = e.target.closest('[data-open-detail]');
    if (detailBtn) return openDetail(detailBtn.dataset.openDetail);

    const card = e.target.closest('[data-card-open]');
    if (card) return openDetail(card.dataset.cardOpen);
  });

  el.openComboBtn.addEventListener('click', () => openComboModal(null));
  el.footerComboBtn?.addEventListener('click', () => openComboModal(null));
  el.openDnaBtn?.addEventListener('click', () => openDna(state.dna.soapId));
  el.footerDnaBtn?.addEventListener('click', () => openDna(state.dna.soapId));
  el.headerCartBtn.addEventListener('click', () => openCartModal());
  el.floatingCartBtn.addEventListener('click', () => openCartModal());

  // Detail
  el.detailCloseBtn.addEventListener('click', () => closeDetail());
  el.detailPrevBtn.addEventListener('click', () => {
    animateButtonPress(el.detailPrevBtn);
    navigateDetailSoap(-1);
  });
  el.detailNextBtn.addEventListener('click', () => {
    animateButtonPress(el.detailNextBtn);
    navigateDetailSoap(1);
  });
  el.detailPager.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-pager-soap]');
    if (dot) jumpDetailSoap(dot.dataset.pagerSoap);
  });
  bindDetailSwipe(el.detailHero, { onNavigate: (dir) => navigateDetailSoap(dir) });
  el.detailOverlay.addEventListener('click', (e) => {
    if (e.target === el.detailOverlay) closeDetail();
  });
  el.detailCartBtn.addEventListener('click', () => {
    closeDetail({ keepHomeRecessed: true, onClosed: () => openCartModal() });
  });
  el.detailMoldBtn.addEventListener('click', () => openMoldModal());
  el.detailQtyMinus.addEventListener('click', () => {
    animateButtonPress(el.detailQtyMinus);
    if (state.detail.qty > 1) {
      state.detail.qty -= 1;
      renderDetailPricing(-1);
    }
  });
  el.detailQtyPlus.addEventListener('click', () => {
    animateButtonPress(el.detailQtyPlus);
    state.detail.qty += 1;
    renderDetailPricing(1);
  });
  el.detailComboPill.addEventListener('click', () => {
    state.combo.slots[0] = { soapId: state.detail.soapId, moldId: state.detail.moldId };
    closeDetail({ keepHomeRecessed: true, onClosed: () => openComboModal(null) });
  });
  el.detailAddBtn.addEventListener('click', () => {
    if (state.detail.isAdding) return;
    state.detail.isAdding = true;
    addSingle(state.detail.soapId, state.detail.moldId, state.detail.qty);
    animateAddToCart({
      ctaBtn: el.detailAddBtn,
      detailCartBtn: el.detailCartBtn,
      headerCartBtn: el.headerCartBtn,
      floatingCartBtn: el.floatingCartBtn,
      onDone: () => {
        state.detail.isAdding = false;
        closeDetail();
      },
    });
  });

  // Mold modal
  el.moldCloseBtn.addEventListener('click', () => closeMoldModal());
  el.moldModal.addEventListener('click', (e) => {
    if (e.target === el.moldModal) return closeMoldModal();
    const row = e.target.closest('[data-pick-mold]');
    if (!row) return;
    const nextMold = row.dataset.pickMold;
    closeMoldModal({
      onClosed: () => {
        if (nextMold !== state.detail.moldId) {
          animateMoldChange(el.detailFrame, () => {
            state.detail.moldId = nextMold;
            renderDetailPricing();
          });
        }
      },
    });
  });

  // Combo modal
  el.comboCloseBtn.addEventListener('click', () => closeComboModal());
  el.comboModal.addEventListener('click', (e) => {
    if (e.target === el.comboModal) closeComboModal();
  });
  el.comboSizeRow.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-combo-size]');
    if (!btn) return;
    state.combo.comboId = btn.dataset.comboSize;
    renderComboModal();
  });
  el.comboSlots.addEventListener('click', (e) => {
    const aromaBtn = e.target.closest('[data-open-aroma]');
    if (aromaBtn) return openAromaModal(Number(aromaBtn.dataset.openAroma));

    const moldBtn = e.target.closest('[data-slot-mold]');
    if (moldBtn) {
      state.combo.slots[Number(moldBtn.dataset.slotIdx)].moldId = moldBtn.dataset.slotMold;
      renderComboModal();
    }
  });
  el.comboSaveBtn.addEventListener('click', () => {
    const cfg = COMBOS[state.combo.comboId] || COMBOS.duo;
    const activeSlots = state.combo.slots.slice(0, cfg.size);
    if (activeSlots.some((s) => !s.soapId)) return;

    const wasEditing = Boolean(state.combo.editingUid);
    saveCombo(state.combo.comboId, state.combo.slots, state.combo.editingUid);
    animateCartBounce(el.headerCartBtn, el.floatingCartBtn);
    showCartToast(wasEditing ? 'Combo actualizado' : `Combo ${cfg.shortLabel} agregado`);
    if (wasEditing) {
      closeComboModal({ keepHomeRecessed: true, onClosed: () => openCartModal() });
    } else {
      closeComboModal();
    }
  });

  // Aroma modal
  el.aromaCloseBtn.addEventListener('click', () => closeAromaModal());
  el.aromaModal.addEventListener('click', (e) => {
    if (e.target === el.aromaModal) return closeAromaModal();
    const row = e.target.closest('[data-pick-aroma]');
    if (!row) return;
    state.combo.slots[state.combo.activeSlotIndex].soapId = row.dataset.pickAroma;
    renderComboModal();
    closeAromaModal();
  });

  // Cart modal
  el.cartCloseBtn.addEventListener('click', () => closeCartModal());
  el.cartModal.addEventListener('click', (e) => {
    if (e.target === el.cartModal) closeCartModal();
  });
  el.cartOpenFavBtn?.addEventListener('click', () => openFavoritesModal());
  el.cartNoteToggle?.addEventListener('click', () => {
    setCartNoteExpanded(!state.cartNoteOpen, { focus: !state.cartNoteOpen });
  });
  el.cartItems.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-combo]');
    if (editBtn) {
      const found = state.cart.combos.find((c) => c.uid === editBtn.dataset.editCombo);
      if (found) {
        closeCartModal({ keepHomeRecessed: true, onClosed: () => openComboModal(found) });
      }
      return;
    }
    const cBtn = e.target.closest('[data-combo-delta]');
    if (cBtn) return adjustCombo(cBtn.dataset.comboUid, Number(cBtn.dataset.comboDelta));

    const sBtn = e.target.closest('[data-single-delta]');
    if (sBtn) {
      adjustSingle(sBtn.dataset.soapId, sBtn.dataset.moldId, Number(sBtn.dataset.singleDelta));
    }
  });
  el.cartNote.addEventListener('input', (e) => {
    state.cart.note = e.target.value;
    autoSizeCartNote();
    saveCart();
    el.cartWaBtn.href = buildWhatsAppUrl();
  });

  // Favorites modal
  el.favCloseBtn.addEventListener('click', () => closeFavoritesModal());
  el.favDoneBtn.addEventListener('click', () => {
    closeFavoritesModal({
      onClosed: () => {
        if (el.cartModal.hidden) openCartModal();
      },
    });
  });
  el.favoritesModal.addEventListener('click', (e) => {
    if (e.target === el.favoritesModal) return closeFavoritesModal();

    const segBtn = e.target.closest('[data-fav-variant]');
    if (segBtn) {
      state.favorites.moldId = segBtn.dataset.favVariant;
      renderFavoritesModal();
      return;
    }

    const stepBtn = e.target.closest('[data-fav-delta]');
    if (stepBtn && !stepBtn.disabled) {
      const soapId = stepBtn.dataset.favSoap;
      const delta = Number(stepBtn.dataset.favDelta);
      const soap = getSoapById(soapId);
      if (!isSoapMoldAvailable(soap, state.favorites.moldId)) return;
      adjustSingle(soapId, state.favorites.moldId, delta);
      animateElementPop(el.favFooterSum);
      animateCartBounce(el.headerCartBtn, el.floatingCartBtn);
    }
  });

  // ADN de Nuestros Jabones
  el.dnaCloseBtn?.addEventListener('click', () => closeDna());
  el.dnaOverlay?.addEventListener('click', (e) => {
    if (e.target === el.dnaOverlay) closeDna();
  });
  el.dnaCartBtn?.addEventListener('click', () => {
    closeDna({ keepHomeRecessed: true, onClosed: () => openCartModal() });
  });

  el.dnaPrevBtn?.addEventListener('click', () => {
    animateDnaArrowSwap(el.dnaStage, -1, () => navigateDnaSoap(-1));
  });
  el.dnaNextBtn?.addEventListener('click', () => {
    animateDnaArrowSwap(el.dnaStage, 1, () => navigateDnaSoap(1));
  });

  if (el.dnaStage) {
    bindDnaSwipe(el.dnaStage, {
      onCommit: (delta) => navigateDnaSoap(delta),
      onTap: () => {
        dismissDnaTapHint();
        getDnaController().toggle();
      },
    });

    el.dnaStage.addEventListener('keydown', (e) => {
      if (e.target !== el.dnaStage) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dismissDnaTapHint();
        getDnaController().toggle();
      }
    });
  }

  el.dnaDots?.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-dna-soap]');
    if (!dot || dot.dataset.dnaSoap === state.dna.soapId) return;
    const currentIdx = SOAPS.findIndex((s) => s.id === state.dna.soapId);
    const nextIdx = SOAPS.findIndex((s) => s.id === dot.dataset.dnaSoap);
    const dir = nextIdx >= currentIdx ? 1 : -1;
    animateDnaArrowSwap(el.dnaStage, dir, () => {
      populateDnaView(dot.dataset.dnaSoap, {
        preserveOpen: false,
        waitDecode: true,
        swipeDir: dir,
      });
    });
  });

  el.dnaLayerTabs?.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-dna-tab]');
    if (!tab) return;
    state.dna.activeLayerId = tab.dataset.dnaTab;
    syncActiveDnaLayer();
    renderDnaInfoCard({ animate: true });
    if (!getDnaController().isOpen()) {
      dismissDnaTapHint();
      getDnaController().open();
    }
  });

  el.dnaAddBtn?.addEventListener('click', () => {
    const soap = getSoapById(state.dna.soapId);
    addSingle(state.dna.soapId, 'clasica', 1);
    animateDnaAddFeedback(el.dnaAddBtn, el.dnaCartBtn, el.headerCartBtn, el.floatingCartBtn);
    showCartToast(`${soap.shortName} agregado`);
    if (el.dnaAddLabel) {
      el.dnaAddLabel.textContent = 'Agregado al pedido';
      if (dnaAddResetTimer) clearTimeout(dnaAddResetTimer);
      dnaAddResetTimer = setTimeout(() => {
        dnaAddResetTimer = null;
        if (el.dnaAddLabel) el.dnaAddLabel.textContent = 'Agregar al pedido';
      }, 1100);
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return;
    state.cart = loadCart();
    syncUI();
  });

  window.addEventListener('popstate', () => {
    const topOverlay = [
      el.moldModal,
      el.aromaModal,
      el.favoritesModal,
      el.detailOverlay,
      el.dnaOverlay,
      el.comboModal,
      el.cartModal,
    ].find((node) => node && !node.hidden);
    if (!topOverlay) return;

    handlingPopstate = true;
    const onClosed = () => {
      handlingPopstate = false;
      const stillOpen = [
        el.moldModal,
        el.aromaModal,
        el.favoritesModal,
        el.detailOverlay,
        el.dnaOverlay,
        el.comboModal,
        el.cartModal,
      ].some((node) => node && !node.hidden);
      if (stillOpen) ensureHistoryState();
    };

    if (topOverlay === el.moldModal) closeMoldModal({ onClosed });
    else if (topOverlay === el.aromaModal) closeAromaModal({ onClosed });
    else if (topOverlay === el.favoritesModal) closeFavoritesModal({ onClosed });
    else if (topOverlay === el.detailOverlay) closeDetail({ onClosed });
    else if (topOverlay === el.dnaOverlay) closeDna({ onClosed });
    else if (topOverlay === el.comboModal) closeComboModal({ onClosed });
    else if (topOverlay === el.cartModal) closeCartModal({ onClosed });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && el.dnaOverlay && !el.dnaOverlay.hidden) {
      return navigateDnaSoap(-1);
    }
    if (e.key === 'ArrowRight' && el.dnaOverlay && !el.dnaOverlay.hidden) {
      return navigateDnaSoap(1);
    }
    if (e.key === 'ArrowLeft' && !el.detailOverlay.hidden && el.moldModal.hidden) {
      return navigateDetailSoap(-1);
    }
    if (e.key === 'ArrowRight' && !el.detailOverlay.hidden && el.moldModal.hidden) {
      return navigateDetailSoap(1);
    }
    if (e.key !== 'Escape') return;
    if (!el.moldModal.hidden) return closeMoldModal();
    if (!el.aromaModal.hidden) return closeAromaModal();
    if (!el.favoritesModal.hidden) return closeFavoritesModal();
    if (!el.detailOverlay.hidden) return closeDetail();
    if (el.dnaOverlay && !el.dnaOverlay.hidden) return closeDna();
    if (!el.comboModal.hidden) return closeComboModal();
    if (!el.cartModal.hidden) return closeCartModal();
  });
}

function warmInitialAssets() {
  const urls = [
    './assets/logo-rosmin.png',
    './assets/combo-soaps.jpg',
    ...SOAPS.slice(0, 3).map((s) => s.images.thumb),
  ];
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  return Promise.all([...urls.map(preloadImage), fontsReady]);
}

function scheduleIdleHeroPreload() {
  const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 150));
  schedule(() => {
    SOAPS.forEach((s) => preloadSoapAssets(s));
    preloadAllDnaAssets(state.dna.soapId);
  });
}

function init() {
  el.promoDuo.textContent = `${COMBOS.duo.shortLabel} · ${formatPrice(COMBOS.duo.basePrice)}`;
  el.promoTrio.textContent = `${COMBOS.trio.shortLabel} · ${formatPrice(COMBOS.trio.basePrice)}`;
  if (el.footerWaNum) el.footerWaNum.textContent = WHATSAPP_DISPLAY;
  if (el.footerWaLink) el.footerWaLink.href = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (el.footerIgLink) el.footerIgLink.href = INSTAGRAM_URL;

  renderFilters();
  syncUI();
  bindEvents();
  initHomeSmoothScroll();
  initInteractiveFeedback();

  // Soporte opcional de vista previa directa por query string (?view=detail&soap=cafe-canela, ?view=combo, ?view=cart)
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  if (view) {
    document.getElementById('app-loader')?.setAttribute('hidden', '');
    playHomeEntrance({ skipAll: true });
    if (view === 'detail') openDetail(params.get('soap') || 'avena-arroz', { immediate: true, skipHistory: true });
    if (view === 'dna') openDna(params.get('soap') || 'sandia', { immediate: true, skipHistory: true });
    if (view === 'combo') openComboModal(null, { immediate: true, skipHistory: true });
    if (view === 'cart') openCartModal({ immediate: true, skipHistory: true });
    return;
  }

  setHomeScrollLocked(true);
  prepareHomeEntrance();
  playIntroLoader({
    waitFor: warmInitialAssets(),
    onReveal: () => {
      playHomeEntrance({
        skipCurtain: true,
        onComplete: () => scheduleIdleHeroPreload(),
      });
      setHomeScrollLocked(false);
      resizeHomeScroll();
    },
  });
}

init();
