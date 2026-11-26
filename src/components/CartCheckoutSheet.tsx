import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  MapPin,
  Minus,
  Percent,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { VegIndicator } from './VegIndicator';
import { OFFER_BANNERS } from '../data/deskproData';
import type { Address, CartItem, OfferBanner } from '../types/deskpro';

interface CartCheckoutSheetProps {
  isOpen: boolean;
  cart: CartItem[];
  selectedAddress: Address;
  appliedPromoCode: string | null;
  onClose: () => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onClearCart: () => void;
  onApplyPromo: (code: string | null) => void;
  onOpenAddressSheet: () => void;
  onPlaceOrder: (totalPaid: number, savedAmount: number) => void;
}

export function calculateOfferDiscount(itemTotal: number, offer?: OfferBanner) {
  if (!offer || itemTotal < offer.minOrder) {
    return { discount: 0, freeDelivery: false, eligible: false };
  }
  let discount = 0;
  if (offer.percentOff) {
    discount = Math.min(Math.round((itemTotal * offer.percentOff) / 100), offer.maxDiscount);
  } else if (offer.flatOff) {
    discount = Math.min(offer.flatOff, offer.maxDiscount);
  }
  return {
    discount,
    freeDelivery: Boolean(offer.freeDelivery),
    eligible: true,
  };
}

