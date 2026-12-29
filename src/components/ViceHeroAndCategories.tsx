import { assetUrl } from '../lib/assetUrl';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { formatKes, type SneakerProduct } from '../data/sneakers';
import type { CategoryFilter } from './CatalogToolbar';

interface ViceHeroAndCategoriesProps {
  catalog: SneakerProduct[];
  onShopCollection: () => void;
  onOpenSizeGuide: () => void;
  onSelectDepartment: (category: CategoryFilter) => void;
}

const FEATURED_DEPARTMENTS: Array<{
  title: string;
  subtitle: string;
  category: CategoryFilter;
  matchCategories: string[];
  image: string;
}> = [
  {
    title: 'Retro & Basketball',
    subtitle: 'AJ4s, high-tops & hardwood icons',
    category: 'Retro & Basketball',
    matchCategories: ['Retro & Basketball'],
    image: assetUrl('/src/assets/images/aj4_white_cement_1796419140735.jpg'),
  },
  {
    title: 'Classics & Court',
    subtitle: 'Crisp leather lows & everyday staples',
    category: 'Classics',
    matchCategories: ['Classics', 'Luxury'],
    image: assetUrl('/src/assets/images/af1_triple_white_1796419139752.jpg'),
  },
  {
    title: 'Running & Tech',
    subtitle: 'Sculpted mesh runners & Y2K comfort',
    category: 'Running & Tech',
    matchCategories: ['Running & Tech'],
    image: assetUrl('/src/assets/images/asics_kayano_14_1796419141806.jpg'),
  },
  {
    title: 'Tees & Cargos',
    subtitle: 'Heavyweight cotton & utility trousers',
    category: 'T-Shirts',
    matchCategories: ['T-Shirts', 'Trousers', 'Hoodies & Merch'],
    image: assetUrl('/src/assets/images/thrift_apparel_stack_1796912730981.jpg'),
  },
];

function getDepartmentMinPrice(
  catalog: SneakerProduct[],
  matchCategories: string[]
): number | null {
  const matching = catalog.filter(
    (item) => matchCategories.includes(item.category) && item.priceKes > 0
  );
  const inStockMatching = matching.filter((item) => item.inStock);
  const pool = inStockMatching.length > 0 ? inStockMatching : matching;
  if (pool.length === 0) return null;
  return Math.min(...pool.map((item) => item.priceKes));
}

