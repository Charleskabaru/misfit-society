import { Heart, Menu, Search } from 'lucide-react';
import { STORE_CONFIG } from '../data/sneakers';

interface HeaderProps {
  wishlistCount: number;
  onOpenMenu: () => void;
  onSelectNewDrops: () => void;
  onOpenSizeGuide: () => void;
  onFocusSearch: () => void;
  onOpenWishlist: () => void;
  onOpenDropsModal: () => void;
}

export function Header({
  wishlistCount,
  onOpenMenu,
  onSelectNewDrops,
  onOpenSizeGuide,
  onFocusSearch,
  onOpenWishlist,
  onOpenDropsModal,
}: HeaderProps) {
  return (
    <>
      <div className="bg-[#141122] border-b border-[#2C2446]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-8 py-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs font-medium text-[#C4BDD9] text-center">
          {STORE_CONFIG.trustStripItems.map((item, idx) => (
            <span
              key={item}
              className="inline-flex items-center gap-2.5 whitespace-nowrap"
            >
              {idx > 0 && (
                <span aria-hidden="true" className="text-[#FF5E8E]">
                  ·
                </span>
              )}
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      <header className="sticky top-0 z-30 bg-[#0B0914]/95 backdrop-blur-sm border-b border-[#2C2446]">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open menu"
              className="md:hidden p-2 -ml-1 min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[#FAF7FF] hover:text-[#FF5E8E] rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E]"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <a
              href="#top"
              aria-label={STORE_CONFIG.brandName}
              className="inline-flex items-center min-w-0 py-1 -rotate-1 hover:rotate-0 transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E] rounded"
            >
              <svg
                viewBox="0 0 256 56"
                aria-hidden="true"
                className="h-9 sm:h-11 md:h-12 w-auto max-w-full block drop-shadow-[0_2px_14px_rgba(255,94,142,0.22)]"
              >
                <polygon
                  points="12,3 252,3 252,43 241,53 4,53 4,13"
                  fill="#0B0914"
                  stroke="#FF5E8E"
                  strokeWidth="2.2"
                  strokeLinejoin="miter"
                />
                <polygon points="12,44 20,12 27,12 19,44" fill="#FF5E8E" />

                {/* Bold Signature M✕S Emblem */}
                <text
                  x="31"
                  y="38"
                  fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
                  fontSize="29"
                  fontWeight="800"
                  letterSpacing="-1"
                  fill="#FAF7FF"
                >
                  M
                </text>
                <path
                  d="M61 17 L76 37 M76 17 L61 37"
                  stroke="#FF5E8E"
                  strokeWidth="4"
                  strokeLinecap="square"
                />
                <text
                  x="82"
                  y="38"
                  fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
                  fontSize="29"
                  fontWeight="800"
                  letterSpacing="-1"
                  fill="#FFB347"
                >
                  S
                </text>

                <line
                  x1="112"
                  y1="12"
                  x2="107"
                  y2="44"
                  stroke="#2C2446"
                  strokeWidth="2"
                />

                {/* High-Legibility Stacked MISFIT / SOCIETY Wordmark */}
                <text
                  x="120"
                  y="26"
                  fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                  fontSize="19"
                  fontWeight="800"
                  letterSpacing="1"
                  fill="#FAF7FF"
                >
                  MISFIT
                </text>
                <text
                  x="120"
                  y="42"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="11.5"
                  fontWeight="700"
                  letterSpacing="3.8"
                  fill="#FF5E8E"
                >
                  SOCIETY
                </text>
              </svg>
            </a>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#C4BDD9]"
          >
            <a
              href="#catalog"
              className="hover:text-[#FF5E8E] transition-colors whitespace-nowrap shrink-0"
            >
              Catalog
            </a>
            <a
              href="#catalog"
              onClick={onSelectNewDrops}
              className="hover:text-[#FF5E8E] transition-colors whitespace-nowrap shrink-0"
            >
              New Drops
            </a>
            <a
              href="#departments"
              className="hover:text-[#FF5E8E] transition-colors whitespace-nowrap shrink-0"
            >
              Departments
            </a>
            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="hover:text-[#FF5E8E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Size Guide
            </button>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onFocusSearch}
              aria-label="Search catalog"
              className="p-2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[#FAF7FF] hover:text-[#FF5E8E] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E]"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Saved wishlist (${wishlistCount})`}
              className="relative p-2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[#FAF7FF] hover:text-[#FF5E8E] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E]"
            >
              <Heart className="w-5 h-5" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF5E8E] text-[#0B0914] text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenDropsModal}
              className="hidden min-[360px]:inline-flex items-center px-3 sm:px-4 py-2 min-h-[40px] text-xs sm:text-sm font-bold text-[#0B0914] bg-[#FF5E8E] hover:bg-[#FF79A2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0914]"
            >
              Join Drops
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
