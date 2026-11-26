export type TabId = 'delivery' | 'dining' | 'reorder' | 'profile';

export type FilterKey = 'rating4' | 'pureVeg' | 'fastDelivery' | 'offers';

export type SortKey = 'relevance' | 'deliveryTime' | 'rating' | 'costLowToHigh';

export interface Address {
  id: string;
  label: string;
  area: string;
  fullAddress: string;
  tag: 'Home' | 'Work' | 'Other';
}

export interface FoodCategory {
  id: string;
  name: string;
  image: string;
  query: string;
}

export interface OfferBanner {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  discountText: string;
  minOrder: number;
  maxDiscount: number;
  percentOff?: number;
  flatOff?: number;
  freeDelivery?: boolean;
  image: string;
  accentBg: string;
  filterCategory?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Recommended' | 'Mains & Signature' | 'Starters & Sides' | 'Desserts & Drinks';
  description: string;
  price: number;
  isVeg: boolean;
  isBestseller?: boolean;
  rating?: number;
  image: string;
}

export interface Restaurant {
  id: string;
  name: string;
  image: string;
  rating: number;
  ratingCount: string;
  cuisines: string[];
  categories: string[];
  deliveryTimeMin: number;
  deliveryTimeMax: number;
  distanceKm: number;
  priceForTwo: number;
  isPureVeg: boolean;
  offerHeadline?: string;
  offerSubtext?: string;
  promoCode?: string;
  locality: string;
  dineOutDiscount?: string;
  menu: MenuItem[];
}

export interface CartItem {
  restaurantId: string;
  restaurantName: string;
  item: MenuItem;
  quantity: number;
}

export interface PastOrder {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  locality: string;
  dateLabel: string;
  status: 'Preparing' | 'On the way' | 'Delivered';
  etaMinutes?: number;
  items: {
    item: MenuItem;
    quantity: number;
  }[];
  totalPaid: number;
  savedAmount: number;
}

export interface UserProfile {
  isGuest: boolean;
  name: string;
  phone: string;
  email: string;
  memberSince: string;
}

export interface TableBooking {
  id: string;
  restaurantId: string;
  restaurantName: string;
  guests: number;
  slot: string;
  discount: string;
}
