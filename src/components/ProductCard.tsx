import { Heart, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  buildWhatsAppOrderUrl,
  formatKes,
  formatSizeChipShort,
  getTotalStock,
  inferSizeMode,
  type SizeValue,
  type SneakerProduct,
} from '../data/sneakers';

interface ProductCardProps {
  product: SneakerProduct;
  preferredSize: 'All' | SizeValue;
  whatsappNumber?: string;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onInspect: (product: SneakerProduct, selectedSize: SizeValue | null) => void;
}

export function ProductCard({
  product,
  preferredSize,
  whatsappNumber,
  isWishlisted,
  onToggleWishlist,
  onInspect,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const [sizePrompt, setSizePrompt] = useState(false);

  const sizeMode = inferSizeMode(
    product.category,
    product.availableSizes,
    product.sizeMode
  );

  const resolvePreferredSize = (): SizeValue | null => {
    if (!product.inStock) return null;
    if (preferredSize !== 'All') {
      const matched = product.sizes.find(
        (s) => String(s.size) === String(preferredSize) && s.stock > 0
      );
      if (matched) return matched.size;
    }
    return null;
  };

  const [selectedSize, setSelectedSize] = useState<SizeValue | null>(
    resolvePreferredSize
  );

  useEffect(() => {
    if (!product.inStock) {
      setSelectedSize(null);
      setSizePrompt(false);
      return;
    }
    if (preferredSize !== 'All') {
      const matched = product.sizes.find(
        (s) => String(s.size) === String(preferredSize) && s.stock > 0
      );
      if (matched) {
        setSelectedSize(matched.size);
        setSizePrompt(false);
        return;
      }
    }
    if (
      selectedSize !== null &&
      !product.sizes.some(
        (s) => String(s.size) === String(selectedSize) && s.stock > 0
      )
    ) {
      setSelectedSize(null);
    }
  }, [preferredSize, product, selectedSize]);

  useEffect(() => {
    setImgError(false);
  }, [product.image]);

  const totalStock = getTotalStock(product);
  const isSoldOutAll = !product.inStock || totalStock === 0;
  const activeImage = product.image;
  const whatsappUrl =
    selectedSize !== null
      ? buildWhatsAppOrderUrl(product, selectedSize, whatsappNumber)
      : null;

  let statusText: string | null = null;
  let statusTone = 'text-[#C4BDD9]';
  if (isSoldOutAll) {
    statusText = 'Sold Out';
    statusTone = 'text-rose-400 font-semibold';
  } else if (product.isNewArrival) {
    statusText = 'New Drop';
    statusTone = 'text-[#2EE6D6] font-semibold';
  }

  const sizeGridCols =
    product.sizes.length === 1 ? 'grid-cols-1' : 'grid-cols-4';

  const selectSizeLabel =
    sizeMode === 'shoes'
      ? 'Select EU Size'
      : sizeMode === 'trousers'
      ? 'Select Waist Size'
      : 'Select Size';

  return (
    <article className="group bg-[#141122] border border-[#2C2446] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF5E8E]/60">
      <div className="relative w-full aspect-[4/3] bg-[#0B0914] overflow-hidden">
        <button
          type="button"
          onClick={() => onInspect(product, selectedSize)}
          aria-label={`Inspect ${product.name} ${product.colorway}`}
          className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF5E8E]"
        >
          {!imgError ? (
            <img
              src={activeImage}
              alt={`${product.name} in ${product.colorway}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03] ${
                isSoldOutAll ? 'opacity-60 grayscale-[35%]' : ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 sm:p-6 text-center bg-gradient-to-br from-[#141122] to-[#2C2446]">
              <span className="font-display text-sm sm:text-base font-semibold text-[#FAF7FF]">
                {product.name}
              </span>
              <span className="mt-1 text-xs text-[#C4BDD9]">
                {product.colorway}
              </span>
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-[#0B0914]/80 hover:bg-[#0B0914] border border-[#2C2446] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E]"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted
                ? 'fill-[#FF5E8E] text-[#FF5E8E]'
                : 'text-[#FAF7FF]'
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2 text-xs text-[#C4BDD9]">
            <span className="leading-snug">
              {product.brand} <span aria-hidden="true">·</span> {product.category}
            </span>
            {statusText && (
              <span className={`whitespace-nowrap shrink-0 ${statusTone}`}>
                {statusText}
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-baseline justify-between gap-3">
            <button
              type="button"
              onClick={() => onInspect(product, selectedSize)}
              className="text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              <h3 className="font-display text-base sm:text-lg font-semibold text-[#FAF7FF] leading-snug tracking-wide">
                {product.name}
              </h3>
            </button>
            <span className="font-mono text-sm sm:text-[15px] font-bold text-[#FFB347] tabular-nums whitespace-nowrap shrink-0">
              {formatKes(product.priceKes)}
            </span>
          </div>

          <p className="mt-1 text-xs sm:text-sm font-medium text-[#FAF7FF]/90 leading-snug">
            {product.colorway}
          </p>

          <p className="mt-1 font-mono text-xs font-medium text-[#2EE6D6] leading-snug">
            Condition: {product.condition || '9/10 · Clean'}
          </p>

          {product.description && (
            <p className="mt-1.5 text-xs text-[#C4BDD9] leading-relaxed">
              {product.description}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-1 text-xs mb-2">
            <span
              className={`font-medium ${
                sizePrompt ? 'text-[#FF5E8E] font-semibold' : 'text-[#C4BDD9]'
              }`}
            >
              {sizePrompt ? 'Select a size first' : selectSizeLabel}
            </span>
            <button
              type="button"
              onClick={() => onInspect(product, selectedSize)}
              className="text-[#C4BDD9] hover:text-[#2EE6D6] underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              Details
            </button>
          </div>

          <div
            className={`grid ${sizeGridCols} gap-2 rounded-lg transition-all ${
              sizePrompt ? 'p-1 -m-1 ring-1 ring-[#FF5E8E]' : ''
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
                  aria-pressed={isSelected}
                  title={
                    isSoldOut
                      ? `${formatSizeChipShort(entry.size)} — Sold out`
                      : `${formatSizeChipShort(entry.size)} in stock`
                  }
                  onClick={() => {
                    setSelectedSize(entry.size);
                    setSizePrompt(false);
                  }}
                  className={`min-h-[44px] sm:min-h-[46px] px-2 rounded-lg text-sm font-mono font-semibold tabular-nums border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E] ${
                    isSoldOut
                      ? 'bg-[#0B0914] text-[#6D6589] border-[#2C2446] line-through decoration-[#6D6589] decoration-2 cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#FF5E8E] text-[#0B0914] border-[#FF5E8E] font-bold cursor-pointer'
                      : 'bg-[#0B0914] text-[#FAF7FF] border-[#2C2446] hover:border-[#FF5E8E]/70 hover:text-white cursor-pointer'
                  }`}
                >
                  {entry.size}
                </button>
              );
            })}
          </div>
        </div>

        {isSoldOutAll ? (
          <button
            type="button"
            disabled
            className="w-full min-h-[44px] px-4 py-2.5 bg-[#2C2446]/60 text-[#C4BDD9] text-sm font-semibold rounded-lg cursor-not-allowed"
          >
            Currently Sold Out
          </button>
        ) : whatsappUrl && selectedSize !== null ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] px-4 py-2.5 bg-[#FF5E8E] hover:bg-[#FF79A2] text-[#0B0914] text-sm font-bold rounded-lg inline-flex items-center justify-center gap-2 transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141122]"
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
            className="w-full min-h-[44px] px-4 py-2.5 bg-[#FF5E8E] hover:bg-[#FF79A2] text-[#0B0914] text-sm font-bold rounded-lg inline-flex items-center justify-center gap-2 transition-colors text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E8E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141122]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Order on WhatsApp</span>
          </button>
        )}
      </div>
    </article>
  );
}
