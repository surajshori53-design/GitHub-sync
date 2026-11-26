import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bike,
  ChevronDown,
  MapPin,
  Percent,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  User,
  X,
  Zap,
} from 'lucide-react';
import { SplashAndLogin } from './components/SplashAndLogin';
import { DeskproLogo } from './components/DeskproLogo';
import { FoodImage } from './components/FoodImage';
import { OffersCarousel } from './components/OffersCarousel';
import { RestaurantCard } from './components/RestaurantCard';
import { AddressSheet } from './components/AddressSheet';
import { RestaurantMenuSheet } from './components/RestaurantMenuSheet';
import { CartCheckoutSheet } from './components/CartCheckoutSheet';
import { DiningOffersTab } from './components/DiningOffersTab';
import { ReorderTab } from './components/ReorderTab';
import { ProfileTab } from './components/ProfileTab';
import { VegIndicator } from './components/VegIndicator';
import {
  FOOD_CATEGORIES,
  INITIAL_ADDRESSES,
  INITIAL_PAST_ORDERS,
  OFFER_BANNERS,
  POPULAR_SEARCHES,
  RESTAURANTS,
} from './data/deskproData';
import type {
  Address,
  CartItem,
  FilterKey,
  MenuItem,
  OfferBanner,
  PastOrder,
  Restaurant,
  SortKey,
  TabId,
  TableBooking,
  UserProfile,
} from './types/deskpro';

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: 'rating4', label: 'Rating 4.0+' },
  { key: 'pureVeg', label: 'Pure Veg' },
  { key: 'fastDelivery', label: 'Fast Delivery' },
  { key: 'offers', label: 'Offers' },
];

