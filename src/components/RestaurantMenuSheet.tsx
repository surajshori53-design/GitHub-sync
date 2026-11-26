import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { FoodImage } from './FoodImage';
import { VegIndicator } from './VegIndicator';
import type { CartItem, MenuItem, Restaurant } from '../types/deskpro';

interface RestaurantMenuSheetProps {
  restaurant: Restaurant | null;
  isFavorite: boolean;
  cart: CartItem[];
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onAddItem: (restaurant: Restaurant, item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOpenCart: () => void;
}

const CATEGORY_ORDER: MenuItem['category'][] = [
  'Recommended',
  'Mains & Signature',
  'Starters & Sides',
  'Desserts & Drinks',
];

export function RestaurantMenuSheet({
  restaurant,
  isFavorite,
  cart,
  onClose,
  onToggleFavorite,
  onAddItem,
  onUpdateQty,
  onOpenCart,
}: RestaurantMenuSheetProps) {
  const [vegOnly, setVegOnly] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const [isHeaderCondensed, setIsHeaderCondensed] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const groupedMenu = useMemo(() => {
    if (!restaurant) return [];
    const filtered = restaurant.menu.filter((dish) => !vegOnly || dish.isVeg);
    return CATEGORY_ORDER.map((category) => ({
      category,
      items: filtered.filter((dish) => dish.category === category),
    })).filter((group) => group.items.length > 0);
  }, [restaurant, vegOnly]);

  const totalItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalAmount = cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);

  const handleScroll = () => {
    const scrollTop = scrollContainerRef.current?.scrollTop ?? 0;
    setIsHeaderCondensed(scrollTop > 130);
  };