export function ViceHeroAndCategories({
  catalog,
  onShopCollection,
  onOpenSizeGuide,
  onSelectDepartment,
}: ViceHeroAndCategoriesProps) {
  const [heroLeftError, setHeroLeftError] = useState(false);
  const [heroRightError, setHeroRightError] = useState(false);

  return (
    <>
      <section
        id="top"
        className="relative overflow-hidden border-b border-[#2C2446] bg-[#0B0914]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,94,142,0.22),transparent_58%),radial-gradient(ellipse_at_bottom_left,rgba(46,230,214,0.08),transparent_50%)]"
        />

        <div className="relative max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-6 pb-8 sm:py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <h1 className="font-display text-[clamp(2.5rem,6vw,4.25rem)] font-extrabold leading-[1.02] tracking-tight text-[#FAF7FF]">
              Step into
              <span className="block font-editorial italic font-normal text-[#FF5E8E] mt-1">
                your style.
              </span>
            </h1>

            <p className="mt-3 font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.28em] text-[#FFB347]">
              M✕S · NEVER FIT IN
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-5 sm:gap-6">
              <button
                type="button"
                onClick={onShopCollection}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-[#FF5E8E] hover:bg-[#FF79A2] active:scale-[0.99] text-[#0B0914] text-sm sm:text-base font-bold rounded-xl shadow-[0_8px_24px_rgba(255,94,142,0.28)] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0914]"
              >
                <span>Shop the collection</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="inline-flex items-center min-h-[44px] px-1 text-sm sm:text-base font-semibold text-[#FAF7FF] hover:text-[#2EE6D6] underline decoration-[#2EE6D6] decoration-2 underline-offset-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EE6D6] rounded"
              >
                Find your fit
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-12 gap-3 sm:gap-4 items-stretch">
            <button
              type="button"
              onClick={() => onSelectDepartment('New Drops')}
              className="group col-span-7 relative rounded-2xl overflow-hidden bg-[#D9D9D6] border border-[#2C2446] hover:border-[#FF5E8E]/80 h-[225px] sm:h-[310px] lg:h-full lg:min-h-[360px] text-left cursor-pointer transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E]"
            >
              {!heroLeftError ? (
                <img
                  src={assetUrl('/src/assets/images/nb_9060_seasalt_1796419140825.jpg')}
                  alt="New Rotation — NB 9060 Sea Salt sneakers"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroLeftError(true)}
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 bg-gradient-to-br from-[#141122] to-[#2C2446]">
                  <span className="font-display text-lg font-bold text-[#FAF7FF]">
                    New Rotation
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0914]/85 via-[#0B0914]/15 to-transparent"
              />
              <span className="absolute bottom-3.5 left-3.5 sm:bottom-4 sm:left-4 text-xs sm:text-sm font-mono font-semibold text-[#FAF7FF] tracking-wide">
                New Rotation
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectDepartment('Classics')}
              className="group col-span-5 relative rounded-2xl overflow-hidden bg-[#D9D9D6] border border-[#2C2446] hover:border-[#FFB347]/80 h-[225px] sm:h-[310px] lg:h-full lg:min-h-[360px] text-left cursor-pointer transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB347]"
            >
              {!heroRightError ? (
                <img
                  src={assetUrl('/src/assets/images/artisan_court_luxury_1796419142041.jpg')}
                  alt="Court and Street — Minimalist bone leather sneakers"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroRightError(true)}
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-4 bg-gradient-to-br from-[#141122] to-[#2C2446]">
                  <span className="font-mono text-xs text-[#FFB347]">
                    Court &amp; Street
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0914]/85 via-[#0B0914]/15 to-transparent"
              />
              <span className="absolute bottom-3.5 left-3.5 sm:bottom-4 sm:left-4 text-xs sm:text-sm font-mono font-semibold text-[#FFB347] tracking-wide">
                Court &amp; Street
              </span>
            </button>
          </div>
        </div>
      </section>

      <section
        id="departments"
        aria-label="Shop by department"
        className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-6 pb-2"
      >
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#FAF7FF]">
            Shop by Department
          </h2>
          <button
            type="button"
            onClick={() => onSelectDepartment('All')}
            className="text-xs sm:text-sm font-semibold text-[#FF5E8E] hover:text-[#FF79A2] cursor-pointer transition-colors"
          >
            View all drops
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {FEATURED_DEPARTMENTS.map((dept) => {
            const minPrice = getDepartmentMinPrice(
              catalog,
              dept.matchCategories
            );
            return (
              <button
                key={dept.title}
                type="button"
                onClick={() => onSelectDepartment(dept.category)}
                className="group text-left bg-[#141122] border border-[#2C2446] hover:border-[#FF5E8E]/70 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E]"
              >
                <div className="aspect-[16/10] w-full bg-[#D9D9D6] overflow-hidden relative">
                  <img
                    src={dept.image}
                    alt={dept.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#141122]/75 via-transparent to-transparent"
                  />
                </div>
                <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <span className="block font-display text-sm sm:text-base font-bold text-[#FAF7FF] group-hover:text-[#FF5E8E] transition-colors leading-snug">
                      {dept.title}
                    </span>
                    <span className="block mt-1 text-xs text-[#C4BDD9] leading-relaxed">
                      {dept.subtitle}
                    </span>
                  </div>
                  <span className="block font-mono text-xs font-bold text-[#FFB347] tabular-nums">
                    {minPrice === null ? 'Coming soon' : `From ${formatKes(minPrice)}`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
