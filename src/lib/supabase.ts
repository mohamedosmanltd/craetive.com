import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const getAdminSupabaseClient = () => {
  const adminSession = localStorage.getItem('admin_session');
  const adminUser = localStorage.getItem('admin_user');

  if (adminSession && adminUser) {
    try {
      const session = JSON.parse(adminSession);
      const user = JSON.parse(adminUser);

      if (new Date(session.expires_at) > new Date()) {
        const client = createClient(supabaseUrl, supabaseAnonKey, {
          global: {
            headers: {
              'X-Admin-Token': session.token,
              'X-Admin-User-Id': user.id,
            }
          }
        });

        return client;
      }
    } catch (error) {
      console.error('Admin session error:', error);
    }
  }

  return supabase;
};

export const adminQuery = async (callback: (client: any) => Promise<any>) => {
  const adminSession = localStorage.getItem('admin_session');
  const adminUser = localStorage.getItem('admin_user');

  if (!adminSession || !adminUser) {
    throw new Error('Not authenticated as admin');
  }

  const session = JSON.parse(adminSession);
  const user = JSON.parse(adminUser);

  if (new Date(session.expires_at) <= new Date()) {
    throw new Error('Admin session expired');
  }

  const client = createClient(supabaseUrl, supabaseAnonKey);

  await client.rpc('set_admin_context', { admin_id: user.id }).catch(() => {});

  return callback(client);
};

export const adminDataOperation = async (
  operation: 'insert' | 'update' | 'delete',
  table: string,
  data?: any,
  id?: string
) => {
  console.log('🟢 adminDataOperation called');
  console.log('🟢 Operation:', operation);
  console.log('🟢 Table:', table);
  console.log('🟢 ID:', id);

  if (table === 'developers' && data) {
    console.log('🟢 Developer data being sent:');
    console.log('  - Partners:', data.partners);
    console.log('  - Design Companies:', data.design_companies);
    console.log('  - Facility Management:', data.facility_management);
    console.log('  - Certifications:', data.certifications);
  }

  const adminSession = localStorage.getItem('admin_session');
  const adminUser = localStorage.getItem('admin_user');

  if (!adminSession || !adminUser) {
    throw new Error('Not authenticated as admin');
  }

  const session = JSON.parse(adminSession);
  const user = JSON.parse(adminUser);

  if (new Date(session.expires_at) <= new Date()) {
    throw new Error('Admin session expired');
  }

  const payload = { table, operation, data, id };
  console.log('🟢 Full payload:', JSON.stringify(payload, null, 2));

  const response = await fetch(`${supabaseUrl}/functions/v1/admin-data-operations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${supabaseAnonKey}`,
      'X-Admin-Token': session.token,
      'X-Admin-User-Id': user.id,
    },
    body: JSON.stringify(payload),
  });

  console.log('🟢 Response status:', response.status);
  const result = await response.json();
  console.log('🟢 Response result:', result);

  if (!response.ok || !result.success) {
    console.error('❌ Operation failed:', result.error);
    throw new Error(result.error || 'Operation failed');
  }

  console.log('✅ Operation successful');
  return result.data;
};

export interface Developer {
  id: string;
  name_en: string;
  name_ar: string;
  logo_url?: string;
  description_en?: string;
  description_ar?: string;
  website?: string;
  phone?: string;
  email?: string;
  years_experience?: number;
  total_projects?: number;
  delivered_projects?: number;
  ongoing_projects?: number;
  total_units_delivered?: number;
  portfolio_en?: string;
  portfolio_ar?: string;
  headquarters?: string;
  founded_year?: number;
  category?: 'residential' | 'commercial' | 'both';
  facebook_url?: string;
  instagram_url?: string;
  linkedin_url?: string;
  twitter_url?: string;
  youtube_url?: string;
  ceo_name?: string;
  established_date?: string;
  employees_count?: number;
  awards?: string[];
  featured?: boolean;
  created_at: string;
}

