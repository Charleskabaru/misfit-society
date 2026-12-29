import { Heart, MessageCircle, Ruler, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import {
  ALL_CATEGORIES,
  buildWhatsAppOrderUrl,
  formatKes,
  STORE_CONFIG,
  type SneakerProduct,
} from '../data/sneakers';
import type { CategoryFilter } from './CatalogToolbar';

interface MobileNavDrawerProps {
  isOpen: boolean;
  wishlistCount: number;
  onClose: () => void;
  onSelectCategory: (category: CategoryFilter) => void;
  onOpenWishlist: () => void;
  onOpenSizeGuide: () => void;
  onOpenDropsModal: () => void;
}

export function MobileNavDrawer({
  isOpen,
  wishlistCount,
  onClose,
  onSelectCategory,
  onOpenWishlist,
  onOpenSizeGuide,
  onOpenDropsModal,
}: MobileNavDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Store navigation menu"
      className="fixed inset-0 z-50 flex bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-80 max-w-[85vw] h-full bg-[#141122] border-r border-[#2C2446] flex flex-col justify-between overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between border-b border-[#2C2446] pb-4">
            <span className="font-display text-base font-extrabold tracking-tight text-[#FAF7FF]">
              {STORE_CONFIG.brandName}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="p-2 -mr-2 text-[#C4BDD9] hover:text-[#FAF7FF] rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#FFB347] mb-2.5">
              Shop Categories
            </p>
            <div className="flex flex-col gap-1">
              {ALL_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    onSelectCategory(category);
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2.5 min-h-[42px] rounded-lg text-sm font-medium text-[#FAF7FF] hover:bg-[#2C2446]/60 hover:text-[#FF5E8E] transition-colors cursor-pointer"
                >
                  {category === 'All' ? 'All Footwear & Merch' : category}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#2C2446] pt-4 space-y-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWishlist();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 min-h-[42px] rounded-lg text-sm font-medium text-[#FAF7FF] hover:bg-[#2C2446]/60 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#FF5E8E]" aria-hidden="true" />
                <span>Wishlist</span>
              </span>
              <span className="font-mono text-xs text-[#FFB347] tabular-nums">
                {wishlistCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSizeGuide();
              }}
              className="w-full flex items-center gap-2 px-3 py-2.5 min-h-[42px] rounded-lg text-sm font-medium text-[#FAF7FF] hover:bg-[#2C2446]/60 cursor-pointer"
            >
              <Ruler className="w-4 h-4 text-[#2EE6D6]" aria-hidden="true" />
              <span>Size Guide</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDropsModal();
              }}
              className="w-full flex items-center gap-2 px-3 py-2.5 min-h-[42px] rounded-lg text-sm font-medium text-[#FAF7FF] hover:bg-[#2C2446]/60 cursor-pointer"
            >
              <MessageCircle
                className="w-4 h-4 text-[#FF5E8E]"
                aria-hidden="true"
              />
              <span>Get Drop Alerts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface WishlistDrawerProps {
  isOpen: boolean;
  items: SneakerProduct[];
  whatsappNumber?: string;
  onClose: () => void;
  onRemove: (id: string) => void;
  onInspect: (product: SneakerProduct) => void;
}

export function WishlistDrawer({
  isOpen,
  items,
  whatsappNumber,
  onClose,
  onRemove,
  onInspect,
}: WishlistDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved wishlist"
      className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-96 max-w-[92vw] h-full bg-[#141122] border-l border-[#2C2446] flex flex-col justify-between overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#2C2446] pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#FAF7FF]">
                Saved Wishlist
              </h2>
              <p className="text-xs text-[#C4BDD9] tabular-nums">
                {items.length} {items.length === 1 ? 'item' : 'items'} saved
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close wishlist"
              className="p-2 -mr-2 text-[#C4BDD9] hover:text-[#FAF7FF] rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Heart
                className="w-8 h-8 text-[#FF5E8E]/70 mx-auto"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#FAF7FF]">
                No saved items yet
              </p>
              <p className="text-xs text-[#C4BDD9]">
                Tap the heart icon on any sneaker, T-shirt, or trouser drop to save it here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#2C2446]">
              {items.map((item) => {
                const defaultSize =
                  item.availableSizes[0] ?? item.sizes[0]?.size ?? 'One Size';
                return (
                  <div key={item.id} className="py-4 flex gap-3 items-start">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspect(item);
                      }}
                      className="w-20 h-16 rounded-lg overflow-hidden bg-[#0B0914] border border-[#2C2446] shrink-0 cursor-pointer"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspect(item);
                        }}
                        className="text-left font-display text-sm font-semibold text-[#FAF7FF] hover:text-[#FF5E8E] leading-snug block w-full cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <p className="text-xs text-[#C4BDD9] leading-snug mt-0.5">
                        {item.colorway}
                      </p>
                      <p className="mt-1 font-mono text-xs font-bold text-[#FFB347] tabular-nums">
                        {formatKes(item.priceKes)}
                      </p>

                      <div className="mt-2.5 flex items-center gap-2">
                        {item.inStock && (
                          <a
                            href={buildWhatsAppOrderUrl(
                              item,
                              defaultSize,
                              whatsappNumber
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FF5E8E] hover:bg-[#FF79A2] text-[#0B0914] text-xs font-bold rounded-md transition-colors"
                          >
                            <MessageCircle
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>Order</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="p-1.5 text-[#C4BDD9] hover:text-rose-400 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSize?: (euSize: number) => void;
}

const SHOE_SIZE_ROWS = [
  { eu: 38, uk: '5', us: '6', cm: '24.0' },
  { eu: 39, uk: '5.5', us: '6.5', cm: '24.5' },
  { eu: 40, uk: '6', us: '7', cm: '25.0' },
  { eu: 41, uk: '7', us: '8', cm: '26.0' },
  { eu: 42, uk: '7.5', us: '8.5', cm: '26.5' },
  { eu: 43, uk: '8.5', us: '9.5', cm: '27.5' },
  { eu: 44, uk: '9.5', us: '10.5', cm: '28.5' },
  { eu: 45, uk: '10.5', us: '11.5', cm: '29.5' },
];

export function SizeGuideModal({
  isOpen,
  onClose,
  onSelectSize,
}: SizeGuideModalProps) {
  const [pickedEu, setPickedEu] = useState<number>(42);

  if (!isOpen) return null;

  const activeRow =
    SHOE_SIZE_ROWS.find((row) => row.eu === pickedEu) ?? SHOE_SIZE_ROWS[4];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-[#141122] border border-[#2C2446] rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 shadow-2xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#2C2446] pb-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#2EE6D6]">
              Find Your Fit
            </p>
            <h2
              id="size-guide-title"
              className="mt-1 font-display text-xl font-bold text-[#FAF7FF]"
            >
              Footwear &amp; Apparel Size Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-2 -mr-2 text-[#C4BDD9] hover:text-[#FAF7FF] rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-[#0B0914] border border-[#2C2446] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#C4BDD9] space-y-1">
            <p className="font-semibold text-[#FAF7FF]">
              Selected Fit: <span className="font-mono text-[#FF5E8E]">EU {activeRow.eu}</span> · UK {activeRow.uk} · US {activeRow.us} ({activeRow.cm} cm)
            </p>
            <p>Tap any size row below to preview conversions and filter the catalog.</p>
          </div>
          {onSelectSize && (
            <button
              type="button"
              onClick={() => onSelectSize(activeRow.eu)}
              className="px-4 py-2 min-h-[40px] bg-[#FF5E8E] hover:bg-[#FF79A2] text-[#0B0914] text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Shop EU {activeRow.eu}
            </button>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="font-display text-sm font-bold text-[#FAF7FF]">
            Sneakers (EU 38–45)
          </h3>
          <div className="overflow-x-auto border border-[#2C2446] rounded-lg">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead className="bg-[#0B0914] text-[#FFB347]">
                <tr>
                  <th className="px-3 py-2.5">EU</th>
                  <th className="px-3 py-2.5">UK</th>
                  <th className="px-3 py-2.5">US Men</th>
                  <th className="px-3 py-2.5">Foot (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2C2446] text-[#FAF7FF]">
                {SHOE_SIZE_ROWS.map((row) => {
                  const isSelected = row.eu === pickedEu;
                  return (
                    <tr
                      key={row.eu}
                      onClick={() => setPickedEu(row.eu)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#FF5E8E]/15'
                          : 'hover:bg-[#2C2446]/40'
                      }`}
                    >
                      <td className="px-3 py-2.5 font-bold text-[#FF5E8E]">
                        EU {row.eu}
                      </td>
                      <td className="px-3 py-2.5">{row.uk}</td>
                      <td className="px-3 py-2.5">{row.us}</td>
                      <td className="px-3 py-2.5">{row.cm} cm</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#C4BDD9]">
          <div className="p-4 bg-[#0B0914] border border-[#2C2446] rounded-lg space-y-1.5">
            <h3 className="font-display text-sm font-bold text-[#FAF7FF]">
              T-Shirts &amp; Hoodies (XS–XXL)
            </h3>
            <p className="leading-relaxed">
              Relaxed streetwear cut. True to standard size for a clean drape; go one size up for an oversized boxy fit.
            </p>
          </div>
          <div className="p-4 bg-[#0B0914] border border-[#2C2446] rounded-lg space-y-1.5">
            <h3 className="font-display text-sm font-bold text-[#FAF7FF]">
              Trousers (Waist 28–40)
            </h3>
            <p className="leading-relaxed">
              Measured across the flat waistband in inches. Message us on WhatsApp if you want exact length or thigh measurements before ordering.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
