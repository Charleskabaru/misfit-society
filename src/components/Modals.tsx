import { Heart, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import {
  buildWhatsAppDropsUrl,
  buildWhatsAppOrderUrl,
  formatKes,
  formatSizeChipShort,
  inferSizeMode,
  STORE_CONFIG,
  type SizeValue,
  type SneakerProduct,
} from '../data/sneakers';

interface ProductDetailModalProps {
  product: SneakerProduct | null;
  initialSize: SizeValue | null;
  whatsappNumber?: string;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  initialSize,
  whatsappNumber,
  isWishlisted,
  onToggleWishlist,
  onClose,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<SizeValue | null>(
    initialSize
  );
  const [sizePrompt, setSizePrompt] = useState(false);

  if (!product) return null;

  const activeImage = product.image;
  const whatsappUrl =
    selectedSize !== null
      ? buildWhatsAppOrderUrl(product, selectedSize, whatsappNumber)
      : null;

  const sizeMode = inferSizeMode(
    product.category,
    product.availableSizes,
    product.sizeMode
  );

  const sizeGridCols =
    product.sizes.length === 1 ? 'grid-cols-1' : 'grid-cols-4';

  const sizePromptDefault =
    sizeMode === 'shoes'
      ? 'Select EU Size (crossed-out sizes are sold out)'
      : 'Select Size (crossed-out sizes are sold out)';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-[#141122] border border-[#2C2446] rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#2C2446]">
          <div className="text-xs text-[#C4BDD9]">
            {product.brand} <span aria-hidden="true">·</span> {product.category}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={
                isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'
              }
              className="p-2 text-[#C4BDD9] hover:text-[#FF5E8E] rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E]"
            >
              <Heart
                className={`w-5 h-5 ${
                  isWishlisted ? 'fill-[#FF5E8E] text-[#FF5E8E]' : ''
                }`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="p-2 -mr-2 text-[#C4BDD9] hover:text-[#FAF7FF] rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div>
            <div className="aspect-[4/3] max-h-[55vh] w-full bg-[#0B0914] rounded-lg overflow-hidden border border-[#2C2446]">
              <img
                src={activeImage}
                alt={`${product.name} ${product.colorway}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            <p className="mt-3 text-xs text-[#C4BDD9]">
              Message on WhatsApp to confirm size availability
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <h2
                id="pdp-modal-title"
                className="font-display text-2xl font-bold text-[#FAF7FF]"
              >
                {product.name}
              </h2>
              <p className="text-sm text-[#C4BDD9] mt-0.5">
                {product.colorway}
              </p>
              <p className="mt-1.5 font-mono text-xs font-medium text-[#2EE6D6]">
                {product.condition || '9/10 · Clean'} <span aria-hidden="true">·</span> {product.imageLabel || 'Actual thrifted photo'}
              </p>
              <p className="mt-2 font-mono text-xl font-bold text-[#FFB347] tabular-nums">
                {formatKes(product.priceKes)}
              </p>
            </div>

            {product.description && (
              <p className="text-sm text-[#C4BDD9] leading-relaxed">
                {product.description}
              </p>
            )}

            {product.authenticityNote && (
              <div className="p-3.5 bg-[#0B0914] border border-[#2C2446] rounded-lg text-xs text-[#C4BDD9] leading-relaxed">
                {product.authenticityNote}
              </div>
            )}

            <div>
              <span
                className={`block text-xs font-medium mb-2 ${
                  sizePrompt ? 'text-[#FF5E8E] font-semibold' : 'text-[#C4BDD9]'
                }`}
              >
                {sizePrompt
                  ? 'Select a size first before ordering on WhatsApp'
                  : sizePromptDefault}
              </span>
              <div
                className={`grid ${sizeGridCols} gap-2 rounded-lg ${
                  sizePrompt ? 'p-1.5 -m-1.5 ring-1 ring-[#FF5E8E]' : ''
                }`}
              >
                {product.sizes.map((entry) => {
                  const isSoldOut = !product.inStock || entry.stock === 0;
                  const isSelected =
                    selectedSize !== null &&
                    String(selectedSize) === String(entry.size) &&
                    !isSoldOut;
                  return (
                    <button
                      key={String(entry.size)}
                      type="button"
                      disabled={isSoldOut}
                      aria-disabled={isSoldOut}
                      onClick={() => {
                        setSelectedSize(entry.size);
                        setSizePrompt(false);
                      }}
                      className={`min-h-[48px] px-2 rounded-lg text-[15px] font-mono font-semibold tabular-nums border transition-colors ${
                        isSoldOut
                          ? 'bg-[#0B0914] text-[#6D6589] border-[#2C2446] line-through decoration-[#6D6589] decoration-2 cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#FF5E8E] text-[#0B0914] border-[#FF5E8E] font-bold cursor-pointer'
                          : 'bg-[#0B0914] text-[#FAF7FF] border-[#2C2446] hover:border-[#FF5E8E]/70 cursor-pointer'
                      }`}
                    >
                      {entry.size}
                    </button>
                  );
                })}
              </div>
            </div>

            {!product.inStock ? (
              <button
                type="button"
                disabled
                className="w-full min-h-[46px] px-4 py-3 bg-[#2C2446]/60 text-[#C4BDD9] text-sm font-semibold rounded-lg cursor-not-allowed"
              >
                Currently Sold Out
              </button>
            ) : whatsappUrl && selectedSize !== null ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[46px] px-4 py-3 bg-[#FF5E8E] hover:bg-[#FF79A2] text-[#0B0914] text-sm font-bold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Order on WhatsApp · {formatSizeChipShort(selectedSize)}
                </span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setSizePrompt(true)}
                className="w-full min-h-[46px] px-4 py-3 bg-[#FF5E8E] hover:bg-[#FF79A2] text-[#0B0914] text-sm font-bold rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Order on WhatsApp</span>
              </button>
            )}

            <p className="text-xs text-[#C4BDD9]">{STORE_CONFIG.tagline}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface WhatsAppDropsModalProps {
  isOpen: boolean;
  whatsappNumber?: string;
  onClose: () => void;
}

export function WhatsAppDropsModal({
  isOpen,
  whatsappNumber,
  onClose,
}: WhatsAppDropsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drops-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-[#141122] border border-[#2C2446] rounded-xl max-w-md w-full p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="drops-modal-title"
              className="font-display text-xl font-bold text-[#FAF7FF]"
            >
              Join Drops
            </h2>
            <p className="mt-1 text-sm text-[#C4BDD9]">
              Get notified on WhatsApp as soon as fresh thrifted pairs and streetwear land at {STORE_CONFIG.brandName}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Drop Alerts modal"
            className="p-2 -mr-2 -mt-1 text-[#C4BDD9] hover:text-[#FAF7FF] rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <a
          href={buildWhatsAppDropsUrl('', whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 w-full min-h-[44px] px-4 py-2.5 bg-[#FF5E8E] hover:bg-[#FF79A2] text-[#0B0914] text-sm font-bold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Get Drop Alerts on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
