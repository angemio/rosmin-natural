/**
 * ROSMIN Natural — Configuración de precios y constantes
 */

export const WHATSAPP_NUMBER = '18099498662';
export const WHATSAPP_DISPLAY = '809-949-8662';
export const INSTAGRAM_URL = 'https://www.instagram.com/rosmin_natural/';
export const INSTAGRAM_HANDLE = '@rosmin_natural';
export const CURRENCY = 'RD$';

export const BASE_SOAP_PRICE = 280;

export const MOLDS = {
  clasica: {
    id: 'clasica',
    name: 'Barra Clásica',
    shortName: 'Clásica',
    surcharge: 0,
    comboSurcharge: 0,
    note: 'Incluido · +RD$0',
  },
  floral: {
    id: 'floral',
    name: 'Floral',
    shortName: 'Floral',
    surcharge: 40,
    comboSurcharge: 35,
    note: '+RD$40 por jabón',
  },
  masajeador: {
    id: 'masajeador',
    name: 'Masajeador',
    shortName: 'Masajeador',
    surcharge: 50,
    comboSurcharge: 45,
    note: '+RD$50 por jabón',
  },
};

export const MOLD_ORDER = ['clasica', 'floral', 'masajeador'];

export const COMBOS = {
  duo: {
    id: 'duo',
    size: 2,
    label: 'Combo de 2 jabones',
    shortLabel: '2 jabones',
    basePrice: 520,
    savings: 40,
  },
  trio: {
    id: 'trio',
    size: 3,
    label: 'Combo de 3 jabones',
    shortLabel: '3 jabones',
    basePrice: 750,
    savings: 90,
  },
};

export const STORAGE_KEY = 'rosmin_natural_cart_figma_v1';

export function getUnitPrice(moldId = 'clasica') {
  const mold = MOLDS[moldId] || MOLDS.clasica;
  return BASE_SOAP_PRICE + mold.surcharge;
}

export function getComboPrice(comboId = 'duo', slots = []) {
  const combo = COMBOS[comboId] || COMBOS.duo;
  const activeSlots = slots.slice(0, combo.size);
  const moldExtra = activeSlots.reduce((sum, slot) => {
    const mold = MOLDS[slot?.moldId] || MOLDS.clasica;
    return sum + mold.comboSurcharge;
  }, 0);
  return {
    basePrice: combo.basePrice,
    moldExtra,
    total: combo.basePrice + moldExtra,
  };
}

export function formatPrice(amount) {
  return `${CURRENCY}${Math.round(amount)}`;
}

export function formatCardPrice(amount) {
  return `${CURRENCY}${Number(amount).toFixed(2)}`;
}
