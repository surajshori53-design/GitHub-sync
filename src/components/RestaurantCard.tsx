import { Clock, Heart, Star } from 'lucide-react';
import { FoodImage } from './FoodImage';
import type { Restaurant } from '../types/deskpro';

interface RestaurantCardProps {
  restaurant: Restaurant;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (restaurant: Restaurant) => void;
}

export function RestaurantCard({
  restaurant,
  isFavorite,
  onToggleFavorite,
  onSelect,
}: RestaurantCardProps) {
  return (
    <article className="group bg-white rounded-2xl border border-neutral-200/85 hover:border-neutral-300 shadow-[0_2px_10px_rgba(28,28,28,0.04)] hover:shadow-[0_8px_24px_rgba(28,28,28,0.08)] transition-all duration-200 overflow-hidden flex flex-col">
      {/* Food image container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
        <button
          type="button"
          onClick={() => onSelect(restaurant)}
          aria-label={`View menu for ${restaurant.name}`}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E23744]"
        >
          <FoodImage
            src={restaurant.image}
            alt={`${restaurant.name} signature dish`}
            fallbackTitle={restaurant.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        </button>

        {/* Favorite button (44x44 touch target) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(restaurant.id);
          }}
          aria-label={isFavorite ? `Remove ${restaurant.name} from favorites` : `Save ${restaurant.name} to favorites`}
          className="absolute top-2.5 right-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-sm text-white transition-colors cursor-pointer"
        >
          <Heart
            className={`w-5 h-5 transition-transform active:scale-90 ${
              isFavorite ? 'fill-[#E23744] text-[#E23744]' : 'text-white'
            }`}
          />
        </button>

        {/* Measured scrim bottom offer callout */}
        {restaurant.offerHeadline && (
          <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 text-white">
            <p className="font-display text-base sm:text-[17px] font-extrabold tracking-tight leading-tight drop-shadow-xs">
              {restaurant.offerHeadline}
            </p>
            {restaurant.offerSubtext && (
              <p className="text-xs font-medium text-white/90 mt-0.5 truncate">
                {restaurant.offerSubtext}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Card body */}
      <button
        type="button"
        onClick={() => onSelect(restaurant)}
        className="p-4 text-left flex-1 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#E23744]"
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-[17px] font-bold text-[#1C1C1C] leading-snug line-clamp-1">
              {restaurant.name}
            </h3>

            {/* Crisp Zomato-inspired rating badge */}
            <div
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#24963F] text-white text-xs font-bold tabular-nums shrink-0 mt-0.5"
              aria-label={`Rated ${restaurant.rating} out of 5`}
            >
              <span>{restaurant.rating.toFixed(1)}</span>
              <Star className="w-3 h-3 fill-white text-white" />
            </div>
          </div>

          {/* Clean unboxed metadata (no pill boxes) */}
          <p className="mt-1 text-[13px] text-[#595959] truncate">
            {restaurant.cuisines.join(' · ')}
          </p>
        </div>

        <div className="mt-3.5 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2 text-xs text-[#595959]">
          <div className="inline-flex items-center gap-1.5 font-medium text-[#1C1C1C] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#595959]" />
            <span>
              {restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} mins
            </span>
            <span aria-hidden="true" className="text-neutral-300">
              ·
            </span>
            <span className="text-[#595959]">{restaurant.distanceKm.toFixed(1)} km</span>
          </div>

          <div className="flex items-center gap-2 shrink-0 tabular-nums">
            {restaurant.isPureVeg && (
              <>
                <span className="font-semibold text-[#0F8A65]">Pure Veg</span>
                <span aria-hidden="true" className="text-neutral-300">
                  ·
                </span>
              </>
            )}
            <span className="font-semibold text-[#1C1C1C]">
              ₹{restaurant.priceForTwo} for two
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