export function CartCheckoutSheet({
  isOpen,
  cart,
  selectedAddress,
  appliedPromoCode,
  onClose,
  onUpdateQty,
  onClearCart,
  onApplyPromo,
  onOpenAddressSheet,
  onPlaceOrder,
}: CartCheckoutSheetProps) {
  const [cookingNote, setCookingNote] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const itemTotal = cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  const activeOffer = OFFER_BANNERS.find((o) => o.code === appliedPromoCode);
  const { discount, freeDelivery } = calculateOfferDiscount(itemTotal, activeOffer);

  const baseDeliveryFee = itemTotal >= 499 ? 0 : 35;
  const deliveryFee = freeDelivery ? 0 : baseDeliveryFee;
  const platformFee = cart.length > 0 ? 6 : 0;
  const gstTaxes = Math.round(itemTotal * 0.05);
  const toPay = Math.max(0, itemTotal - discount + deliveryFee + platformFee + gstTaxes);
  const totalSaved = discount + (freeDelivery ? baseDeliveryFee : 0);

  const handleCheckout = () => {
    setOrderPlaced(true);
    window.setTimeout(() => {
      onPlaceOrder(toPay, totalSaved);
      setOrderPlaced(false);
      setCookingNote('');
      onClose();
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Your Deskpro Cart"
            className="relative z-10 w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1C1C1C]">
                  Your Cart
                </h2>
                {cart.length > 0 && (
                  <p className="text-xs text-[#595959]">
                    Ordering from <span className="font-semibold text-[#1C1C1C]">{cart[0].restaurantName}</span>
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1">
                {cart.length > 0 && !orderPlaced && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    aria-label="Clear cart"
                    className="min-w-[44px] min-h-[44px] rounded-full hover:bg-neutral-100 text-[#595959] hover:text-[#E23744] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close cart"
                  className="min-w-[44px] min-h-[44px] rounded-full hover:bg-neutral-100 text-[#1C1C1C] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {orderPlaced ? (
              <div className="p-10 flex flex-col items-center justify-center text-center">
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-16 h-16 rounded-full bg-[#24963F]/10 text-[#24963F] flex items-center justify-center"
                >
                  <CheckCircle2 className="w-10 h-10" />
                </motion.div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#1C1C1C]">
                  Order confirmed!
                </h3>
                <p className="mt-1.5 text-sm text-[#595959] max-w-xs">
                  The kitchen has accepted your order. Redirecting to live tracking in Reorder...
                </p>
              </div>
            ) : cart.length === 0 ? (
              <div className="p-10 flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#1C1C1C]">
                  Your cart is empty
                </h3>
                <p className="mt-1 text-sm text-[#595959]">
                  Add biryani, pizza, burgers, or desserts from any restaurant to get started.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 h-11 px-6 rounded-xl bg-[#E23744] text-white font-semibold text-sm cursor-pointer"
                >
                  Browse Restaurants
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                  {/* Delivery address row */}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAddressSheet();
                    }}
                    className="w-full p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200/80 hover:border-neutral-300 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-[#E23744] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#1C1C1C] truncate">
                          Delivering to {selectedAddress.label}
                        </p>
                        <p className="text-xs text-[#595959] truncate">
                          {selectedAddress.area}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#E23744] whitespace-nowrap shrink-0">
                      Change
                    </span>
                  </button>

                  {/* Cart items */}
                  <div className="divide-y divide-neutral-100 border border-neutral-200/80 rounded-2xl px-4">
                    {cart.map((entry) => (
                      <div
                        key={entry.item.id}
                        className="py-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <VegIndicator isVeg={entry.item.isVeg} />
                            <p className="text-sm font-semibold text-[#1C1C1C] truncate">
                              {entry.item.name}
                            </p>
                          </div>
                          <p className="text-xs font-semibold text-[#595959] mt-1 tabular-nums">
                            ₹{entry.item.price} each
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="h-8 rounded-lg border border-[#E23744]/30 bg-rose-50/50 text-[#E23744] flex items-center">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(entry.item.id, -1)}
                              aria-label={`Remove one ${entry.item.name}`}
                              className="w-7 h-full flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-bold tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(entry.item.id, 1)}
                              aria-label={`Add one ${entry.item.name}`}
                              className="w-7 h-full flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="w-14 text-right text-sm font-bold text-[#1C1C1C] tabular-nums">
                            ₹{entry.item.price * entry.quantity}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Cooking instruction */}
                  <div>
                    <label htmlFor="cooking-note" className="block text-xs font-semibold text-[#595959] mb-1.5">
                      Cooking & Delivery Instructions
                    </label>
                    <input
                      id="cooking-note"
                      type="text"
                      value={cookingNote}
                      onChange={(e) => setCookingNote(e.target.value)}
                      placeholder="e.g., Less spicy, leave at reception desk"
                      className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#1C1C1C]"
                    />
                  </div>

                  {/* Deskpro Offers & Coupons */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-bold text-[#1C1C1C] flex items-center gap-1.5">
                        <Percent className="w-3.5 h-3.5 text-[#E23744]" />
                        <span>Deskpro Offers & Coupons</span>
                      </h3>
                      {appliedPromoCode && (
                        <button
                          type="button"
                          onClick={() => onApplyPromo(null)}
                          className="text-xs font-semibold text-[#E23744] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {OFFER_BANNERS.map((offer) => {
                        const isApplied = appliedPromoCode === offer.code;
                        const meetsMin = itemTotal >= offer.minOrder;
                        return (
                          <button
                            key={offer.id}
                            type="button"
                            disabled={!meetsMin}
                            onClick={() => onApplyPromo(isApplied ? null : offer.code)}
                            className={`p-3 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                              isApplied
                                ? 'border-[#E23744] bg-rose-50/50'
                                : 'border-neutral-200 hover:border-neutral-300 bg-white'
                            }`}
                          >
                            <p className="text-xs font-extrabold text-[#1C1C1C] tracking-wide">
                              {offer.code}
                            </p>
                            <p className="text-[11px] font-medium text-[#E23744] mt-0.5">
                              {offer.discountText}
                            </p>
                            <p className="text-[11px] text-[#595959] mt-0.5 tabular-nums">
                              {meetsMin
                                ? isApplied
                                  ? 'Applied'
                                  : 'Tap to apply'
                                : `Add ₹${offer.minOrder - itemTotal} more`}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bill details */}
                  <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/70 space-y-2 text-sm tabular-nums">
                    <div className="flex items-center justify-between text-[#595959]">
                      <span>Item Total</span>
                      <span className="font-medium text-[#1C1C1C]">₹{itemTotal}</span>
                    </div>
                    <div className="flex items-center justify-between text-[#595959]">
                      <span>Delivery Fee</span>
                      <span className={deliveryFee === 0 ? 'font-semibold text-[#24963F]' : 'font-medium text-[#1C1C1C]'}>
                        {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#595959]">
                      <span>Platform Fee & GST (5%)</span>
                      <span className="font-medium text-[#1C1C1C]">₹{platformFee + gstTaxes}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex items-center justify-between text-[#24963F] font-semibold">
                        <span>Coupon Discount ({appliedPromoCode})</span>
                        <span>-₹{discount}</span>
                      </div>
                    )}
                    <div className="pt-2.5 mt-2 border-t border-neutral-200 flex items-center justify-between font-display font-bold text-base text-[#1C1C1C]">
                      <span>To Pay</span>
                      <span>₹{toPay}</span>
                    </div>
                  </div>
                </div>

                {/* Sticky Checkout CTA */}
                <div className="p-4 border-t border-neutral-100 bg-white shrink-0">
                  {totalSaved > 0 && (
                    <p className="text-xs font-semibold text-[#24963F] text-center mb-2 tabular-nums">
                      You are saving ₹{totalSaved} on this Deskpro order
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="w-full h-12 px-5 rounded-xl bg-[#E23744] hover:bg-[#C82835] active:scale-[0.99] text-white font-display font-bold text-sm flex items-center justify-between shadow-md transition-all cursor-pointer"
                  >
                    <span className="tabular-nums">₹{toPay} · UPI / Card</span>
                    <span>Place Order</span>
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