export interface Project {
  id: string;
  developer_id: string;
  name_en: string;
  name_ar: string;
  type: 'resale' | 'primary';
  location_en: string;
  location_ar: string;
  city: string;
  description_en?: string;
  description_ar?: string;
  main_image?: string;
  master_plan_image?: string;
  delivery_date?: string;
  total_units: number;
  available_units: number;
  min_price?: number;
  max_price?: number;
  amenities_en?: string[];
  amenities_ar?: string[];
  status: 'active' | 'sold_out' | 'coming_soon';
  featured: boolean;
  category?: 'residential' | 'commercial' | 'mixed';
  video_url?: string;
  brochure_url?: string;
  location_map_url?: string;
  compound_area?: number;
  green_space_percentage?: number;
  unit_types?: string[];
  created_at: string;
  developer?: Developer;
}

export interface ProjectMedia {
  id: string;
  project_id: string;
  type: 'image' | 'video';
  url: string;
  title_en?: string;
  title_ar?: string;
  order_index: number;
  created_at: string;
}

export interface Unit {
  id: string;
  project_id: string;
  unit_type: 'apartment' | 'villa' | 'duplex' | 'penthouse' | 'studio' | 'townhouse';
  bedrooms: number;
  bathrooms: number;
  area: number;
  price: number;
  floor?: number;
  finishing?: 'finished' | 'semi_finished' | 'unfinished';
  garden_area?: number;
  roof_area?: number;
  view_en?: string;
  view_ar?: string;
  status: 'available' | 'reserved' | 'sold';
  created_at: string;
}

export interface PaymentPlan {
  id: string;
  project_id: string;
  name_en: string;
  name_ar: string;
  down_payment_percentage: number;
  installment_years: number;
  delivery_percentage: number;
  description_en?: string;
  description_ar?: string;
  created_at: string;
}

export interface DeveloperMedia {
  id: string;
  developer_id: string;
  type: 'image' | 'video' | 'logo';
  url: string;
  title_en?: string;
  title_ar?: string;
  order_index: number;
  created_at: string;
}

export interface Area {
  id: string;
  name_en: string;
  name_ar: string;
  city: string;
  is_active: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface ResaleListing {
  id: string;
  user_id: string;
  listing_type: 'sale_residential' | 'sale_commercial' | 'rent_residential' | 'rent_commercial';
  sale_type: 'sale' | 'rent';
  property_category: 'residential' | 'commercial';
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  city: string;
  area_id?: string;
  area_en: string;
  area_ar: string;
  area_object?: Area;
  compound_id?: string;
  compound_name_en?: string;
  compound_name_ar?: string;
  address_details_en?: string;
  address_details_ar?: string;
  property_type: 'apartment' | 'villa' | 'townhouse' | 'penthouse' | 'duplex' | 'studio' | 'office' | 'shop' | 'warehouse' | 'building' | 'land';
  bedrooms?: number;
  bathrooms?: number;
  area_sqm: number;
  floor?: number;
  total_floors?: number;
  finishing?: 'finished' | 'semi_finished' | 'unfinished' | 'luxury' | 'core_and_shell';
  furnished: boolean;
  price: number;
  price_per_meter?: number;
  negotiable: boolean;
  payment_terms_en?: string;
  payment_terms_ar?: string;
  features_en?: string[];
  features_ar?: string[];
  view_en?: string;
  view_ar?: string;
  main_image: string;
  images?: string[];
  video_url?: string;
  virtual_tour_url?: string;
  owner_name: string;
  owner_phone: string;
  owner_email?: string;
  owner_whatsapp?: string;
  status: 'pending' | 'approved' | 'rejected' | 'sold' | 'rented';
  featured: boolean;
  views_count: number;
  created_at: string;
  updated_at: string;
  approved_at?: string;
  approved_by_admin?: string;
  rejected_reason?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  phone?: string;
  full_name?: string;
  created_at: string;
}
