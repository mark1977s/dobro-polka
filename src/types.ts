export type UserRole = 'store-director' | 'display' | 'beneficiary';
export type UserPortal = 'director' | 'beneficiary' | null;

export interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  portal: 'director' | 'beneficiary';
  storeId?: string; // For directors
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  expiryDays: number;
  storeId: string;
  addedAt: string;
  imageUrl?: string;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  workHours: string;
}

export interface Shortage {
  id: string;
  name: string;
  priority: 'high' | 'medium' | 'low';
  neededQuantity: number;
  collectedQuantity: number;
  unit: string;
  createdAt: string;
}

export interface ProductBundle {
  id: string;
  name: string;
  description: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  createdAt: string;
  status: 'available' | 'requested' | 'completed';
}

export interface ActivityLog {
  id: string;
  type: 'donation' | 'transfer' | 'bundle_created' | 'evening_pickup';
  storeName?: string;
  buyerName?: string;
  partnerName?: string;
  itemName: string;
  quantity: number;
  timestamp: string;
}

export interface LocalPartner {
  id: string;
  name: string;
  type: 'bakery' | 'cafe' | 'confectionery' | 'restaurant';
  address: string;
  lat: number;
  lon: number;
  logoUrl?: string;
  rating: number;
}

export interface EveningPickup {
  id: string;
  partnerId: string;
  aggregatorStoreId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  status: 'pending' | 'accepted' | 'completed';
  taxBonus: number; // Tax benefit amount
  reputationBonus: number; // Reputation points
  createdAt: string;
  completedAt?: string;
}

export interface ApplicationState {
  currentRole: UserRole;
  currentUser: User | null;
  products: Product[];
  stores: Store[];
  localPartners: LocalPartner[];
  shortages: Shortage[];
  bundles: ProductBundle[];
  eveningPickups: EveningPickup[];
  activityLog: ActivityLog[];
  stats: {
    savedKg: number;
    disposalSavings: number;
    bundlesDistributed: number;
  };
}
