import { assetUrl } from '../lib/assetUrl';
export type SneakerCategory =
  | 'Retro & Basketball'
  | 'Classics'
  | 'Running & Tech'
  | 'Luxury'
  | 'T-Shirts'
  | 'Trousers'
  | 'Hoodies & Merch'
  | 'Accessories';

export type SneakerBrand = string;
export type SizeValue = number | string;
export type SizeMode = 'shoes' | 'tops' | 'trousers' | 'onesize';

export interface SizeStock {
  size: SizeValue;
  stock: number;
}

export interface SneakerProduct {
  id: string;
  name: string;
  colorway: string;
  brand: SneakerBrand;
  category: SneakerCategory;
  sizeMode?: SizeMode;
  priceKes: number;
  image: string;
  imageLabel: string;
  condition: string;
  authenticityNote: string;
  isNewArrival: boolean;
  inStock: boolean;
  availableSizes: SizeValue[];
  sizes: SizeStock[];
  description: string;
  fromFirestore?: boolean;
}

export const STORE_CONFIG = {
  brandName: 'MISFIT SOCIETY',
  shortMark: 'M✕S',
  whatsappNumber: '254797282410',
  tagline: 'Thrifted. Verified. Fresh. · Direct WhatsApp ordering',
  trustStripItems: [
    'MISFIT SOCIETY',
    'NEVER FIT IN',
    'Direct WhatsApp Ordering',
  ],
};

export const CONDITION_PRESETS: string[] = [
  'Like New · 9.5/10',
  '9/10 · Clean',
  '8.5/10 · Light Wear',
  '8/10 · Vintage Wear',
];

export const ALL_CATEGORIES: Array<'All' | 'New Drops' | SneakerCategory> = [
  'All',
  'New Drops',
  'Retro & Basketball',
  'Classics',
  'Running & Tech',
  'Luxury',
  'T-Shirts',
  'Trousers',
  'Hoodies & Merch',
  'Accessories',
];

export const PRODUCT_CATEGORIES: SneakerCategory[] = [
  'Retro & Basketball',
  'Classics',
  'Running & Tech',
  'Luxury',
  'T-Shirts',
  'Trousers',
  'Hoodies & Merch',
  'Accessories',
];

