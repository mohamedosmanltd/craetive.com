export type Language = 'en' | 'ar';

export interface Property {
  id: string;
  title: string;
  titleAr: string;
  location: string;
  locationAr: string;
  price: string;
  image: string;
  type: 'resale' | 'primary';
  bedrooms: number;
  bathrooms: number;
  area: number;
}

export interface FilterOptions {
  city?: string;
  type?: 'resale' | 'primary' | 'all';
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  unitType?: string;
}
