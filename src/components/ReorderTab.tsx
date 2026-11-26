import { Bike, CheckCircle2, Clock, Heart, RotateCcw } from 'lucide-react';
import { FoodImage } from './FoodImage';
import { VegIndicator } from './VegIndicator';
import type { PastOrder, Restaurant } from '../types/deskpro';

interface ReorderTabProps {
  pastOrders: PastOrder[];
  favorites: Restaurant[];
  onReorder: (order: PastOrder) => void;
  onOpenRestaurant: (restaurant: Restaurant) => void;
  onBrowseDelivery: () => void;
}

export function ReorderTab({
  pastOrders,
  favorites,
  onReorder,
  onOpenRestaurant,
  onBrowseDelivery,
}: ReorderTabProps) {
  const activeOrders = pastOrders.filter((o) => o.status !== 'Delivered');
  const completedOrders = pastOrders.filter((o) => o.status === 'Delivered');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1C1C]">
          Reorder & Live Orders
        </h1>
        <p className="mt-1 text-sm text-[#595959]">
          One-tap reorder your go-to meals or track active deliveries.
        </p>
      </div>

      {/* Live Active Order Card */}
      {activeOrders.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#1C1C1C]">
            Active Order
          </h2>
          {activeOrders.map((order) => (
            <div
              key={order.id}
              className="p-5 rounded-2xl border border-[#E23744]/30 bg-rose-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#E23744] text-white flex items-center justify-center shrink-0">
                  <Bike className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#E23744] tabular-nums">
                    {order.status} · Arriving in {order.etaMinutes ?? 24} mins
                  </p>
                  <h3 className="font-display text-base font-bold text-[#1C1C1C] mt-0.5">
                    {order.restaurantName}
                  </h3>
                  <p className="text-xs text-[#595959] mt-0.5">
                    {order.items.map((i) => `${i.quantity}x ${i.item.name}`).join(', ')}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between sm:flex-col sm:items-end gap-1 border-t sm:border-t-0 border-rose-200/60 pt-3 sm:pt-0">
                <span className="font-display text-base font-bold text-[#1C1C1C] tabular-nums">
                  ₹{order.totalPaid}
                </span>
                <span className="text-xs text-[#595959] tabular-nums">Order #{order.id}</span>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Past Orders */}
      <section>
        <h2 className="font-display text-lg font-bold text-[#1C1C1C] mb-3.5">
          Recent Orders
        </h2>

        {completedOrders.length === 0 ? (
          <div className="p-8 rounded-2xl border border-neutral-200 text-center">
            <p className="font-display font-bold text-[#1C1C1C]">No past orders yet</p>
            <p className="text-sm text-[#595959] mt-1">
              Your delivered Deskpro orders will appear here for one-tap reordering.
            </p>
            <button
              type="button"
              onClick={onBrowseDelivery}
              className="mt-4 h-11 px-5 rounded-xl bg-[#E23744] text-white text-sm font-bold cursor-pointer"
            >
              Explore Restaurants
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {completedOrders.map((order) => (
              <div
                key={order.id}
                className="p-4 sm:p-5 rounded-2xl border border-neutral-200 bg-white flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                    <FoodImage
                      src={order.restaurantImage}
                      alt={order.restaurantName}
                      fallbackTitle={order.restaurantName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[#1C1C1C] truncate">
                        {order.restaurantName}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#24963F] shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Delivered</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#595959] mt-0.5">
                      {order.locality} · {order.dateLabel}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 py-3 border-y border-neutral-100">
                  {order.items.map(({ item, quantity }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs text-[#1C1C1C]"
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <VegIndicator isVeg={item.isVeg} />
                        <span className="truncate font-medium">
                          {quantity} × {item.name}
                        </span>
                      </span>
                      <span className="font-semibold tabular-nums shrink-0">
                        ₹{item.price * quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="tabular-nums">
                    <p className="text-sm font-bold text-[#1C1C1C]">Paid ₹{order.totalPaid}</p>
                    {order.savedAmount > 0 && (
                      <p className="text-xs font-medium text-[#24963F]">
                        Saved ₹{order.savedAmount}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onReorder(order)}
                    className="min-h-[44px] px-5 rounded-xl bg-[#E23744] hover:bg-[#C82835] text-white font-display font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reorder</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Favorite Restaurants */}
      <section>
        <h2 className="font-display text-lg font-bold text-[#1C1C1C] mb-3.5 flex items-center gap-2">
          <Heart className="w-4 h-4 text-[#E23744] fill-[#E23744]" />
          <span>Saved Favorites</span>
        </h2>

        {favorites.length === 0 ? (
          <p className="text-sm text-[#595959]">
            Tap the heart icon on any restaurant card to save your favorite spots here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((rest) => (
              <button
                key={rest.id}
                type="button"
                onClick={() => onOpenRestaurant(rest)}
                className="p-3.5 rounded-2xl border border-neutral-200 hover:border-neutral-300 bg-white flex items-center gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                  <FoodImage
                    src={rest.image}
                    alt={rest.name}
                    fallbackTitle={rest.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-[#1C1C1C] truncate">
                    {rest.name}
                  </p>
                  <p className="text-xs text-[#595959] truncate mt-0.5">
                    {rest.cuisines.slice(0, 2).join(' · ')}
                  </p>
                  <p className="text-xs font-medium text-[#1C1C1C] mt-1 inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3 text-[#595959]" />
                    <span>
                      {rest.deliveryTimeMin}-{rest.deliveryTimeMax} mins · ₹{rest.priceForTwo} for two
                    </span>
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
