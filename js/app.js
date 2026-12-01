import {
  WHATSAPP_NUMBER,
  WHATSAPP_DISPLAY,
  BASE_SOAP_PRICE,
  MOLDS,
  MOLD_ORDER,
  COMBOS,
  STORAGE_KEY,
  getUnitPrice,
  getComboPrice,
  formatPrice,
  formatCardPrice,
} from './data/config.js';
import { CATEGORIES, SOAPS, getSoapById } from './data/soaps.js';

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
    moldId: 'clasica',
    qty: 1,
  },
  combo: {
    editingUid: null,
    comboId: 'duo',
    slots: [
      { soapId: 'avena-arroz', moldId: 'clasica' },
      { soapId: 'cafe-canela', moldId: 'clasica' },
      { soapId: 'lavanda-karite', moldId: 'clasica' },
    ],
    activeSlotIndex: 0,
  },
};

const el = {
  filterBar: document.getElementById('filter-bar'),
  collectionCount: document.getElementById('collection-count'),
  soapGrid: document.getElementById('soap-grid'),
  promoDuo: document.getElementById('promo-duo'),
  promoTrio: document.getElementById('promo-trio'),
  openComboBtn: document.getElementById('open-combo-btn'),
  footerWaLink: document.getElementById('footer-wa-link'),

  headerCartBtn: document.getElementById('header-cart-btn'),
  headerCartBadge: document.getElementById('header-cart-badge'),
  floatingCartBtn: document.getElementById('floating-cart-btn'),
  floatingCartPill: document.getElementById('floating-cart-pill'),

  // Detail
  detailOverlay: document.getElementById('detail-overlay'),
  detailFrame: document.getElementById('detail-frame'),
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

  // Mold modal
  moldModal: document.getElementById('mold-modal'),
  moldCloseBtn: document.getElementById('mold-close-btn'),
  moldList: document.getElementById('mold-list'),

  // Combo modal
  comboModal: document.getElementById('combo-modal'),
  comboCloseBtn: document.getElementById('combo-close-btn'),
  comboToCartBtn: document.getElementById('combo-to-cart-btn'),
  comboSizeRow: document.getElementById('combo-size-row'),
  comboSlots: document.getElementById('combo-slots'),
  comboUpsellBtn: document.getElementById('combo-upsell-btn'),
  comboUpsellSub: document.getElementById('combo-upsell-sub'),
  comboBaseVal: document.getElementById('combo-base-val'),
  comboExtraVal: document.getElementById('combo-extra-val'),
  comboSaveBtn: document.getElementById('combo-save-btn'),
  comboSaveLabel: document.getElementById('combo-save-label'),
  comboTotalVal: document.getElementById('combo-total-val'),

  // Aroma modal
  aromaModal: document.getElementById('aroma-modal'),
  aromaCloseBtn: document.getElementById('aroma-close-btn'),
  aromaList: document.getElementById('aroma-list'),

  // Cart modal
  cartModal: document.getElementById('cart-modal'),
  cartCloseBtn: document.getElementById('cart-close-btn'),
  cartCountText: document.getElementById('cart-count-text'),
  cartOpenFavTop: document.getElementById('cart-open-fav-top'),
  cartItems: document.getElementById('cart-items'),
  cartNote: document.getElementById('cart-note'),
  cartOpenFavBottom: document.getElementById('cart-open-fav-bottom'),
  cartCombosTotal: document.getElementById('cart-combos-total'),
  cartSinglesTotal: document.getElementById('cart-singles-total'),
  cartGrandTotal: document.getElementById('cart-grand-total'),
  cartWaBtn: document.getElementById('cart-wa-btn'),

  // Favorites modal
  favoritesModal: document.getElementById('favorites-modal'),
  favCloseBtn: document.getElementById('fav-close-btn'),
  favList: document.getElementById('fav-list'),
  favFooterSum: document.getElementById('fav-footer-sum'),
  favDoneBtn: document.getElementById('fav-done-btn'),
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
    el.moldModal,
    el.comboModal,
    el.aromaModal,
    el.cartModal,
    el.favoritesModal,
  ].some((node) => node && !node.hidden);
  document.body.style.overflow = open ? 'hidden' : '';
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
        <article class="soap-card">
          <button
            type="button"
            class="soap-thumb-btn"
            style="--card-bg:${soap.theme.cardBg}"
            data-open-detail="${soap.id}"
            aria-label="Ver ${soap.cardTitle}"
          >
            <img class="soap-thumb-img" src="${soap.images.thumb}" alt="${soap.cardTitle}" width="128" height="128" loading="lazy">
            <span class="soap-thumb-badge" style="--badge-bg:${soap.badgeBg}">${soap.badgeLabel}</span>
            <span class="soap-thumb-cam" aria-hidden="true">
              <img src="./assets/icon-camera.svg" alt="" width="14" height="14">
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
}