export default function App() {
  const [authView, setAuthView] = useState<'splash' | 'login' | 'app'>('splash');
  const [user, setUser] = useState<UserProfile>({
    isGuest: true,
    name: 'Guest Foodie',
    phone: '',
    email: '',
    memberSince: 'Guest Session',
  });

  const [activeTab, setActiveTab] = useState<TabId>('delivery');
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [selectedAddress, setSelectedAddress] = useState<Address>(INITIAL_ADDRESSES[0]);
  const [isAddressSheetOpen, setIsAddressSheetOpen] = useState(false);

  // Search, Category & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<FilterKey[]>([]);
  const [sortBy, setSortBy] = useState<SortKey>('relevance');

  // Restaurant Detail, Cart, Orders, Favorites & Dining
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(['rest-nizam', 'rest-forno']);
  const [pastOrders, setPastOrders] = useState<PastOrder[]>(INITIAL_PAST_ORDERS);
  const [tableBookings, setTableBookings] = useState<TableBooking[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2400);
  };

  const toggleFilter = (key: FilterKey) => {
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Removed from favorites' : 'Saved to favorites');
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handleAddToCart = (restaurant: Restaurant, item: MenuItem) => {
    setCart((prev) => {
      // If switching restaurant, replace cart seamlessly and inform user
      if (prev.length > 0 && prev[0].restaurantId !== restaurant.id) {
        showToast(`Cart updated for ${restaurant.name}`);
        return [{ restaurantId: restaurant.id, restaurantName: restaurant.name, item, quantity: 1 }];
      }
      const existing = prev.find((entry) => entry.item.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.item.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...prev, { restaurantId: restaurant.id, restaurantName: restaurant.name, item, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.item.id === itemId ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleApplyOfferBanner = (offer: OfferBanner) => {
    setAppliedPromoCode(offer.code);
    showToast(`Promo code ${offer.code} applied to cart`);
    if (offer.filterCategory) {
      setSelectedCategory(offer.filterCategory);
    }
  };

  const handlePlaceOrder = (totalPaid: number, savedAmount: number) => {
    if (cart.length === 0) return;
    const rest = RESTAURANTS.find((r) => r.id === cart[0].restaurantId);
    const newOrder: PastOrder = {
      id: `DP-${Math.floor(10000 + Math.random() * 90000)}`,
      restaurantId: cart[0].restaurantId,
      restaurantName: cart[0].restaurantName,
      restaurantImage: rest?.image ?? cart[0].item.image,
      locality: rest?.locality ?? selectedAddress.area,
      dateLabel: 'Just now',
      status: 'Preparing',
      etaMinutes: rest?.deliveryTimeMax ?? 26,
      items: cart.map((c) => ({ item: c.item, quantity: c.quantity })),
      totalPaid,
      savedAmount,
    };
    setPastOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setAppliedPromoCode(null);
    setActiveTab('reorder');
    showToast(`Order #${newOrder.id} placed with ${newOrder.restaurantName}`);
  };

  const handleReorder = (order: PastOrder) => {
    setCart(
      order.items.map(({ item, quantity }) => ({
        restaurantId: order.restaurantId,
        restaurantName: order.restaurantName,
        item,
        quantity,
      }))
    );
    setIsCartOpen(true);
    showToast(`Loaded items from ${order.restaurantName}`);
  };

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = RESTAURANTS.filter((rest) => {
      if (selectedCategory && !rest.categories.includes(selectedCategory)) {
        return false;
      }
      if (activeFilters.includes('rating4') && rest.rating < 4.0) {
        return false;
      }
      if (activeFilters.includes('pureVeg') && !rest.isPureVeg) {
        return false;
      }
      if (activeFilters.includes('fastDelivery') && rest.deliveryTimeMax > 25) {
        return false;
      }
      if (activeFilters.includes('offers') && !rest.offerHeadline) {
        return false;
      }
      if (q) {
        const inName = rest.name.toLowerCase().includes(q);
        const inCuisine = rest.cuisines.some((c) => c.toLowerCase().includes(q));
        const inMenu = rest.menu.some(
          (m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
        );
        return inName || inCuisine || inMenu;
      }
      return true;
    });

    const sorted = [...matches];
    if (sortBy === 'deliveryTime') {
      sorted.sort((a, b) => a.deliveryTimeMin - b.deliveryTimeMin);
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'costLowToHigh') {
      sorted.sort((a, b) => a.priceForTwo - b.priceForTwo);
    }
    return sorted;
  }, [searchQuery, selectedCategory, activeFilters, sortBy]);

  const favoriteRestaurants = useMemo(
    () => RESTAURANTS.filter((r) => favoriteIds.includes(r.id)),
    [favoriteIds]
  );

  const totalCartItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalCartPrice = cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedCategory || activeFilters.length > 0);

  if (authView !== 'app') {
    return (
      <SplashAndLogin
        initialStage={authView === 'login' ? 'login' : 'splash'}
        onComplete={(profile) => {
          setUser(profile);
          setAuthView('app');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#1C1C1C] flex flex-col">
      {/* Compact Sticky Top Bar (52px height — respects 15% mobile sticky cap) */}
      <header className="sticky top-0 z-30 h-[56px] bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Live delivery address selector */}
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('delivery')}
              className="hidden md:inline-flex cursor-pointer shrink-0"
              aria-label="Deskpro Home"
            >
              <DeskproLogo variant="crimson" size="sm" />
            </button>

            <button
              type="button"
              onClick={() => setIsAddressSheetOpen(true)}
              aria-label="Change delivery address"
              className="min-h-[44px] flex items-center gap-2 text-left min-w-0 group cursor-pointer"
            >
              <MapPin className="w-5 h-5 text-[#E23744] shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-display text-sm font-extrabold text-[#1C1C1C] truncate max-w-[175px] sm:max-w-[240px]">
                    {selectedAddress.label}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#1C1C1C] shrink-0 group-hover:translate-y-0.5 transition-transform" />
                </div>
                <p className="text-[11px] text-[#595959] truncate max-w-[195px] sm:max-w-[280px] leading-tight">
                  {selectedAddress.area}
                </p>
              </div>
            </button>
          </div>

          {/* Desktop center nav links (keeps desktop 1440px viewport balanced & ergonomic) */}
          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[#595959]"
          >
            {(
              [
                { id: 'delivery', label: 'Delivery' },
                { id: 'dining', label: 'Dining & Offers' },
                { id: 'reorder', label: 'Reorder' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[40px] whitespace-nowrap shrink-0 transition-colors cursor-pointer relative ${
                  activeTab === item.id
                    ? 'text-[#E23744]'
                    : 'hover:text-[#1C1C1C]'
                }`}
              >
                {item.label}
                {activeTab === item.id && (
                  <span className="absolute left-0 right-0 -bottom-[17px] h-[2.5px] bg-[#E23744] rounded-full" />
                )}
              </button>
            ))}
          </nav>

          {/* Right: Cart (desktop shortcut) + Profile icon */}
          <div className="flex items-center gap-2 shrink-0">
            {totalCartItems > 0 && (
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="hidden sm:inline-flex min-h-[40px] px-3.5 rounded-xl bg-[#E23744] hover:bg-[#C82835] text-white text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {totalCartItems} · ₹{totalCartPrice}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label="Open profile"
              className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                activeTab === 'profile'
                  ? 'border-[#E23744] bg-[#E23744] text-white'
                  : 'border-neutral-200 bg-neutral-50 text-[#1C1C1C] hover:border-neutral-300'
              }`}
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-32 md:pb-24">
        {activeTab === 'delivery' && (
          <div className="space-y-7">
            {/* Prominent Search Bar */}
            <section aria-label="Search food and restaurants">
              <div className="relative flex items-center">
                <Search className="w-5 h-5 text-[#E23744] absolute left-4 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for biryani, pizza, or restaurants..."
                  aria-label="Search for biryani, pizza, or restaurants"
                  className="w-full h-13 pl-12 pr-12 rounded-2xl bg-neutral-50 border border-neutral-200 focus:bg-white focus:border-[#1C1C1C] focus:ring-2 focus:ring-[#1C1C1C]/10 text-sm sm:text-[15px] text-[#1C1C1C] placeholder:text-[#696969] transition-all focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 min-w-[40px] min-h-[40px] rounded-full hover:bg-neutral-200/70 flex items-center justify-center text-[#595959] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Quick search suggestions when typing or empty focus */}
              {searchQuery === '' && (
                <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs text-[#595959]">
                  <span className="shrink-0 font-medium text-[#595959]">Popular:</span>
                  {POPULAR_SEARCHES.map((term, i) => (
                    <span key={term} className="inline-flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSearchQuery(term)}
                        className="hover:text-[#E23744] font-medium transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {term}
                      </button>
                      {i < POPULAR_SEARCHES.length - 1 && (
                        <span aria-hidden="true" className="text-neutral-300">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Horizontal Scrollable Food Categories with Circular Food Icons */}
            <section aria-label="Food Categories">
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#1C1C1C]">
                  What’s on your mind?
                </h2>
                {selectedCategory && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="text-xs font-bold text-[#E23744] hover:underline cursor-pointer"
                  >
                    Show all
                  </button>
                )}
              </div>

              <div className="flex items-start gap-4 sm:gap-7 overflow-x-auto no-scrollbar py-1">
                {FOOD_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategory((prev) =>
                          prev === category.id ? null : category.id
                        )
                      }
                      aria-pressed={isActive}
                      className="flex flex-col items-center gap-2 shrink-0 group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E23744] rounded-2xl p-1"
                    >
                      <div
                        className={`w-[74px] h-[74px] sm:w-[88px] sm:h-[88px] rounded-full overflow-hidden p-0.5 transition-all duration-200 ${
                          isActive
                            ? 'ring-[3px] ring-[#E23744] ring-offset-2 scale-[1.03]'
                            : 'ring-1 ring-neutral-200 group-hover:ring-neutral-300'
                        }`}
                      >
                        <FoodImage
                          src={category.image}
                          alt={category.name}
                          fallbackTitle={category.name}
                          className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <span
                        className={`text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                          isActive ? 'text-[#E23744] font-bold' : 'text-[#1C1C1C]'
                        }`}
                      >
                        {category.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Promotional Banner Carousel: Deskpro Offers & Discounts */}
            <OffersCarousel
              offers={OFFER_BANNERS}
              appliedPromoCode={appliedPromoCode}
              onApplyOffer={handleApplyOfferBanner}
            />

            {/* Interactive Filter Chips + Sort Bar */}
            <section aria-label="Filter and sort restaurants">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                {/* Sort dropdown */}
                <div className="relative shrink-0">
                  <label htmlFor="sort-select" className="sr-only">
                    Sort restaurants
                  </label>
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#1C1C1C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    className="h-10 pl-8 pr-7 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-[#1C1C1C] focus:outline-none focus:border-[#1C1C1C] cursor-pointer appearance-none"
                  >
                    <option value="relevance">Sort: Relevance</option>
                    <option value="deliveryTime">Delivery Time</option>
                    <option value="rating">Rating: High to Low</option>
                    <option value="costLowToHigh">Cost: Low to High</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#595959] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Filter buttons */}
                {FILTER_OPTIONS.map((opt) => {
                  const isActive = activeFilters.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => toggleFilter(opt.key)}
                      aria-pressed={isActive}
                      className={`h-10 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'border-[#E23744] bg-[#E23744] text-white'
                          : 'border-neutral-200 bg-white text-[#1C1C1C] hover:border-neutral-300'
                      }`}
                    >
                      {opt.key === 'rating4' && (
                        <Star
                          className={`w-3.5 h-3.5 ${
                            isActive ? 'fill-white text-white' : 'text-[#24963F] fill-[#24963F]'
                          }`}
                        />
                      )}
                      {opt.key === 'pureVeg' && !isActive && <VegIndicator isVeg />}
                      {opt.key === 'fastDelivery' && (
                        <Zap className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#E23744]'}`} />
                      )}
                      {opt.key === 'offers' && (
                        <Percent className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#E23744]'}`} />
                      )}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory(null);
                      setActiveFilters([]);
                      setSortBy('relevance');
                    }}
                    className="h-10 px-3 text-xs font-bold text-[#E23744] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </section>

            {/* Vertical List (responsive grid on tablet/desktop) of Restaurant Cards */}
            <section aria-label="Restaurants delivering near you">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#1C1C1C]">
                  {selectedCategory
                    ? `${FOOD_CATEGORIES.find((c) => c.id === selectedCategory)?.name} near you`
                    : 'All Restaurants Delivering Now'}
                </h2>
                <span className="text-xs font-medium text-[#595959] tabular-nums">
                  {filteredRestaurants.length}{' '}
                  {filteredRestaurants.length === 1 ? 'kitchen' : 'kitchens'}
                </span>
              </div>

              {filteredRestaurants.length === 0 ? (
                <div className="py-14 px-6 rounded-2xl border border-neutral-200 text-center">
                  <p className="font-display text-lg font-bold text-[#1C1C1C]">
                    No matching restaurants found
                  </p>
                  <p className="mt-1 text-sm text-[#595959]">
                    Try clearing one of your filters or searching for another dish.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory(null);
                      setActiveFilters([]);
                    }}
                    className="mt-4 h-11 px-5 rounded-xl bg-[#E23744] text-white text-sm font-bold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {filteredRestaurants.map((restaurant) => (
                    <RestaurantCard
                      key={restaurant.id}
                      restaurant={restaurant}
                      isFavorite={favoriteIds.includes(restaurant.id)}
                      onToggleFavorite={toggleFavorite}
                      onSelect={setSelectedRestaurant}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'dining' && (
          <DiningOffersTab
            appliedPromoCode={appliedPromoCode}
            bookings={tableBookings}
            onApplyPromoCode={(code) => {
              setAppliedPromoCode(code);
              showToast(`Code ${code} saved for your next order`);
            }}
            onBookTable={(booking) => {
              setTableBookings((prev) => [booking, ...prev]);
              showToast(`Table confirmed at ${booking.restaurantName} for ${booking.slot}`);
            }}
            onOpenRestaurant={setSelectedRestaurant}
          />
        )}

        {activeTab === 'reorder' && (
          <ReorderTab
            pastOrders={pastOrders}
            favorites={favoriteRestaurants}
            onReorder={handleReorder}
            onOpenRestaurant={setSelectedRestaurant}
            onBrowseDelivery={() => setActiveTab('delivery')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileTab
            user={user}
            selectedAddress={selectedAddress}
            ordersCount={pastOrders.length}
            favoritesCount={favoriteIds.length}
            onOpenAddresses={() => setIsAddressSheetOpen(true)}
            onNavigateTab={setActiveTab}
            onSwitchToLogin={() => setAuthView('login')}
            onReplaySplash={() => setAuthView('splash')}
          />
        )}
      </main>

      {/* Floating Cart Bar (appears above Bottom Nav when items are in cart) */}
      <AnimatePresence>
        {totalCartItems > 0 && !selectedRestaurant && !isCartOpen && (
          <motion.div
            initial={{ y: 70, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 70, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-[76px] lg:bottom-6 left-4 right-4 z-30 pointer-events-none flex justify-center"
          >
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="pointer-events-auto w-full max-w-md h-13 px-5 rounded-2xl bg-[#E23744] hover:bg-[#C82835] text-white font-display font-bold text-sm flex items-center justify-between shadow-[0_10px_28px_rgba(226,55,68,0.35)] transition-colors cursor-pointer"
            >
              <span className="truncate pr-3 tabular-nums">
                {totalCartItems} {totalCartItems === 1 ? 'item' : 'items'} · ₹{totalCartPrice}
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                <span>View Cart</span>
                <ShoppingBag className="w-4 h-4" />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation Bar: Delivery, Dining/Offers, Reorder, Profile */}
      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200/85 pb-safe lg:hidden"
      >
        <div className="grid grid-cols-4 items-center h-16 max-w-lg mx-auto">
          {(
            [
              { id: 'delivery', label: 'Delivery', Icon: Bike },
              { id: 'dining', label: 'Dining/Offers', Icon: Percent },
              { id: 'reorder', label: 'Reorder', Icon: RotateCcw },
              { id: 'profile', label: 'Profile', Icon: User },
            ] as const
          ).map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer relative ${
                  isActive ? 'text-[#E23744]' : 'text-[#595959]'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-[#E23744]" />
                )}
                <Icon className="w-[22px] h-[22px]" strokeWidth={isActive ? 2.4 : 1.9} />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subtle Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            role="status"
            className="fixed top-[68px] left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1C1C1C] text-white text-xs font-semibold shadow-lg whitespace-nowrap"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Delivery Address Selector Sheet */}
      <AddressSheet
        isOpen={isAddressSheetOpen}
        addresses={addresses}
        selectedAddress={selectedAddress}
        onClose={() => setIsAddressSheetOpen(false)}
        onSelect={(addr) => {
          setSelectedAddress(addr);
          showToast(`Delivering to ${addr.label}`);
        }}
        onAddAddress={(addr) => setAddresses((prev) => [addr, ...prev])}
      />

      {/* Full Restaurant Detail Screen (Sticky Header, Categorized Menu, Floating View Cart) */}
      <RestaurantMenuSheet
        restaurant={selectedRestaurant}
        isFavorite={selectedRestaurant ? favoriteIds.includes(selectedRestaurant.id) : false}
        cart={cart}
        onClose={() => setSelectedRestaurant(null)}
        onToggleFavorite={toggleFavorite}
        onAddItem={handleAddToCart}
        onUpdateQty={handleUpdateCartQty}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Cart & Checkout Sheet */}
      <CartCheckoutSheet
        isOpen={isCartOpen}
        cart={cart}
        selectedAddress={selectedAddress}
        appliedPromoCode={appliedPromoCode}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onClearCart={() => {
          setCart([]);
          showToast('Cart cleared');
        }}
        onApplyPromo={(code) => {
          setAppliedPromoCode(code);
          if (code) showToast(`Promo ${code} applied`);
        }}
        onOpenAddressSheet={() => setIsAddressSheetOpen(true)}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
