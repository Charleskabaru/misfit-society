import { MessageCircle } from 'lucide-react';
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CatalogToolbar,
  type CategoryFilter,
} from './components/CatalogToolbar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import {
  ProductDetailModal,
  WhatsAppDropsModal,
} from './components/Modals';
import { ProductCard } from './components/ProductCard';
import {
  MobileNavDrawer,
  SizeGuideModal,
  WishlistDrawer,
} from './components/StoreDrawers';
import { ViceHeroAndCategories } from './components/ViceHeroAndCategories';
import {
  buildWhatsAppGeneralUrl,
  PRODUCT_CATEGORIES,
  STORE_CONFIG,
  type SizeValue,
  type SneakerBrand,
  type SneakerProduct,
} from './data/sneakers';
import { fetchShoes } from './lib/shoeRepository';
import {
  fetchSocialAccounts,
  fetchStoreConfig,
  mergeSocialAccountsWithDefaults,
  type SocialAccount,
} from './lib/socialRepository';

const LazyAdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({
    default: m.AdminDashboard,
  }))
);

const WISHLIST_STORAGE_KEY = 'ske_wishlist_v1';

function loadWishlistIds(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function isAdminRoute(hash: string): boolean {
  return hash.replace(/\/+$/, '') === '#admin';
}

export default function App() {
  const [hash, setHash] = useState<string>(() => window.location.hash);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const backToStore = () => {
    window.location.hash = '';
    window.scrollTo({ top: 0 });
  };

  if (isAdminRoute(hash)) {
    return (
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#0B0914] text-[#FAF7FF] flex items-center justify-center p-6">
              <div className="bg-[#141122] border border-[#2C2446] rounded-xl px-6 py-5 text-sm text-[#C4BDD9]">
                Loading MISFIT SOCIETY Admin Portal...
              </div>
            </div>
          }
        >
          <LazyAdminDashboard onBackToStore={backToStore} />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <Storefront />
    </ErrorBoundary>
  );
}

function Storefront() {
  const [firestoreShoes, setFirestoreShoes] = useState<SneakerProduct[]>([]);
  const [hasLoadedFirestore, setHasLoadedFirestore] = useState(false);
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>(() =>
    mergeSocialAccountsWithDefaults([])
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    STORE_CONFIG.whatsappNumber
  );

  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All');
  const [selectedBrand, setSelectedBrand] = useState<'All' | SneakerBrand>(
    'All'
  );
  const [selectedSize, setSelectedSize] = useState<'All' | SizeValue>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlistIds, setWishlistIds] = useState<string[]>(loadWishlistIds);

  const [inspectedProduct, setInspectedProduct] = useState<{
    product: SneakerProduct;
    size: SizeValue | null;
  } | null>(null);
  const [dropsModalOpen, setDropsModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const catalogRef = useRef<HTMLElement>(null);
  const [overCatalog, setOverCatalog] = useState(false);

  // Keep the floating WhatsApp button from covering the order buttons.
  useEffect(() => {
    const node = catalogRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOverCatalog(entry.isIntersecting),
      { rootMargin: '-20% 0px -10% 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;

    async function loadStorefrontData() {
      const [shoesResult, socialResult, configResult] =
        await Promise.allSettled([
          fetchShoes(),
          fetchSocialAccounts(),
          fetchStoreConfig(),
        ]);

      if (!active) return;

      if (shoesResult.status === 'fulfilled') {
        setFirestoreShoes(shoesResult.value);
      }
      setHasLoadedFirestore(true);

      if (socialResult.status === 'fulfilled') {
        setSocialAccounts(mergeSocialAccountsWithDefaults(socialResult.value));
      }

      if (configResult.status === 'fulfilled') {
        setWhatsappNumber(configResult.value.whatsappOrderNumber);
      }
    }

    void loadStorefrontData();
    return () => {
      active = false;
    };
  }, []);

  // Only real stock from the database is ever shown to customers.
  const activeCatalog = firestoreShoes;

  const wishlistItems = useMemo(() => {
    const idSet = new Set(wishlistIds);
    return activeCatalog.filter((item) => idSet.has(item.id));
  }, [activeCatalog, wishlistIds]);

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const dynamicBrands = useMemo(() => {
    const categoryNames = new Set<string>(PRODUCT_CATEGORIES);
    return Array.from(
      new Set(
        activeCatalog
          .map((p) => p.brand.trim())
          .filter((b) => b.length > 0 && !categoryNames.has(b))
      )
    ).sort();
  }, [activeCatalog]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return activeCatalog.filter((item) => {
      if (selectedCategory === 'New Drops' && !item.isNewArrival) {
        return false;
      }
      if (
        selectedCategory !== 'All' &&
        selectedCategory !== 'New Drops' &&
        item.category !== selectedCategory &&
        item.brand !== selectedCategory
      ) {
        return false;
      }
      if (selectedBrand !== 'All' && item.brand !== selectedBrand) {
        return false;
      }
      if (
        selectedSize !== 'All' &&
        (!item.inStock ||
          !item.sizes.some(
            (s) => String(s.size) === String(selectedSize) && s.stock > 0
          ))
      ) {
        return false;
      }
      if (query) {
        const hay =
          `${item.name} ${item.colorway} ${item.brand} ${item.category}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [activeCatalog, selectedCategory, selectedBrand, selectedSize, searchQuery]);

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectCategoryAndScroll = (category: CategoryFilter) => {
    setSelectedCategory(category);
    scrollToCatalog();
  };

  const handleFocusSearch = () => {
    setMobileFiltersOpen(true);
    scrollToCatalog();
    setTimeout(() => searchInputRef.current?.focus(), 220);
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedBrand('All');
    setSelectedSize('All');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0914] text-[#FAF7FF] overflow-x-hidden">
      <Header
        wishlistCount={wishlistItems.length}
        onOpenMenu={() => setMobileMenuOpen(true)}
        onSelectNewDrops={() => handleSelectCategoryAndScroll('New Drops')}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onFocusSearch={handleFocusSearch}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenDropsModal={() => setDropsModalOpen(true)}
      />

      <main className="flex-1 w-full">
        <ViceHeroAndCategories
          catalog={activeCatalog}
          onShopCollection={scrollToCatalog}
          onOpenSizeGuide={() => setSizeGuideOpen(true)}
          onSelectDepartment={handleSelectCategoryAndScroll}
        />

        <CatalogToolbar
          brands={dynamicBrands}
          selectedCategory={selectedCategory}
          selectedBrand={selectedBrand}
          selectedSize={selectedSize}
          searchQuery={searchQuery}
          resultCount={filteredProducts.length}
          totalCount={activeCatalog.length}
          mobileFiltersOpen={mobileFiltersOpen}
          searchInputRef={searchInputRef}
          onToggleMobileFilters={() =>
            setMobileFiltersOpen((prev) => !prev)
          }
          onCategoryChange={setSelectedCategory}
          onBrandChange={setSelectedBrand}
          onSizeChange={setSelectedSize}
          onSearchChange={setSearchQuery}
          onResetFilters={handleResetFilters}
        />

        <section
          ref={catalogRef}
          aria-label="Shop catalog"
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pb-14"
        >
          {activeCatalog.length === 0 ? (
            <div className="bg-[#141122] border border-[#2C2446] rounded-xl p-8 sm:p-10 text-center max-w-lg mx-auto my-6">
              <h2 className="font-display text-lg font-semibold text-[#FAF7FF]">
                {hasLoadedFirestore ? 'New stock coming soon' : 'Loading stock...'}
              </h2>
              {hasLoadedFirestore && (
                <p className="mt-1 text-sm text-[#C4BDD9]">
                  Message us on WhatsApp to ask what is landing next.
                </p>
              )}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  preferredSize={selectedSize}
                  whatsappNumber={whatsappNumber}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={toggleWishlist}
                  onInspect={(prod, sz) =>
                    setInspectedProduct({ product: prod, size: sz })
                  }
                />
              ))}
            </div>
          ) : (
            <div className="bg-[#141122] border border-[#2C2446] rounded-xl p-8 sm:p-10 text-center max-w-lg mx-auto my-6">
              <h2 className="font-display text-lg font-semibold text-[#FAF7FF]">
                No items match those filters
              </h2>
              <p className="mt-1 text-sm text-[#C4BDD9]">
                Try clearing your filters to view available stock.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 min-h-[42px] bg-[#FF5E8E] hover:bg-[#FF79A2] text-[#0B0914] text-sm font-bold rounded-lg cursor-pointer"
              >
                Show All Items
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[#2C2446] bg-[#141122]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="space-y-3">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FFB347]">
                Shop
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C4BDD9]">
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryAndScroll('All')}
                    className="hover:text-[#FF5E8E] transition-colors cursor-pointer"
                  >
                    All Footwear &amp; Merch
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryAndScroll('New Drops')}
                    className="hover:text-[#FF5E8E] transition-colors cursor-pointer"
                  >
                    New Drops
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryAndScroll('T-Shirts')}
                    className="hover:text-[#FF5E8E] transition-colors cursor-pointer"
                  >
                    T-Shirts
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryAndScroll('Trousers')}
                    className="hover:text-[#FF5E8E] transition-colors cursor-pointer"
                  >
                    Trousers
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FFB347]">
                Help &amp; Fit
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C4BDD9]">
                <li>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="hover:text-[#FF5E8E] transition-colors cursor-pointer"
                  >
                    Size guide
                  </button>
                </li>
                <li>
                  <a
                    href={buildWhatsAppGeneralUrl(whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#FF5E8E] transition-colors"
                  >
                    WhatsApp Support
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setWishlistOpen(true)}
                    className="hover:text-[#FF5E8E] transition-colors cursor-pointer"
                  >
                    Saved Wishlist
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1 space-y-3">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FFB347]">
                Connect &amp; Drops
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C4BDD9]">
                <li>
                  <button
                    type="button"
                    onClick={() => setDropsModalOpen(true)}
                    className="hover:text-[#FF5E8E] transition-colors cursor-pointer"
                  >
                    Get Drop Alerts
                  </button>
                </li>
                {socialAccounts.map((acc) => (
                  <li key={acc.id}>
                    <a
                      href={acc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#FF5E8E] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>{acc.platform}</span>
                      <span className="font-mono text-xs text-[#9E95B8]">
                        ({acc.handle})
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-[#2C2446] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#C4BDD9]">
            <span>
              © {new Date().getFullYear()} {STORE_CONFIG.brandName}. All rights reserved.
            </span>
            <span className="font-editorial italic text-sm text-[#FF5E8E]">
              Step into your style.
            </span>
          </div>
        </div>
      </footer>

      <MobileNavDrawer
        isOpen={mobileMenuOpen}
        wishlistCount={wishlistItems.length}
        onClose={() => setMobileMenuOpen(false)}
        onSelectCategory={handleSelectCategoryAndScroll}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenDropsModal={() => setDropsModalOpen(true)}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        items={wishlistItems}
        whatsappNumber={whatsappNumber}
        onClose={() => setWishlistOpen(false)}
        onRemove={toggleWishlist}
        onInspect={(prod) => setInspectedProduct({ product: prod, size: null })}
      />

      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        onSelectSize={(size) => {
          setSelectedSize(size);
          setSizeGuideOpen(false);
          scrollToCatalog();
        }}
      />

      <ProductDetailModal
        key={
          inspectedProduct
            ? `${inspectedProduct.product.id}-${inspectedProduct.size}`
            : 'closed'
        }
        product={inspectedProduct?.product ?? null}
        initialSize={inspectedProduct?.size ?? null}
        whatsappNumber={whatsappNumber}
        isWishlisted={
          inspectedProduct
            ? wishlistIds.includes(inspectedProduct.product.id)
            : false
        }
        onToggleWishlist={toggleWishlist}
        onClose={() => setInspectedProduct(null)}
      />

      <WhatsAppDropsModal
        isOpen={dropsModalOpen}
        whatsappNumber={whatsappNumber}
        onClose={() => setDropsModalOpen(false)}
      />

      <a
        href={buildWhatsAppGeneralUrl(whatsappNumber)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className={`${overCatalog && activeCatalog.length > 0 ? 'hidden' : 'inline-flex'} fixed bottom-5 right-4 sm:right-6 z-40 items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#FF5E8E] hover:bg-[#FF79A2] active:scale-[0.98] text-[#0B0914] text-sm font-bold shadow-[0_8px_24px_rgba(255,94,142,0.38)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0914]`}
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