  const toggleCategory = (cat: string) => {
    setCollapsedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <AnimatePresence>
      {restaurant && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label={`${restaurant.name} restaurant detail screen`}
          className="fixed inset-0 z-50 bg-white flex flex-col"
        >
          {/* Sticky Top Bar (always pinned with restaurant name & rating) */}
          <header className="sticky top-0 z-30 h-14 px-3 sm:px-6 bg-white/95 backdrop-blur-md border-b border-neutral-200/85 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to restaurants"
                className="min-w-[44px] min-h-[44px] -ml-1 rounded-full hover:bg-neutral-100 flex items-center justify-center text-[#1C1C1C] cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="min-w-0 flex items-center gap-2.5">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#1C1C1C] truncate">
                  {restaurant.name}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#24963F] text-white text-xs font-bold tabular-nums shrink-0">
                  {restaurant.rating.toFixed(1)}
                  <Star className="w-3 h-3 fill-white text-white" />
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {isHeaderCondensed && (
                <span className="hidden sm:inline-block text-xs font-medium text-[#595959] tabular-nums mr-1">
                  {restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} mins
                </span>
              )}
              <button
                type="button"
                onClick={() => onToggleFavorite(restaurant.id)}
                aria-label={isFavorite ? 'Remove from favorites' : 'Save restaurant'}
                className="min-w-[44px] min-h-[44px] rounded-full hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFavorite ? 'fill-[#E23744] text-[#E23744]' : 'text-[#1C1C1C]'
                  }`}
                />
              </button>
            </div>
          </header>

          {/* Scrollable Detail Content */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto"
          >
            <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-28">
              {/* Restaurant Hero Card */}
              <div className="mt-4 rounded-2xl overflow-hidden border border-neutral-200/80 bg-white">
                <div className="relative h-48 sm:h-60 bg-neutral-900">
                  <FoodImage
                    src={restaurant.image}
                    alt={restaurant.name}
                    fallbackTitle={restaurant.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                        {restaurant.name}
                      </h1>
                      <p className="text-xs sm:text-sm text-white/85 mt-1 truncate">
                        {restaurant.cuisines.join(' · ')}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#24963F] text-white text-sm font-bold tabular-nums">
                        {restaurant.rating.toFixed(1)}
                        <Star className="w-3.5 h-3.5 fill-white text-white" />
                      </div>
                      <p className="text-[11px] text-white/80 mt-1 tabular-nums">
                        {restaurant.ratingCount} ratings
                      </p>
                    </div>
                  </div>
                </div>

                {/* Delivery Metadata Strip */}
                <div className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-white">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1C1C1C] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#E23744]" />
                      {restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} mins
                    </span>
                    <span className="text-neutral-300">·</span>
                    <span className="inline-flex items-center gap-1 text-[#595959]">
                      <MapPin className="w-3.5 h-3.5" />
                      {restaurant.locality} ({restaurant.distanceKm.toFixed(1)} km)
                    </span>
                    <span className="text-neutral-300">·</span>
                    <span className="font-semibold">₹{restaurant.priceForTwo} for two</span>
                  </div>

                  {!restaurant.isPureVeg ? (
                    <button
                      type="button"
                      onClick={() => setVegOnly((v) => !v)}
                      aria-pressed={vegOnly}
                      className={`min-h-[36px] px-3 py-1 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        vegOnly
                          ? 'border-[#0F8A65] bg-[#0F8A65]/10 text-[#0F8A65]'
                          : 'border-neutral-200 bg-white text-[#595959] hover:border-neutral-300'
                      }`}
                    >
                      <VegIndicator isVeg />
                      <span>Pure Veg</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F8A65]">
                      <VegIndicator isVeg />
                      <span>100% Pure Veg</span>
                    </span>
                  )}
                </div>

                {restaurant.offerHeadline && (
                  <div className="px-4 py-3 border-t border-neutral-100 bg-rose-50/45 flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#E23744]">
                      {restaurant.offerHeadline}
                    </span>
                    <span className="text-xs font-semibold text-[#595959]">
                      {restaurant.offerSubtext}
                    </span>
                  </div>
                )}
              </div>

              {/* Categorized Menu Sections */}
              <div className="mt-6 space-y-6">
                {groupedMenu.map(({ category, items }) => {
                  const isCollapsed = Boolean(collapsedCategories[category]);

                  return (
                    <section key={category} className="border-b border-neutral-200/80 pb-5 last:border-b-0">
                      <button
                        type="button"
                        onClick={() => toggleCategory(category)}
                        aria-expanded={!isCollapsed}
                        className="w-full min-h-[44px] flex items-center justify-between gap-3 py-1 text-left cursor-pointer"
                      >
                        <h3 className="font-display text-lg font-extrabold text-[#1C1C1C]">
                          {category}{' '}
                          <span className="text-sm font-semibold text-[#595959] tabular-nums">
                            ({items.length})
                          </span>
                        </h3>
                        {isCollapsed ? (
                          <ChevronDown className="w-5 h-5 text-[#595959]" />
                        ) : (
                          <ChevronUp className="w-5 h-5 text-[#595959]" />
                        )}
                      </button>

                      {!isCollapsed && (
                        <div className="mt-2 divide-y divide-neutral-100">
                          {items.map((dish) => {
                            const cartEntry = cart.find((c) => c.item.id === dish.id);
                            const qty = cartEntry?.quantity ?? 0;

                            return (
                              <div
                                key={dish.id}
                                className="py-4 first:pt-2 flex items-start justify-between gap-4"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <VegIndicator isVeg={dish.isVeg} />
                                    {dish.isBestseller && (
                                      <span className="text-xs font-bold text-[#E23744]">
                                        Bestseller
                                      </span>
                                    )}
                                    {dish.rating && (
                                      <span className="text-xs font-semibold text-[#595959] tabular-nums">
                                        · {dish.rating.toFixed(1)} ★
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="mt-1.5 font-display text-[15px] sm:text-base font-bold text-[#1C1C1C]">
                                    {dish.name}
                                  </h4>
                                  <p className="mt-1 text-sm font-bold text-[#1C1C1C] tabular-nums">
                                    ₹{dish.price}
                                  </p>
                                  <p className="mt-1.5 text-xs text-[#595959] leading-relaxed line-clamp-2">
                                    {dish.description}
                                  </p>
                                </div>

                                <div className="relative w-28 sm:w-32 shrink-0 flex flex-col items-center">
                                  <div className="w-28 h-24 sm:w-32 sm:h-28 rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-100">
                                    <FoodImage
                                      src={dish.image}
                                      alt={dish.name}
                                      fallbackTitle={dish.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>

                                  <div className="-mt-4 relative z-10 w-24 sm:w-26">
                                    {qty === 0 ? (
                                      <button
                                        type="button"
                                        onClick={() => onAddItem(restaurant, dish)}
                                        className="w-full h-9 rounded-lg bg-white border border-[#E23744] text-[#E23744] hover:bg-[#E23744] hover:text-white font-display font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-1 cursor-pointer"
                                      >
                                        <span>ADD</span>
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                    ) : (
                                      <div className="w-full h-9 rounded-lg bg-[#E23744] text-white shadow-sm flex items-center justify-between px-1">
                                        <button
                                          type="button"
                                          onClick={() => onUpdateQty(dish.id, -1)}
                                          aria-label={`Decrease quantity of ${dish.name}`}
                                          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-black/15 cursor-pointer"
                                        >
                                          <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="text-xs font-bold tabular-nums">{qty}</span>
                                        <button
                                          type="button"
                                          onClick={() => onUpdateQty(dish.id, 1)}
                                          aria-label={`Increase quantity of ${dish.name}`}
                                          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-black/15 cursor-pointer"
                                        >
                                          <Plus className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Floating 'View Cart' Button (appears only once items are selected) */}
          <AnimatePresence>
            {totalItems > 0 && (
              <motion.div
                initial={{ y: 90, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 90, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="fixed bottom-4 left-4 right-4 z-40 pointer-events-none flex justify-center pb-safe"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCart();
                  }}
                  className="pointer-events-auto w-full max-w-xl h-14 px-5 rounded-2xl bg-[#E23744] hover:bg-[#C82835] active:scale-[0.99] text-white font-display font-bold text-sm flex items-center justify-between shadow-[0_10px_28px_rgba(226,55,68,0.35)] transition-all cursor-pointer"
                >
                  <div className="text-left">
                    <p className="text-xs font-medium text-white/90 tabular-nums">
                      {totalItems} {totalItems === 1 ? 'item' : 'items'} added
                    </p>
                    <p className="text-sm font-extrabold tabular-nums">
                      ₹{totalAmount} plus taxes
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
                    <span>View Cart</span>
                    <ShoppingBag className="w-4 h-4" />
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