/* ==========================================================================
   Vista de Detalle (Figma 39:433 & 70:*)
   ========================================================================== */
function openDetail(soapId) {
  const soap = getSoapById(soapId);
  state.detail = { soapId: soap.id, moldId: 'clasica', qty: 1 };

  const t = soap.theme;
  const s = el.detailFrame.style;
  s.setProperty('--detail-bg', t.detailBg);
  s.setProperty('--detail-split-top', t.splitTopBg);
  s.setProperty(
    '--detail-paper',
    t.paperSvg ? `url("${new URL(t.paperSvg, document.baseURI).href}")` : 'none'
  );
  s.setProperty('--detail-paper-opacity', String(t.paperOpacity));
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
  el.detailSoapPhoto.src = soap.images.main;
  el.detailSoapPhoto.alt = soap.cardTitle;
  el.detailGarnishLayer.innerHTML = soap.images.garnishes
    .map((g) => `<img class="${g.cls}" src="${g.src}" alt="">`)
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

  renderDetailPricing();
  el.detailOverlay.hidden = false;
  el.detailOverlay.scrollTop = 0;
  lockScroll();
}

function renderDetailPricing() {
  const mold = MOLDS[state.detail.moldId] || MOLDS.clasica;
  el.detailMoldLabel.textContent = mold.name;
  el.detailQtyNum.textContent = String(state.detail.qty);
  const total = getUnitPrice(state.detail.moldId) * state.detail.qty;
  el.detailCtaPrice.textContent = formatPrice(total);
}

function closeDetail() {
  el.detailOverlay.hidden = true;
  lockScroll();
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
  el.moldModal.hidden = false;
  lockScroll();
}

function closeMoldModal() {
  el.moldModal.hidden = true;
  lockScroll();
}

/* ==========================================================================
   Configurador Arma tu propio combo (Figma 836:6 & 836:136)
   ========================================================================== */
function openComboModal(existing = null) {
  if (existing) {
    state.combo.editingUid = existing.uid;
    state.combo.comboId = existing.comboId;
    const copy = existing.slots.map((s) => ({ ...s }));
    while (copy.length < 3) {
      copy.push({ soapId: SOAPS[copy.length % SOAPS.length].id, moldId: 'clasica' });
    }
    state.combo.slots = copy;
  } else {
    state.combo.editingUid = null;
    state.combo.comboId = 'duo';
  }
  renderComboModal();
  el.comboModal.hidden = false;
  lockScroll();
}

