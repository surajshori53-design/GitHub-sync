import { useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { FoodImage } from './FoodImage';
import type { OfferBanner } from '../types/deskpro';

interface OffersCarouselProps {
  offers: OfferBanner[];
  appliedPromoCode: string | null;
  onApplyOffer: (offer: OfferBanner) => void;
}

export function OffersCarousel({
  offers,
  appliedPromoCode,
  onApplyOffer,
}: OffersCarouselProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth = el.firstElementChild?.clientWidth ?? el.clientWidth;
    if (cardWidth > 0) {
      const idx = Math.round(el.scrollLeft / (cardWidth + 16));
      setActiveIndex(Math.min(Math.max(idx, 0), offers.length - 1));
    }
  };

  const scrollByIndex = (delta: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const nextIdx = Math.min(Math.max(activeIndex + delta, 0), offers.length - 1);
    const cardWidth = el.firstElementChild?.clientWidth ?? el.clientWidth;
    el.scrollTo({
      left: nextIdx * (cardWidth + 16),
      behavior: 'smooth',
    });
    setActiveIndex(nextIdx);
  };

  return (
    <section aria-label="Deskpro Offers and Discounts">
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#1C1C1C]">
            Deskpro Offers & Discounts
          </h2>
          <p className="text-xs text-[#595959]">
            Tap any deal to apply its promo code instantly
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByIndex(-1)}
            disabled={activeIndex === 0}
            aria-label="Previous offer"
            className="w-9 h-9 rounded-full border border-neutral-200 hover:border-neutral-300 disabled:opacity-40 flex items-center justify-center text-[#1C1C1C] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByIndex(1)}
            disabled={activeIndex === offers.length - 1}
            aria-label="Next offer"
            className="w-9 h-9 rounded-full border border-neutral-200 hover:border-neutral-300 disabled:opacity-40 flex items-center justify-center text-[#1C1C1C] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1"
      >
        {offers.map((offer) => {
          const isApplied = appliedPromoCode === offer.code;
          return (
            <div
              key={offer.id}
              className={`snap-start shrink-0 w-[88%] sm:w-[420px] lg:w-[460px] rounded-2xl overflow-hidden bg-gradient-to-r ${offer.accentBg} text-white relative flex items-stretch min-h-[164px]`}
            >
              <div className="p-5 flex-1 flex flex-col justify-between z-10 max-w-[66%]">
                <div>
                  <p className="text-xs font-bold tracking-wide text-white/85">
                    {offer.discountText}
                  </p>
                  <h3 className="mt-1 font-display text-lg sm:text-xl font-extrabold leading-snug text-balance">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-white/80 line-clamp-2 leading-relaxed">
                    {offer.subtitle}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onApplyOffer(offer)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isApplied
                        ? 'bg-[#24963F] text-white'
                        : 'bg-white text-[#1C1C1C] hover:bg-neutral-100'
                    }`}
                  >
                    {isApplied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Applied · {offer.code}</span>
                      </>
                    ) : (
                      <>
                        <span>Use {offer.code}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right visual slice */}
              <div className="w-[38%] relative overflow-hidden">
                <FoodImage
                  src={offer.image}
                  alt={offer.title}
                  fallbackTitle={offer.code}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/15 to-transparent" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Carousel dots */}
      <div className="mt-3 flex items-center justify-center gap-1.5 sm:hidden" aria-hidden="true">
        {offers.map((offer, idx) => (
          <span
            key={offer.id}
            className={`h-1.5 rounded-full transition-all duration-200 ${
              idx === activeIndex ? 'w-5 bg-[#E23744]' : 'w-1.5 bg-neutral-300'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
