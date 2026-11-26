import {
  ChevronRight,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  Receipt,
  Sparkles,
  User,
} from 'lucide-react';
import type { Address, TabId, UserProfile } from '../types/deskpro';

interface ProfileTabProps {
  user: UserProfile;
  selectedAddress: Address;
  ordersCount: number;
  favoritesCount: number;
  onOpenAddresses: () => void;
  onNavigateTab: (tab: TabId) => void;
  onSwitchToLogin: () => void;
  onReplaySplash: () => void;
}

export function ProfileTab({
  user,
  selectedAddress,
  ordersCount,
  favoritesCount,
  onOpenAddresses,
  onNavigateTab,
  onSwitchToLogin,
  onReplaySplash,
}: ProfileTabProps) {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile header card */}
      <div className="p-6 rounded-2xl border border-neutral-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#E23744]/10 text-[#E23744] flex items-center justify-center shrink-0">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#1C1C1C]">
              {user.name}
            </h1>
            <p className="text-sm text-[#595959] mt-0.5 tabular-nums">
              {user.isGuest
                ? 'Browsing in Guest Mode'
                : `${user.phone} · ${user.email}`}
            </p>
            <p className="text-xs text-[#595959] mt-1">{user.memberSince}</p>
          </div>
        </div>

        {user.isGuest ? (
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="min-h-[44px] px-5 rounded-xl bg-[#E23744] hover:bg-[#C82835] text-white font-display font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>Log in / Sign up</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="min-h-[44px] px-4 rounded-xl border border-neutral-200 hover:border-neutral-300 text-xs font-bold text-[#1C1C1C] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4 text-[#E23744]" />
            <span>Log out</span>
          </button>
        )}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('reorder')}
          className="p-4 rounded-2xl border border-neutral-200 hover:border-neutral-300 bg-white text-left transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#595959]">Total Orders</p>
          <p className="font-display text-2xl font-extrabold text-[#1C1C1C] mt-1 tabular-nums">
            {ordersCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('reorder')}
          className="p-4 rounded-2xl border border-neutral-200 hover:border-neutral-300 bg-white text-left transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#595959]">Saved Favorites</p>
          <p className="font-display text-2xl font-extrabold text-[#1C1C1C] mt-1 tabular-nums">
            {favoritesCount}
          </p>
        </button>
      </div>

      {/* Account rows */}
      <div className="rounded-2xl border border-neutral-200 bg-white divide-y divide-neutral-100 overflow-hidden">
        <button
          type="button"
          onClick={onOpenAddresses}
          className="w-full min-h-[64px] px-5 py-3.5 hover:bg-neutral-50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-neutral-100 text-[#1C1C1C] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1C1C1C]">Delivery Addresses</p>
              <p className="text-xs text-[#595959] truncate">
                Active: {selectedAddress.label} ({selectedAddress.area})
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('reorder')}
          className="w-full min-h-[64px] px-5 py-3.5 hover:bg-neutral-50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-neutral-100 text-[#1C1C1C] flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1C1C1C]">Order History & Reorder</p>
              <p className="text-xs text-[#595959] truncate">
                View past bills and one-tap reorder
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('dining')}
          className="w-full min-h-[64px] px-5 py-3.5 hover:bg-neutral-50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-neutral-100 text-[#1C1C1C] flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1C1C1C]">Deskpro Offers & Dining</p>
              <p className="text-xs text-[#595959] truncate">
                Browse active coupons and table booking discounts
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onReplaySplash}
          className="w-full min-h-[64px] px-5 py-3.5 hover:bg-neutral-50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#E23744] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1C1C1C]">Replay Splash & Login Screen</p>
              <p className="text-xs text-[#595959] truncate">
                Preview the Deskpro onboarding animation & OTP login
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
        </button>
      </div>
    </div>
  );
}
