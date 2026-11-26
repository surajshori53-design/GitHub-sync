import { useState } from 'react';
import { CalendarCheck, Check, Copy, Percent, Star, Utensils } from 'lucide-react';
import { FoodImage } from './FoodImage';
import { OFFER_BANNERS, RESTAURANTS } from '../data/deskproData';
import type { Restaurant, TableBooking } from '../types/deskpro';

interface DiningOffersTabProps {
  appliedPromoCode: string | null;
  bookings: TableBooking[];
  onApplyPromoCode: (code: string) => void;
  onBookTable: (booking: TableBooking) => void;
  onOpenRestaurant: (restaurant: Restaurant) => void;
}

const TIME_SLOTS = ['1:00 PM', '2:00 PM', '7:30 PM', '8:30 PM', '9:30 PM'];

export function DiningOffersTab({
  appliedPromoCode,
  bookings,
  onApplyPromoCode,
  onBookTable,
  onOpenRestaurant,
}: DiningOffersTabProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [bookingRestaurant, setBookingRestaurant] = useState<Restaurant | null>(null);
  const [guests, setGuests] = useState(2);
  const [selectedSlot, setSelectedSlot] = useState('8:30 PM');

  const diningRestaurants = RESTAURANTS.filter((r) => Boolean(r.dineOutDiscount));

  const handleCopyAndApply = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    onApplyPromoCode(code);
    window.setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleConfirmBooking = () => {
    if (!bookingRestaurant) return;
    onBookTable({
      id: `TB-${Date.now().toString().slice(-4)}`,
      restaurantId: bookingRestaurant.id,
      restaurantName: bookingRestaurant.name,
      guests,
      slot: selectedSlot,
      discount: bookingRestaurant.dineOutDiscount || 'Flat 15% OFF',
    });
    setBookingRestaurant(null);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1C1C]">
          Deskpro Offers & Dining
        </h1>
        <p className="mt-1 text-sm text-[#595959]">
          Apply instant delivery coupons or reserve a table with flat bill discounts.
        </p>
      </div>

      {/* Active Bookings if any */}
      {bookings.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-bold text-[#1C1C1C] mb-3">
            Your Table Reservations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-2xl border border-[#24963F]/30 bg-[#24963F]/[0.04] flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#24963F] text-white flex items-center justify-center shrink-0">
                    <CalendarCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-sm text-[#1C1C1C]">
                      {b.restaurantName}
                    </p>
                    <p className="text-xs text-[#595959] mt-0.5 tabular-nums">
                      Today · {b.slot} · {b.guests} Guests · Ref {b.id}
                    </p>
                    <p className="text-xs font-semibold text-[#24963F] mt-1">
                      {b.discount}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Coupon Vault */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-lg font-bold text-[#1C1C1C]">
            Active Delivery Coupons
          </h2>
          <span className="text-xs text-[#595959]">Tap to apply at checkout</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {OFFER_BANNERS.map((offer) => {
            const isApplied = appliedPromoCode === offer.code;
            const isCopied = copiedCode === offer.code;

            return (
              <div
                key={offer.id}
                className="p-5 rounded-2xl border border-neutral-200 bg-white flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E23744]">
                      <Percent className="w-3.5 h-3.5" />
                      <span>{offer.discountText}</span>
                    </span>
                    <span className="text-xs font-semibold text-[#595959] tabular-nums">
                      Min ₹{offer.minOrder}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#1C1C1C]">
                    {offer.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#595959] leading-relaxed">
                    {offer.subtitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-dashed border-neutral-200 flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-extrabold tracking-wider text-[#1C1C1C]">
                    {offer.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyAndApply(offer.code)}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isApplied
                        ? 'bg-[#24963F] text-white'
                        : 'bg-[#E23744] hover:bg-[#C82835] text-white'
                    }`}
                  >
                    {isCopied || isApplied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{isCopied ? 'Applied!' : 'Applied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Apply Code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dine-out Restaurants */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-lg font-bold text-[#1C1C1C]">
            Walk-In & Table Booking Deals
          </h2>
          <span className="text-xs text-[#595959] tabular-nums">
            {diningRestaurants.length} partner venues
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {diningRestaurants.map((rest) => (
            <div
              key={rest.id}
              className="rounded-2xl border border-neutral-200 bg-white overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-neutral-100">
                <FoodImage
                  src={rest.image}
                  alt={rest.name}
                  fallbackTitle={rest.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="font-display text-sm font-bold">{rest.dineOutDiscount}</p>
                  <p className="text-xs text-white/85">{rest.locality}</p>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#1C1C1C]">
                      {rest.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#24963F] text-white text-xs font-bold tabular-nums shrink-0">
                      {rest.rating.toFixed(1)}
                      <Star className="w-3 h-3 fill-white text-white" />
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#595959] tabular-nums">
                    {rest.cuisines.slice(0, 3).join(' · ')} · ₹{rest.priceForTwo} for two
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBookingRestaurant(rest)}
                    className="flex-1 min-h-[44px] rounded-xl bg-[#1C1C1C] hover:bg-neutral-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    <span>Book Table</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRestaurant(rest)}
                    className="min-h-[44px] px-4 rounded-xl border border-neutral-200 hover:border-neutral-300 text-xs font-bold text-[#1C1C1C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Order
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Lightweight Table Booking Dialog */}
      {bookingRestaurant && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            onClick={() => setBookingRestaurant(null)}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Book a table at ${bookingRestaurant.name}`}
            className="relative z-10 w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-5"
          >
            <div>
              <h3 className="font-display text-lg font-bold text-[#1C1C1C]">
                Reserve at {bookingRestaurant.name}
              </h3>
              <p className="text-xs font-semibold text-[#E23744] mt-0.5">
                {bookingRestaurant.dineOutDiscount}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#595959] mb-2">Number of Guests</p>
              <div className="grid grid-cols-5 gap-2">
                {[2, 3, 4, 5, 6].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setGuests(count)}
                    className={`h-11 rounded-xl border text-sm font-bold tabular-nums cursor-pointer transition-colors ${
                      guests === count
                        ? 'border-[#E23744] bg-[#E23744] text-white'
                        : 'border-neutral-200 text-[#1C1C1C] hover:border-neutral-300'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#595959] mb-2">Select Time Slot (Today)</p>
              <div className="flex flex-wrap gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                      selectedSlot === slot
                        ? 'border-[#1C1C1C] bg-[#1C1C1C] text-white'
                        : 'border-neutral-200 text-[#1C1C1C] hover:border-neutral-300'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setBookingRestaurant(null)}
                className="flex-1 h-12 rounded-xl border border-neutral-200 text-sm font-semibold text-[#1C1C1C] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBooking}
                className="flex-1 h-12 rounded-xl bg-[#E23744] hover:bg-[#C82835] text-white text-sm font-bold cursor-pointer"
              >
                Confirm Table
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
