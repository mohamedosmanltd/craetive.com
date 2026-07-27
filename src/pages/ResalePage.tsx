import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ResaleListing, supabase } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import {
  Building2,
  MapPin,
  Bed,
  Bath,
  Maximize,
  DollarSign,
  Filter,
  Search,
  Home,
  Briefcase,
  Key,
  ChevronDown,
  Loader,
} from 'lucide-react';

type ListingType = 'all' | 'sale_residential' | 'sale_commercial' | 'rent_residential' | 'rent_commercial';

export const ResalePage = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState<ResaleListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<ListingType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    city: '',
    propertyType: '',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    const type = searchParams.get('type') as ListingType;
    if (type) setSelectedType(type);
    loadListings(type || 'all');
  }, [searchParams]);

  const loadListings = async (type: ListingType) => {
    setLoading(true);
    try {
      let query = supabase
        .from('resale_listings')
        .select('*')
        .eq('status', 'approved')
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (type !== 'all') {
        query = query.eq('listing_type', type);
      }

      const { data, error } = await query;
      if (error) throw error;
      if (data) setListings(data);
    } catch (error) {
      console.error('Error loading listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredListings = listings.filter((listing) => {
    if (filters.city && listing.city !== filters.city) return false;
    if (filters.propertyType && listing.property_type !== filters.propertyType) return false;
    if (filters.minPrice && listing.price < Number(filters.minPrice)) return false;
    if (filters.maxPrice && listing.price > Number(filters.maxPrice)) return false;
    if (filters.bedrooms && listing.bedrooms !== Number(filters.bedrooms)) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const titleMatch = (language === 'en' ? listing.title_en : listing.title_ar).toLowerCase().includes(query);
      const areaMatch = (language === 'en' ? listing.area_en : listing.area_ar).toLowerCase().includes(query);
      if (!titleMatch && !areaMatch) return false;
    }
    return true;
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const changeType = (type: ListingType) => {
    setSelectedType(type);
    setSearchParams(type !== 'all' ? { type } : {});
  };

  const getTypeLabel = (type: ListingType) => {
    const labels = {
      all: language === 'en' ? 'All Listings' : 'كل العقارات',
      sale_residential: language === 'en' ? 'Residential For Sale' : 'سكني للبيع',
      sale_commercial: language === 'en' ? 'Commercial For Sale' : 'تجاري للبيع',
      rent_residential: language === 'en' ? 'Residential For Rent' : 'سكني للإيجار',
      rent_commercial: language === 'en' ? 'Commercial For Rent' : 'تجاري للإيجار',
    };
    return labels[type];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="animate-spin text-[#1B75BB]" size={48} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16 md:pt-20">
      <div className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white py-8 md:py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-4">
            {language === 'en' ? 'Resale Market' : 'سوق الريسيل'}
          </h1>
          <p className="text-base md:text-xl text-white/90 mb-6 md:mb-8">
            {language === 'en'
              ? 'Browse units available for sale from property owners'
              : 'تصفح الوحدات المعروضة للبيع من أصحاب العقارات'}
          </p>

          <div className="flex flex-wrap gap-2 md:gap-3">
            <button
              onClick={() => changeType('all')}
              className={`px-3 md:px-6 py-2 md:py-3 rounded-lg md:rounded-xl text-sm md:text-base font-bold transition-all flex items-center gap-1 md:gap-2 ${
                selectedType === 'all'
                  ? 'bg-white text-[#1B75BB] shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <Building2 size={16} className="md:w-5 md:h-5" />
              <span className="hidden sm:inline">{getTypeLabel('all')}</span>
              <span className="sm:hidden">{language === 'en' ? 'All' : 'الكل'}</span>
            </button>

            <button
              onClick={() => changeType('sale_residential')}
              className={`px-3 md:px-6 py-2 md:py-3 rounded-lg md:rounded-xl text-sm md:text-base font-bold transition-all flex items-center gap-1 md:gap-2 ${
                selectedType === 'sale_residential'
                  ? 'bg-white text-[#1B75BB] shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <Home size={16} className="md:w-5 md:h-5" />
              <span className="hidden sm:inline">{getTypeLabel('sale_residential')}</span>
              <span className="sm:hidden">{language === 'en' ? 'Res Sale' : 'سكني'}</span>
            </button>

            <button
              onClick={() => changeType('sale_commercial')}
              className={`px-3 md:px-6 py-2 md:py-3 rounded-lg md:rounded-xl text-sm md:text-base font-bold transition-all flex items-center gap-1 md:gap-2 ${
                selectedType === 'sale_commercial'
                  ? 'bg-white text-[#1B75BB] shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <Briefcase size={16} className="md:w-5 md:h-5" />
              <span className="hidden sm:inline">{getTypeLabel('sale_commercial')}</span>
              <span className="sm:hidden">{language === 'en' ? 'Com Sale' : 'تجاري'}</span>
            </button>

            <button
              onClick={() => changeType('rent_residential')}
              className={`px-3 md:px-6 py-2 md:py-3 rounded-lg md:rounded-xl text-sm md:text-base font-bold transition-all flex items-center gap-1 md:gap-2 ${
                selectedType === 'rent_residential'
                  ? 'bg-white text-[#1B75BB] shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <Key size={16} className="md:w-5 md:h-5" />
              <span className="hidden sm:inline">{getTypeLabel('rent_residential')}</span>
              <span className="sm:hidden">{language === 'en' ? 'Res Rent' : 'إيجار س'}</span>
            </button>

            <button
              onClick={() => changeType('rent_commercial')}
              className={`px-3 md:px-6 py-2 md:py-3 rounded-lg md:rounded-xl text-sm md:text-base font-bold transition-all flex items-center gap-1 md:gap-2 ${
                selectedType === 'rent_commercial'
                  ? 'bg-white text-[#1B75BB] shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <Briefcase size={16} className="md:w-5 md:h-5" />
              <span className="hidden sm:inline">{getTypeLabel('rent_commercial')}</span>
              <span className="sm:hidden">{language === 'en' ? 'Com Rent' : 'إيجار ت'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 md:py-8">
        <div className="bg-white rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row gap-3 md:gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'en' ? 'Search by title or location...' : 'ابحث بالعنوان أو الموقع...'}
                className="w-full pl-10 md:pl-12 pr-3 md:pr-4 py-2.5 md:py-3 text-sm md:text-base border border-gray-300 rounded-lg md:rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 md:px-6 py-2.5 md:py-3 bg-[#1B75BB] text-white text-sm md:text-base rounded-lg md:rounded-xl hover:bg-[#155a94] transition-colors flex items-center gap-2 justify-center"
            >
              <Filter size={18} />
              {language === 'en' ? 'Filters' : 'الفلاتر'}
              <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-6 pt-6 border-t">
              <select
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              >
                <option value="">{language === 'en' ? 'All Cities' : 'كل المدن'}</option>
                <option value="New Cairo">New Cairo</option>
                <option value="6th October">6th October</option>
                <option value="Sheikh Zayed">Sheikh Zayed</option>
                <option value="North Coast">North Coast</option>
                <option value="Ain Sokhna">Ain Sokhna</option>
              </select>

              <select
                value={filters.propertyType}
                onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              >
                <option value="">{language === 'en' ? 'Property Type' : 'نوع العقار'}</option>
                <option value="apartment">{language === 'en' ? 'Apartment' : 'شقة'}</option>
                <option value="villa">{language === 'en' ? 'Villa' : 'فيلا'}</option>
                <option value="townhouse">{language === 'en' ? 'Townhouse' : 'تاون هاوس'}</option>
                <option value="penthouse">{language === 'en' ? 'Penthouse' : 'بنتهاوس'}</option>
                <option value="office">{language === 'en' ? 'Office' : 'مكتب'}</option>
                <option value="shop">{language === 'en' ? 'Shop' : 'محل'}</option>
              </select>

              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                placeholder={language === 'en' ? 'Min Price' : 'أقل سعر'}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              />

              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                placeholder={language === 'en' ? 'Max Price' : 'أعلى سعر'}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              />

              <input
                type="number"
                value={filters.bedrooms}
                onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })}
                placeholder={language === 'en' ? 'Bedrooms' : 'الغرف'}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              />
            </div>
          )}
        </div>

        <div className="mb-6 flex justify-between items-center">
          <p className="text-xl text-gray-700">
            {language === 'en' ? `${filteredListings.length} properties found` : `${filteredListings.length} عقار متاح`}
          </p>
        </div>

        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredListings.map((listing) => (
              <div
                key={listing.id}
                onClick={() => navigate(`/listing/${listing.id}`)}
                className="bg-white rounded-xl md:rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
              >
                <div className="relative h-48 md:h-64">
                  <img src={listing.main_image} alt={language === 'en' ? listing.title_en : listing.title_ar} className="w-full h-full object-cover" />
                  {listing.featured && (
                    <span className="absolute top-2 md:top-4 left-2 md:left-4 bg-yellow-500 text-white px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-bold">
                      {language === 'en' ? 'Featured' : 'مميز'}
                    </span>
                  )}
                  {listing.negotiable && (
                    <span className="absolute top-2 md:top-4 right-2 md:right-4 bg-green-600 text-white px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-bold">
                      {language === 'en' ? 'Negotiable' : 'قابل للتفاوض'}
                    </span>
                  )}
                </div>

                <div className="p-4 md:p-6">
                  <h3 className="text-lg md:text-2xl font-bold text-gray-800 mb-2">
                    {language === 'en' ? listing.title_en : listing.title_ar}
                  </h3>

                  <div className="flex items-center gap-2 text-gray-600 mb-3 md:mb-4">
                    <MapPin size={16} className="md:w-[18px] md:h-[18px]" />
                    <span className="text-sm md:text-base">{language === 'en' ? listing.area_en : listing.area_ar}, {listing.city}</span>
                  </div>

                  <div className="flex gap-3 md:gap-4 mb-3 md:mb-4">
                    {listing.bedrooms && (
                      <div className="flex items-center gap-1 md:gap-2 text-gray-600">
                        <Bed size={16} className="md:w-[18px] md:h-[18px]" />
                        <span className="text-sm md:text-base">{listing.bedrooms}</span>
                      </div>
                    )}
                    {listing.bathrooms && (
                      <div className="flex items-center gap-1 md:gap-2 text-gray-600">
                        <Bath size={16} className="md:w-[18px] md:h-[18px]" />
                        <span className="text-sm md:text-base">{listing.bathrooms}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1 md:gap-2 text-gray-600">
                      <Maximize size={16} className="md:w-[18px] md:h-[18px]" />
                      <span className="text-sm md:text-base">{listing.area_sqm} m²</span>
                    </div>
                  </div>

                  <div className="border-t pt-3 md:pt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xl md:text-3xl font-bold text-[#1B75BB] flex items-center gap-1">
                        <DollarSign size={20} className="md:w-6 md:h-6" />
                        <span className="text-lg md:text-3xl">{formatPrice(listing.price)}</span>
                      </p>
                      {listing.price_per_meter && (
                        <p className="text-xs md:text-sm text-gray-500">
                          {formatPrice(listing.price_per_meter)}/m²
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
            <Building2 size={64} className="mx-auto mb-4 text-gray-300" />
            <p className="text-2xl text-gray-500 mb-2">
              {language === 'en' ? 'No properties found' : 'لا توجد عقارات'}
            </p>
            <p className="text-gray-400">
              {language === 'en' ? 'Try adjusting your filters' : 'حاول تعديل الفلاتر'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