export const ALL_EU_SIZES: number[] = [38, 39, 40, 41, 42, 43, 44, 45];
export const APPAREL_TOP_SIZES: string[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
export const TROUSER_WAIST_SIZES: string[] = ['28', '30', '32', '34', '36', '38', '40'];
export const ONE_SIZE_OPTIONS: string[] = ['One Size'];

export const SIZE_PRESETS: Record<
  SizeMode,
  { label: string; shortLabel: string; options: SizeValue[] }
> = {
  shoes: {
    label: 'Shoes (EU 38–45)',
    shortLabel: 'EU 38–45',
    options: ALL_EU_SIZES,
  },
  tops: {
    label: 'Tops & T-Shirts (XS–XXL)',
    shortLabel: 'XS–XXL',
    options: APPAREL_TOP_SIZES,
  },
  trousers: {
    label: 'Trousers Waist (28–40)',
    shortLabel: 'Waist 28–40',
    options: TROUSER_WAIST_SIZES,
  },
  onesize: {
    label: 'One Size / Accessories',
    shortLabel: 'One Size',
    options: ONE_SIZE_OPTIONS,
  },
};

export function getDefaultSizeModeForCategory(
  category: SneakerCategory
): SizeMode {
  if (category === 'T-Shirts' || category === 'Hoodies & Merch') {
    return 'tops';
  }
  if (category === 'Trousers') {
    return 'trousers';
  }
  if (category === 'Accessories') {
    return 'onesize';
  }
  return 'shoes';
}

export function inferSizeMode(
  category: SneakerCategory,
  sizes: SizeValue[],
  explicit?: SizeMode
): SizeMode {
  if (explicit && explicit in SIZE_PRESETS) {
    return explicit;
  }
  if (sizes.some((s) => String(s) === 'One Size')) {
    return 'onesize';
  }
  if (sizes.some((s) => APPAREL_TOP_SIZES.includes(String(s).toUpperCase()))) {
    return 'tops';
  }
  if (
    sizes.some(
      (s) => typeof s === 'string' && TROUSER_WAIST_SIZES.includes(s.trim())
    )
  ) {
    return 'trousers';
  }
  if (sizes.some((s) => typeof s === 'number' && s >= 38 && s <= 45)) {
    return 'shoes';
  }
  return getDefaultSizeModeForCategory(category);
}

export function formatSizeWhatsAppLabel(size: SizeValue): string {
  if (typeof size === 'number' && size >= 38 && size <= 45) {
    return `EU ${size}`;
  }
  if (String(size).toLowerCase() === 'one size') {
    return 'One Size';
  }
  return `Size ${size}`;
}

export function formatSizeChipShort(size: SizeValue): string {
  if (typeof size === 'number' && size >= 38 && size <= 45) {
    return `EU ${size}`;
  }
  return String(size);
}

function makeSizesFromAvailable(
  availableSizes: SizeValue[],
  inStock: boolean,
  pool: SizeValue[] = ALL_EU_SIZES
): SizeStock[] {
  return pool.map((sz) => ({
    size: sz,
    stock: inStock && availableSizes.some((a) => String(a) === String(sz)) ? 1 : 0,
  }));
}

export const SNEAKER_CATALOG: SneakerProduct[] = [
  {
    id: 'ms-nb-9060-seasalt',
    name: 'NB 9060 Sea Salt',
    colorway: 'Sea Salt / Raincloud Grey',
    brand: 'New Balance',
    category: 'Running & Tech',
    sizeMode: 'shoes',
    priceKes: 7800,
    image: assetUrl('/src/assets/images/nb_9060_seasalt_1796419140825.jpg'),
    imageLabel: 'Studio pair photo',
    condition: 'Like New · 9.5/10',
    authenticityNote:
      'Verified pair with clean suede overlays and sculpted dual-density midsole.',
    isNewArrival: true,
    inStock: true,
    availableSizes: [40, 41, 42, 43, 44],
    sizes: makeSizesFromAvailable([40, 41, 42, 43, 44], true),
    description:
      'Chunky Y2K-inspired runner pairing breathable open mesh with brushed sea-salt suede.',
  },
  {
    id: 'ms-aj4-white-cement',
    name: 'Air Jordan 4 Retro',
    colorway: 'White Cement / Tech Grey',
    brand: 'Jordan',
    category: 'Retro & Basketball',
    sizeMode: 'shoes',
    priceKes: 9500,
    image: assetUrl('/src/assets/images/aj4_white_cement_1796419140735.jpg'),
    imageLabel: 'Studio pair photo',
    condition: '9/10 · Clean',
    authenticityNote:
      'Inspected tumbled leather upper, crisp speckled wings, and intact Air unit.',
    isNewArrival: true,
    inStock: true,
    availableSizes: [41, 42, 43, 44],
    sizes: makeSizesFromAvailable([41, 42, 43, 44], true),
    description:
      'Heritage court high-top with signature cement speckle accents and breathable mesh netting.',
  },
  {
    id: 'ms-af1-triple-white',
    name: 'Air Force 1 Low ’07',
    colorway: 'Triple White',
    brand: 'Nike',
    category: 'Classics',
    sizeMode: 'shoes',
    priceKes: 6400,
    image: assetUrl('/src/assets/images/af1_triple_white_1796419139752.jpg'),
    imageLabel: 'Studio pair photo',
    condition: '9/10 · Clean',
    authenticityNote:
      'Cleaned full-grain leather with crisp toe box and minimal outsole wear.',
    isNewArrival: false,
    inStock: true,
    availableSizes: [38, 39, 40, 41, 42, 43],
    sizes: makeSizesFromAvailable([38, 39, 40, 41, 42, 43], true),
    description:
      'Timeless triple-white low-top leather staple built for everyday street rotation.',
  },
  {
    id: 'ms-asics-kayano-14',
    name: 'ASICS GEL-Kayano 14',
    colorway: 'Cream / Metallic Plum',
    brand: 'ASICS',
    category: 'Running & Tech',
    sizeMode: 'shoes',
    priceKes: 7400,
    image: assetUrl('/src/assets/images/asics_kayano_14_1796419141806.jpg'),
    imageLabel: 'Studio pair photo',
    condition: '9/10 · Verified',
    authenticityNote:
      'Sanitized technical mesh upper with responsive GEL cushioning intact.',
    isNewArrival: true,
    inStock: true,
    availableSizes: [39, 40, 42, 43],
    sizes: makeSizesFromAvailable([39, 40, 42, 43], true),
    description:
      'Late-2000s performance runner silhouette with metallic overlays and lightweight stability.',
  },
  {
    id: 'ms-ivory-suede-court',
    name: 'Minimalist Bone Court Low',
    colorway: 'Warm Ivory / Suede Heel',
    brand: 'Atelier Thrift',
    category: 'Luxury',
    sizeMode: 'shoes',
    priceKes: 8500,
    image: assetUrl('/src/assets/images/artisan_court_luxury_1796419142041.jpg'),
    imageLabel: 'Actual thrifted pair photo',
    condition: 'Like New · 9.5/10',
    authenticityNote:
      'Hand-checked pre-loved calfskin court silhouette with zero heel drag.',
    isNewArrival: true,
    inStock: true,
    availableSizes: [40, 41, 43],
    sizes: makeSizesFromAvailable([40, 41, 43], true),
    description:
      'Clean ivory leather dress-court pair with brushed suede heel tab and stitched rubber sole.',
  },
  {
    id: 'ms-dunk-low-panda',
    name: 'Nike Dunk Low Retro',
    colorway: 'White / Black Panda',
    brand: 'Nike',
    category: 'Classics',
    sizeMode: 'shoes',
    priceKes: 6800,
    image: assetUrl('/src/assets/images/dunk_low_panda_1796419141367.jpg'),
    imageLabel: 'Studio pair photo',
    condition: '8.5/10 · Clean',
    authenticityNote:
      'Verified leather panels, clean laces, and strong heel tread remaining.',
    isNewArrival: false,
    inStock: true,
    availableSizes: [38, 40, 41, 42],
    sizes: makeSizesFromAvailable([38, 40, 41, 42], true),
    description:
      'Classic two-tone black and white leather Dunk Low with padded collar.',
  },
  {
    id: 'ms-heavy-washed-tee',
    name: 'Heavyweight Washed Box Tee',
    colorway: 'Faded Charcoal / Vintage Black',
    brand: 'M✕S Vintage',
    category: 'T-Shirts',
    sizeMode: 'tops',
    priceKes: 2200,
    image: assetUrl('/src/assets/images/thrift_apparel_stack_1796912730981.jpg'),
    imageLabel: 'Actual thrifted drop photo',
    condition: '9/10 · Soft Wash',
    authenticityNote:
      'Pre-loved heavyweight cotton tee—washed, steamed, and verified with no pinholes.',
    isNewArrival: true,
    inStock: true,
    availableSizes: ['M', 'L', 'XL'],
    sizes: makeSizesFromAvailable(['M', 'L', 'XL'], true, APPAREL_TOP_SIZES),
    description:
      'Thick sun-faded cotton jersey T-shirt with relaxed drop-shoulder drape.',
  },
  {
    id: 'ms-utility-cargo-flatlay',
    name: 'Olive Utility Cargo Trousers',
    colorway: 'Washed Olive',
    brand: 'M✕S Vintage',
    category: 'Trousers',
    sizeMode: 'trousers',
    priceKes: 3800,
    image: assetUrl('/src/assets/images/hero_thrift_flatlay_1796912729029.jpg'),
    imageLabel: 'Actual thrifted drop photo',
    condition: '9/10 · Clean',
    authenticityNote:
      'Pre-loved cotton ripstop cargos. All snaps and pocket stitching verified intact.',
    isNewArrival: false,
    inStock: true,
    availableSizes: ['30', '32', '34'],
    sizes: makeSizesFromAvailable(['30', '32', '34'], true, TROUSER_WAIST_SIZES),
    description:
      'Relaxed-fit olive utility cargo trousers with bellowed side pockets and sturdy twill weave.',
  },
];

export function formatKes(amount: number): string {
  return `KES ${amount.toLocaleString('en-KE')}`;
}

export function getTotalStock(product: SneakerProduct): number {
  if (!product.inStock) return 0;
  return product.sizes.reduce((sum, entry) => sum + entry.stock, 0);
}

export function buildWhatsAppOrderUrl(
  product: SneakerProduct,
  size: SizeValue,
  whatsappNumber = STORE_CONFIG.whatsappNumber
): string {
  const sizePhrase =
    String(size).toLowerCase() === 'one size' ? 'One Size' : `Size ${size}`;
  const message = `Yo ${STORE_CONFIG.shortMark}! I want to order the ${product.name} in ${sizePhrase} (${formatKes(product.priceKes)}).`;

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppDropsUrl(
  phoneInput?: string,
  whatsappNumber = STORE_CONFIG.whatsappNumber
): string {
  const note = phoneInput?.trim()
    ? `Hi ${STORE_CONFIG.brandName}, please add my WhatsApp (${phoneInput.trim()}) for drop alerts.`
    : `Hi ${STORE_CONFIG.brandName}, I'd like to get drop alerts on WhatsApp.`;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(note)}`;
}

export function buildWhatsAppGeneralUrl(
  whatsappNumber = STORE_CONFIG.whatsappNumber
): string {
  const note = `Hi ${STORE_CONFIG.brandName}, I'd like to ask about available thrifted items and sizing.`;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(note)}`;
}
