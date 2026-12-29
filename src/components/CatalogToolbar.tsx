import { Search, SlidersHorizontal, X } from 'lucide-react';
import { type RefObject } from 'react';
import {
  ALL_CATEGORIES,
  ALL_EU_SIZES,
  APPAREL_TOP_SIZES,
  ONE_SIZE_OPTIONS,
  STORE_CONFIG,
  TROUSER_WAIST_SIZES,
  type SizeValue,
  type SneakerBrand,
  type SneakerCategory,
} from '../data/sneakers';

export type CategoryFilter = 'All' | 'New Drops' | SneakerCategory;

interface CatalogToolbarProps {
  brands: string[];
  selectedCategory: CategoryFilter;
  selectedBrand: 'All' | SneakerBrand;
  selectedSize: 'All' | SizeValue;
  searchQuery: string;
  resultCount: number;
  totalCount: number;
  mobileFiltersOpen: boolean;
  searchInputRef?: RefObject<HTMLInputElement | null>;
  onToggleMobileFilters: () => void;
  onCategoryChange: (cat: CategoryFilter) => void;
  onBrandChange: (brand: 'All' | SneakerBrand) => void;
  onSizeChange: (size: 'All' | SizeValue) => void;
  onSearchChange: (q: string) => void;
  onResetFilters: () => void;
}

export function CatalogToolbar({
  brands,
  selectedCategory,
  selectedBrand,
  selectedSize,
  searchQuery,
  resultCount,
  totalCount,
  mobileFiltersOpen,
  searchInputRef,
  onToggleMobileFilters,
  onCategoryChange,
  onBrandChange,
  onSizeChange,
  onSearchChange,
  onResetFilters,
}: CatalogToolbarProps) {
  const activeFilterCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (selectedBrand !== 'All' ? 1 : 0) +
    (selectedSize !== 'All' ? 1 : 0) +
    (searchQuery.trim().length > 0 ? 1 : 0);

  const hasActiveFilter = activeFilterCount > 0;

  return (
    <section
      id="catalog"
      className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 pb-3 sm:pt-8 sm:pb-4"
    >
      <div className="pb-3 border-b border-[#2C2446] flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#FAF7FF]">
          {STORE_CONFIG.brandName} Rotation
        </h2>
        <p className="text-xs sm:text-sm text-[#C4BDD9]">
          {STORE_CONFIG.tagline}
        </p>
      </div>

      {/* Mobile: Filter & Search toggle + visible item count */}
      <div className="pt-3 flex items-center justify-between gap-2 md:hidden">
        <button
          type="button"
          aria-expanded={mobileFiltersOpen}
          aria-controls="mobile-filter-panel"
          onClick={onToggleMobileFilters}
          className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] text-sm font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
            mobileFiltersOpen || hasActiveFilter
              ? 'bg-[#FF5E8E] text-[#0B0914] border-[#FF5E8E]'
              : 'bg-[#141122] text-[#FAF7FF] border-[#2C2446] hover:border-[#FF5E8E]/60'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Filter &amp; Search{hasActiveFilter ? ` (${activeFilterCount})` : ''}
          </span>
        </button>

        <div className="flex items-center gap-2 text-xs text-[#C4BDD9] tabular-nums">
          <span>
            {resultCount}/{totalCount} items
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#FF5E8E] underline underline-offset-4 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Collapsible filter drawer on mobile, always visible on md+ */}
      <div
        id="mobile-filter-panel"
        className={`${
          mobileFiltersOpen ? 'flex' : 'hidden'
        } md:flex pt-3 flex-col lg:flex-row lg:items-center justify-between gap-3`}
      >
        <div
          role="tablist"
          aria-label="Shop categories"
          className="flex flex-wrap items-center gap-1.5"
        >
          {ALL_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`px-3 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E] ${
                  isActive
                    ? 'bg-[#FF5E8E] text-[#0B0914] font-bold'
                    : 'bg-[#141122] text-[#C4BDD9] border border-[#2C2446] hover:border-[#FF5E8E]/60 hover:text-[#FAF7FF]'
                }`}
              >
                {category === 'All' ? 'All Items' : category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-initial min-w-[160px]">
            <Search
              className="w-4 h-4 text-[#C4BDD9] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="catalog-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search item..."
              aria-label="Search item"
              className="w-full sm:w-44 pl-9 pr-3 py-2 min-h-[40px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#141122] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E] focus:border-[#FF5E8E]"
            />
          </div>

          <label className="sr-only" htmlFor="brand-filter">
            Brand
          </label>
          <select
            id="brand-filter"
            value={selectedBrand}
            onChange={(e) =>
              onBrandChange(e.target.value as 'All' | SneakerBrand)
            }
            className="px-3 py-2 min-h-[40px] text-sm font-medium text-[#FAF7FF] bg-[#141122] border border-[#2C2446] rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FF5E8E] focus:border-[#FF5E8E]"
          >
            <option value="All">Brand: All</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                Brand: {brand}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="size-filter">
            Size
          </label>
          <select
            id="size-filter"
            value={selectedSize === 'All' ? 'All' : String(selectedSize)}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'All') {
                onSizeChange('All');
              } else if (
                ALL_EU_SIZES.some((eu) => String(eu) === val)
              ) {
                onSizeChange(Number(val));
              } else {
                onSizeChange(val);
              }
            }}
            className="px-3 py-2 min-h-[40px] text-sm font-medium text-[#FAF7FF] bg-[#141122] border border-[#2C2446] rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FF5E8E] focus:border-[#FF5E8E] tabular-nums"
          >
            <option value="All">Size: All</option>
            <optgroup label="Shoes (EU)">
              {ALL_EU_SIZES.map((sz) => (
                <option key={`eu-${sz}`} value={sz}>
                  Size: EU {sz}
                </option>
              ))}
            </optgroup>
            <optgroup label="T-Shirts &amp; Tops">
              {APPAREL_TOP_SIZES.map((sz) => (
                <option key={`top-${sz}`} value={sz}>
                  Size: {sz}
                </option>
              ))}
            </optgroup>
            <optgroup label="Trousers (Waist)">
              {TROUSER_WAIST_SIZES.map((sz) => (
                <option key={`waist-${sz}`} value={sz}>
                  Waist: {sz}
                </option>
              ))}
            </optgroup>
            <optgroup label="Other">
              {ONE_SIZE_OPTIONS.map((sz) => (
                <option key={`one-${sz}`} value={sz}>
                  {sz}
                </option>
              ))}
            </optgroup>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="hidden md:inline-flex items-center gap-1 px-3 py-2 min-h-[40px] text-sm font-medium text-[#FF5E8E] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C4BDD9] tabular-nums">
        <span>
          Showing {resultCount} of {totalCount} items
        </span>
        <span>Select a size on any item to order on WhatsApp</span>
      </div>
    </section>
  );
}