function closeComboModal() {
  el.comboModal.hidden = true;
  lockScroll();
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
          <span class="combo-size-card__title">${cfg.shortLabel}</span>
          <span class="combo-size-card__sub">${formatPrice(cfg.basePrice)} · Barra Clásica</span>
        </button>
      `;
    })
    .join('');

  const activeCfg = COMBOS[state.combo.comboId] || COMBOS.duo;
  const activeSlots = state.combo.slots.slice(0, activeCfg.size);

  el.comboSlots.innerHTML = activeSlots
    .map((slot, idx) => {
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
            <span>${m.name}</span>
            <span>+${formatPrice(m.comboSurcharge)}</span>
          </button>
        `;
      }).join('');

      return `
        <div class="combo-slot-card">
          <div class="combo-slot-head">
            <span class="combo-slot-num">0${idx + 1}</span>
            <button type="button" class="combo-slot-picker" data-open-aroma="${idx}">
              <span>${soap.shortName}</span>
              <span aria-hidden="true">⌄</span>
            </button>
          </div>
          <div class="combo-slot-molds">${moldsHtml}</div>
        </div>
      `;
    })
    .join('');

  el.comboUpsellBtn.hidden = state.combo.comboId === 'trio';
  el.comboUpsellSub.textContent = `${COMBOS.trio.shortLabel} por ${formatPrice(COMBOS.trio.basePrice)} · Ahorra ${formatPrice(COMBOS.trio.savings)} →`;

  const pricing = getComboPrice(state.combo.comboId, state.combo.slots);
  el.comboBaseVal.textContent = formatPrice(pricing.basePrice);
  el.comboExtraVal.textContent = `+${formatPrice(pricing.moldExtra)}`;
  el.comboTotalVal.textContent = formatPrice(pricing.total);
  el.comboSaveLabel.textContent = state.combo.editingUid
    ? 'Actualizar combo'
    : 'Agregar combo al carrito';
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
        <img src="${s.images.thumb}" alt="" width="38" height="38">
        <span>${s.shortName}</span>
      </button>
    `
  ).join('');
  el.aromaModal.hidden = false;
  lockScroll();
}

function closeAromaModal() {
  el.aromaModal.hidden = true;
  lockScroll();
}

/* ==========================================================================
   Carrito único (Figma 831:6) + Suma tus favoritos (Figma 849:469)
   ========================================================================== */
function openCartModal() {
  renderCartModal();
  el.cartModal.hidden = false;
  lockScroll();
}

function closeCartModal() {
  el.cartModal.hidden = true;
  lockScroll();
}

function renderCartModal() {
  const totals = getCartTotals();
  el.cartCountText.textContent = `${totals.totalSoaps} ${
    totals.totalSoaps === 1 ? 'jabón' : 'jabones'
  } en total`;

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

      return `
        <div class="cart-combo-box">
          <div class="cart-row-top">
            <img class="cart-row-thumb" src="./assets/combo-soaps.jpg" alt="" width="50" height="50">
            <div class="cart-row-meta">
              <p class="cart-row-title">${cfg.label}</p>
              <p class="cart-row-sub">${formatPrice(p.total)} / combo</p>
            </div>
            <span class="cart-row-total">${formatPrice(p.total * c.qty)}</span>
          </div>
          <ul class="cart-combo-lines">${slotRows}</ul>
          <div class="cart-row-bottom">
            <button type="button" class="cart-edit-btn" data-edit-combo="${c.uid}">Editar combo →</button>
            <div class="cart-qty-control">
              <button type="button" data-combo-delta="-1" data-combo-uid="${c.uid}" aria-label="Restar">−</button>
              <span>${c.qty}</span>
              <button type="button" data-combo-delta="1" data-combo-uid="${c.uid}" aria-label="Sumar">+</button>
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
      return `
        <div class="cart-single-box">
          <img class="cart-single-thumb" src="${soap.images.thumb}" alt="" width="60" height="60">
          <div class="cart-row-meta">
            <p class="cart-row-title">${soap.shortName}</p>
            <p class="cart-row-sub">${mold.name} · Individual</p>
            <p class="cart-row-sub">${formatPrice(unit)} / unidad</p>
          </div>
          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:8px;">
            <span class="cart-row-total">${formatPrice(unit * s.qty)}</span>
            <div class="cart-qty-control">
              <button type="button" data-single-delta="-1" data-soap-id="${s.soapId}" data-mold-id="${s.moldId}" aria-label="Restar">−</button>
              <span>${s.qty}</span>
              <button type="button" data-single-delta="1" data-soap-id="${s.soapId}" data-mold-id="${s.moldId}" aria-label="Sumar">+</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  el.cartItems.innerHTML =
    combosHtml + singlesHtml ||
    `<p style="margin:8px 0;font-size:12px;color:#6E655F;text-align:center;">Aún no has agregado jabones a tu pedido.</p>`;

  el.cartNote.value = state.cart.note;
  el.cartCombosTotal.textContent = formatPrice(totals.combosTotal);
  el.cartSinglesTotal.textContent = formatPrice(totals.singlesTotal);
  el.cartGrandTotal.textContent = formatPrice(totals.grandTotal);
  el.cartWaBtn.href = buildWhatsAppUrl();
  el.cartWaBtn.setAttribute('aria-disabled', totals.totalSoaps === 0 ? 'true' : 'false');
}

function openFavoritesModal() {
  renderFavoritesModal();
  el.favoritesModal.hidden = false;
  lockScroll();
}

function closeFavoritesModal() {
  el.favoritesModal.hidden = true;
  lockScroll();
}

function renderFavoritesModal() {
  const totals = getCartTotals();
  el.favList.innerHTML = SOAPS.map((s) => {
    const btns = MOLD_ORDER.map((mId) => {
      const m = MOLDS[mId];
      const cls = mId === 'clasica' ? 'fav-add-pill fav-add-pill--classic' : 'fav-add-pill';
      return `
        <button type="button" class="${cls}" data-fav-soap="${s.id}" data-fav-mold="${m.id}">
          <span>${m.shortName} +1</span>
          <span>${formatPrice(getUnitPrice(m.id))}</span>
        </button>
      `;
    }).join('');
    return `
      <div class="fav-card">
        <div class="fav-card-top">
          <img src="${s.images.thumb}" alt="" width="37" height="37">
          <div>
            <strong>${s.shortName}</strong>
            <span>Precio por unidad</span>
          </div>
        </div>
        <div class="fav-card-btns">${btns}</div>
      </div>
    `;
  }).join('');

  el.favFooterSum.textContent = `${totals.totalSoaps} jabones · ${formatPrice(totals.grandTotal)}`;
}

function syncUI() {
  const totals = getCartTotals();
  el.headerCartBadge.textContent = String(totals.totalSoaps);
  el.headerCartBadge.setAttribute('data-count', String(totals.totalSoaps));
  el.detailCartCount.textContent = String(totals.totalSoaps);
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
function bindEvents() {
  el.filterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderFilters();
    renderCatalog();
  });

  el.soapGrid.addEventListener('click', (e) => {
    const detailBtn = e.target.closest('[data-open-detail]');
    if (detailBtn) return openDetail(detailBtn.dataset.openDetail);

    const addBtn = e.target.closest('[data-card-add]');
    if (addBtn) return addSingle(addBtn.dataset.cardAdd, 'clasica', 1);

    const plusBtn = e.target.closest('[data-card-plus]');
    if (plusBtn) return adjustSingle(plusBtn.dataset.cardPlus, 'clasica', 1);

    const minusBtn = e.target.closest('[data-card-minus]');
    if (minusBtn) return adjustSingle(minusBtn.dataset.cardMinus, 'clasica', -1);
  });

  el.openComboBtn.addEventListener('click', () => openComboModal(null));
  el.headerCartBtn.addEventListener('click', openCartModal);
  el.floatingCartBtn.addEventListener('click', openCartModal);

  // Detail
  el.detailCloseBtn.addEventListener('click', closeDetail);
  el.detailOverlay.addEventListener('click', (e) => {
    if (e.target === el.detailOverlay) closeDetail();
  });
  el.detailCartBtn.addEventListener('click', () => {
    closeDetail();
    openCartModal();
  });
  el.detailMoldBtn.addEventListener('click', openMoldModal);
  el.detailQtyMinus.addEventListener('click', () => {
    if (state.detail.qty > 1) {
      state.detail.qty -= 1;
      renderDetailPricing();
    }
  });
  el.detailQtyPlus.addEventListener('click', () => {
    state.detail.qty += 1;
    renderDetailPricing();
  });
  el.detailComboPill.addEventListener('click', () => {
    state.combo.slots[0] = { soapId: state.detail.soapId, moldId: state.detail.moldId };
    closeDetail();
    openComboModal(null);
  });
  el.detailAddBtn.addEventListener('click', () => {
    addSingle(state.detail.soapId, state.detail.moldId, state.detail.qty);
    closeDetail();
  });

  // Mold modal
  el.moldCloseBtn.addEventListener('click', closeMoldModal);
  el.moldModal.addEventListener('click', (e) => {
    if (e.target === el.moldModal) return closeMoldModal();
    const row = e.target.closest('[data-pick-mold]');
    if (!row) return;
    state.detail.moldId = row.dataset.pickMold;
    closeMoldModal();
    renderDetailPricing();
  });

  // Combo modal
  el.comboCloseBtn.addEventListener('click', closeComboModal);
  el.comboModal.addEventListener('click', (e) => {
    if (e.target === el.comboModal) closeComboModal();
  });
  el.comboToCartBtn.addEventListener('click', () => {
    closeComboModal();
    openCartModal();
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
  el.comboUpsellBtn.addEventListener('click', () => {
    state.combo.comboId = 'trio';
    renderComboModal();
  });
  el.comboSaveBtn.addEventListener('click', () => {
    saveCombo(state.combo.comboId, state.combo.slots, state.combo.editingUid);
    closeComboModal();
    openCartModal();
  });

  // Aroma modal
  el.aromaCloseBtn.addEventListener('click', closeAromaModal);
  el.aromaModal.addEventListener('click', (e) => {
    if (e.target === el.aromaModal) return closeAromaModal();
    const row = e.target.closest('[data-pick-aroma]');
    if (!row) return;
    state.combo.slots[state.combo.activeSlotIndex].soapId = row.dataset.pickAroma;
    closeAromaModal();
    renderComboModal();
  });

  // Cart modal
  el.cartCloseBtn.addEventListener('click', closeCartModal);
  el.cartModal.addEventListener('click', (e) => {
    if (e.target === el.cartModal) closeCartModal();
  });
  el.cartOpenFavTop.addEventListener('click', openFavoritesModal);
  el.cartOpenFavBottom.addEventListener('click', openFavoritesModal);
  el.cartItems.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-combo]');
    if (editBtn) {
      const found = state.cart.combos.find((c) => c.uid === editBtn.dataset.editCombo);
      if (found) {
        closeCartModal();
        openComboModal(found);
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
    saveCart();
    el.cartWaBtn.href = buildWhatsAppUrl();
  });

  // Favorites modal
  el.favCloseBtn.addEventListener('click', closeFavoritesModal);
  el.favDoneBtn.addEventListener('click', closeFavoritesModal);
  el.favoritesModal.addEventListener('click', (e) => {
    if (e.target === el.favoritesModal) return closeFavoritesModal();
    const btn = e.target.closest('[data-fav-soap]');
    if (btn) addSingle(btn.dataset.favSoap, btn.dataset.favMold, 1);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!el.moldModal.hidden) return closeMoldModal();
    if (!el.aromaModal.hidden) return closeAromaModal();
    if (!el.favoritesModal.hidden) return closeFavoritesModal();
    if (!el.detailOverlay.hidden) return closeDetail();
    if (!el.comboModal.hidden) return closeComboModal();
    if (!el.cartModal.hidden) return closeCartModal();
  });
}

function init() {
  el.promoDuo.textContent = `${COMBOS.duo.shortLabel} · ${formatPrice(COMBOS.duo.basePrice)}`;
  el.promoTrio.textContent = `${COMBOS.trio.shortLabel} · ${formatPrice(COMBOS.trio.basePrice)}`;
  el.footerWaLink.textContent = WHATSAPP_DISPLAY;
  el.footerWaLink.href = `https://wa.me/${WHATSAPP_NUMBER}`;

  renderFilters();
  syncUI();
  bindEvents();

  // Soporte opcional de vista previa directa por query string (?view=detail&soap=cafe-canela, ?view=combo, ?view=cart)
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  if (view === 'detail') openDetail(params.get('soap') || 'avena-arroz');
  if (view === 'combo') openComboModal(null);
  if (view === 'cart') openCartModal();
}

init();
