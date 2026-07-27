import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, ResaleListing, Area } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { SEOHead, generateRealEstateKeywords, generateBreadcrumbSchema } from '../components/SEOHead';
import { MapPin, Bed, Bath, Maximize, Search, SlidersHorizontal, X, Grid3x3, LayoutGrid, List, Square } from 'lucide-react';

type ViewMode = 'list' | 'small' | 'medium' | 'large';

export const EnhancedResalePage = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [listings, setListings] = useState<ResaleListing[]>([]);
  const [filteredListings, setFilteredListings] = useState<ResaleListing[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [compounds, setCompounds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('medium');
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    searchQuery: '',
    city: 'all',
    area: 'all',
    compound: 'all',
    saleType: 'all',
    propertyCategory: 'all',
    propertyType: 'all',
    minPrice: '',
    maxPrice: '',
    bedrooms: 'all',
    bathrooms: 'all',
    minArea: '',
    maxArea: '',
    furnished: 'all',
  });

  // Cities loaded dynamically from areas table
  const propertyTypes = ['apartment', 'villa', 'townhouse', 'penthouse', 'duplex', 'studio'];

  useEffect(() => {
    window.scrollTo(0, 0);
    loadListings();
    loadAreas();
    loadCompounds();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [listings, filters]);

  const loadListings = async () => {
    try {
      const { data, error } = await supabase
        .from('resale_listings')
        .select(`
          *,
          area:areas(*)
        `)
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setListings(data);
    } catch (error) {
      console.error('Error loading listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAreas = async () => {
    try {
      const { data, error } = await supabase
        .from('areas')
        .select('*')
        .eq('is_active', true)
        .order('order_index');

      if (error) throw error;
      if (data) setAreas(data);
    } catch (error) {
      console.error('Error loading areas:', error);
    }
  };

  const loadCompounds = async () => {
    try {
      const { data, error } = await supabase
        .from('compounds')
        .select('*, areas(name_en, name_ar)')
        .eq('is_active', true)
        .order('order_index');

      if (error) throw error;
      if (data) setCompounds(data);
    } catch (error) {
      console.error('Error loading compounds:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...listings];

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(l =>
        l.title_en.toLowerCase().includes(query) ||
        l.title_ar.toLowerCase().includes(query) ||
        l.city.toLowerCase().includes(query)
      );
    }

    if (filters.city !== 'all') {
      filtered = filtered.filter(l => l.city === filters.city);
    }

    if (filters.area !== 'all') {
      filtered = filtered.filter(l => l.area_id === filters.area);
    }

    if (filters.compound !== 'all') {
      filtered = filtered.filter(l => l.compound_id === filters.compound);
    }

    if (filters.saleType !== 'all') {
      filtered = filtered.filter(l => l.sale_type === filters.saleType);
    }

    if (filters.propertyCategory !== 'all') {
      filtered = filtered.filter(l => l.property_category === filters.propertyCategory);
    }

    if (filters.propertyType !== 'all') {
      filtered = filtered.filter(l => l.property_type === filters.propertyType);
    }

    if (filters.minPrice) {
      filtered = filtered.filter(l => l.price >= Number(filters.minPrice));
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(l => l.price <= Number(filters.maxPrice));
    }

    if (filters.bedrooms !== 'all') {
      filtered = filtered.filter(l => l.bedrooms === Number(filters.bedrooms));
    }

    if (filters.bathrooms !== 'all') {
      filtered = filtered.filter(l => l.bathrooms === Number(filters.bathrooms));
    }

    if (filters.minArea) {
      filtered = filtered.filter(l => l.area_sqm >= Number(filters.minArea));
    }

    if (filters.maxArea) {
      filtered = filtered.filter(l => l.area_sqm <= Number(filters.maxArea));
    }

    if (filters.furnished !== 'all') {
      const isFurnished = filters.furnished === 'yes';
      filtered = filtered.filter(l => l.furnished === isFurnished);
    }

    setFilteredListings(filtered);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const resetFilters = () => {
    setFilters({
      searchQuery: '',
      city: 'all',
      area: 'all',
      compound: 'all',
      saleType: 'all',
      propertyCategory: 'all',
      propertyType: 'all',
      minPrice: '',
      maxPrice: '',
      bedrooms: 'all',
      bathrooms: 'all',
      minArea: '',
      maxArea: '',
      furnished: 'all',
    });
  };

  const getGridClass = () => {
    switch (viewMode) {
      case 'list':
        return 'grid grid-cols-1 gap-4';
      case 'small':
        return 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3';
      case 'medium':
        return 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
      case 'large':
        return 'grid grid-cols-1 md:grid-cols-2 gap-8';
      default:
        return 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
    }
  };

  const renderListingCard = (listing: ResaleListing) => {
    if (viewMode === 'list') {
      return (
        <div
          key={listing.id}
          onClick={() => navigate(`/resale/${listing.id}`)}
          className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-all flex flex-col md:flex-row cursor-pointer"
        >
          <div className="relative w-full md:w-80 h-48 md:h-auto">
            <img
              src={listing.main_image}
              alt={language === 'en' ? listing.title_en : listing.title_ar}
              className="w-full h-full object-cover"
            />
            {listing.featured && (
              <span className="absolute top-3 right-3 bg-[#C69C6D] text-white px-3 py-1 rounded-full text-xs font-bold">
                {language === 'en' ? 'Featured' : 'مميز'}
              </span>
            )}
          </div>
          <div className="p-6 flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {language === 'en' ? listing.title_en : listing.title_ar}
            </h3>
            <div className="flex items-center text-gray-600 mb-3">
              <MapPin size={16} className="mr-2" />
              <span className="text-sm">{listing.city}</span>
            </div>
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {language === 'en' ? listing.description_en : listing.description_ar}
            </p>
            <div className="flex items-center gap-6 mb-4 text-sm text-gray-600">
              {listing.bedrooms && (
                <div className="flex items-center">
                  <Bed size={18} className="mr-1" />
                  <span>{listing.bedrooms}</span>
                </div>
              )}
              {listing.bathrooms && (
                <div className="flex items-center">
                  <Bath size={18} className="mr-1" />
                  <span>{listing.bathrooms}</span>
                </div>
              )}
              <div className="flex items-center">
                <Maximize size={18} className="mr-1" />
                <span>{listing.area_sqm} m²</span>
              </div>
            </div>
            <p className="text-2xl font-bold text-[#C69C6D]">
              {formatPrice(listing.price)}
            </p>
          </div>
        </div>
      );
    }

    if (viewMode === 'small') {
      return (
        <div
          key={listing.id}
          onClick={() => navigate(`/resale/${listing.id}`)}
          className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all cursor-pointer"
        >
          <div className="relative h-32">
            <img
              src={listing.main_image}
              alt={language === 'en' ? listing.title_en : listing.title_ar}
              className="w-full h-full object-cover"
            />
            {listing.featured && (
              <span className="absolute top-2 right-2 bg-[#C69C6D] text-white px-2 py-0.5 rounded-full text-xs font-bold">
                ★
              </span>
            )}
          </div>
          <div className="p-3">
            <h3 className="text-sm font-bold text-gray-900 mb-1 line-clamp-1">
              {language === 'en' ? listing.title_en : listing.title_ar}
            </h3>
            <p className="text-xs text-gray-600 mb-2 flex items-center">
              <MapPin size={12} className="mr-1" />
              {listing.city}
            </p>
            <div className="flex items-center gap-2 mb-2 text-xs text-gray-600">
              {listing.bedrooms && (
                <div className="flex items-center">
                  <Bed size={12} className="mr-0.5" />
                  <span>{listing.bedrooms}</span>
                </div>
              )}
              {listing.bathrooms && (
                <div className="flex items-center">
                  <Bath size={12} className="mr-0.5" />
                  <span>{listing.bathrooms}</span>
                </div>
              )}
              <div className="flex items-center">
                <Maximize size={12} className="mr-0.5" />
                <span>{listing.area_sqm}</span>
              </div>
            </div>
            <p className="text-sm font-bold text-[#C69C6D]">
              {formatPrice(listing.price)}
            </p>
          </div>
        </div>
      );
    }

    const cardHeight = viewMode === 'large' ? 'h-80' : 'h-64';

    return (
      <div
        key={listing.id}
        onClick={() => navigate(`/resale/${listing.id}`)}
        className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 cursor-pointer"
      >
        <div className={`relative ${cardHeight}`}>
          <img
            src={listing.main_image}
            alt={language === 'en' ? listing.title_en : listing.title_ar}
            className="w-full h-full object-cover"
          />
          {listing.featured && (
            <span className="absolute top-4 right-4 bg-[#C69C6D] text-white px-3 py-1 rounded-full text-sm font-bold">
              {language === 'en' ? 'Featured' : 'مميز'}
            </span>
          )}
        </div>
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            {language === 'en' ? listing.title_en : listing.title_ar}
          </h3>
          <div className="flex items-center text-gray-600 mb-4">
            <MapPin size={16} className="mr-2" />
            <span className="text-sm">{listing.city}</span>
          </div>
          {viewMode === 'large' && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {language === 'en' ? listing.description_en : listing.description_ar}
            </p>
          )}
          <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
            {listing.bedrooms && (
              <div className="flex items-center">
                <Bed size={16} className="mr-1" />
                <span>{listing.bedrooms}</span>
              </div>
            )}
            {listing.bathrooms && (
              <div className="flex items-center">
                <Bath size={16} className="mr-1" />
                <span>{listing.bathrooms}</span>
              </div>
            )}
            <div className="flex items-center">
              <Maximize size={16} className="mr-1" />
              <span>{listing.area_sqm} m²</span>
            </div>
          </div>
          <div className="pt-4 border-t">
            <p className="text-2xl font-bold text-[#C69C6D]">
              {formatPrice(listing.price)}
            </p>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#1B75BB] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const breadcrumbs = [
    { name: language === 'en' ? 'Home' : 'الرئيسية', url: '/' },
    { name: language === 'en' ? 'Resale Properties' : 'عقارات ريسيل', url: '/resale' },
  ];

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <SEOHead
        title={language === 'en'
          ? 'Resale Properties in Egypt | Secondary Market Apartments, Villas & Commercial'
          : 'عقارات ريسيل في مصر | شقق، فيلات ووحدات تجارية للبيع'}
        description={language === 'en'
          ? 'Find the best resale properties in Egypt. Browse apartments, villas, townhouses, and commercial units for sale or rent in New Cairo, 6th October, Sheikh Zayed, New Capital. Direct from owners and verified listings.'
          : 'اعثر على أفضل عقارات الريسيل في مصر. تصفح شقق، فيلات، تاون هاوس، ووحدات تجارية للبيع أو الإيجار في القاهرة الجديدة، السادس من أكتوبر، الشيخ زايد، العاصمة الإدارية. مباشرة من الملاك وقوائم موثقة.'}
        keywords={[
          generateRealEstateKeywords('resale'),
          generateRealEstateKeywords('commercial'),
          generateRealEstateKeywords('rental')
        ].join(', ')}
        structuredData={generateBreadcrumbSchema(breadcrumbs)}
        canonical="https://creativerealestateltd.com/resale"
      />
      <div className="bg-gradient-to-r from-[#C69C6D] to-[#A67C52] text-white py-8 md:py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-bold mb-2 md:mb-4">
            {language === 'en' ? 'Resale Listings' : 'قوائم الريسيل'}
          </h1>
          <p className="text-base md:text-lg text-orange-100">
            {language === 'en'
              ? `${filteredListings.length} properties found`
              : `${filteredListings.length} عقار متاح`}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-4">
            <div className="flex-1 w-full md:w-auto relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder={language === 'en' ? 'Search by title, city...' : 'ابحث بالعنوان، المدينة...'}
                value={filters.searchQuery}
                onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D] focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 bg-[#C69C6D] text-white rounded-lg hover:bg-[#A67C52] transition-colors w-full md:w-auto justify-center"
            >
              <SlidersHorizontal size={20} />
              <span>{language === 'en' ? 'Filters' : 'فلاتر'}</span>
            </button>
          </div>

          {showFilters && (
            <div className="border-t pt-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <select
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                >
                  <option value="all">{language === 'en' ? 'All Cities' : 'كل المدن'}</option>
                  {Array.from(new Set(areas.map(a => a.city))).map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>

                <select
                  value={filters.area}
                  onChange={(e) => setFilters({ ...filters, area: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                >
                  <option value="all">{language === 'en' ? 'All Areas' : 'كل المناطق'}</option>
                  {areas
                    .filter(a => filters.city === 'all' || a.city === filters.city)
                    .map(area => (
                      <option key={area.id} value={area.id}>
                        {language === 'en' ? area.name_en : area.name_ar}
                      </option>
                    ))}
                </select>

                <select
                  value={filters.compound}
                  onChange={(e) => setFilters({ ...filters, compound: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                >
                  <option value="all">{language === 'en' ? 'All Compounds' : 'كل الكمبوندات'}</option>
                  {compounds
                    .filter(c => filters.area === 'all' || c.area_id === filters.area)
                    .map(compound => (
                      <option key={compound.id} value={compound.id}>
                        {language === 'en' ? compound.name_en : compound.name_ar || compound.name_en}
                      </option>
                    ))}
                </select>

                <select
                  value={filters.saleType}
                  onChange={(e) => setFilters({ ...filters, saleType: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                >
                  <option value="all">{language === 'en' ? 'Sale or Rent' : 'بيع أو إيجار'}</option>
                  <option value="sale">{language === 'en' ? 'For Sale' : 'للبيع'}</option>
                  <option value="rent">{language === 'en' ? 'For Rent' : 'للإيجار'}</option>
                </select>

                <select
                  value={filters.propertyCategory}
                  onChange={(e) => setFilters({ ...filters, propertyCategory: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                >
                  <option value="all">{language === 'en' ? 'Category' : 'الفئة'}</option>
                  <option value="residential">{language === 'en' ? 'Residential' : 'سكني'}</option>
                  <option value="commercial">{language === 'en' ? 'Commercial' : 'تجاري'}</option>
                </select>

                <select
                  value={filters.propertyType}
                  onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                >
                  <option value="all">{language === 'en' ? 'Property Type' : 'نوع العقار'}</option>
                  {propertyTypes.map(type => (
                    <option key={type} value={type}>
                      {language === 'en' ? type.charAt(0).toUpperCase() + type.slice(1) : type}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.bedrooms}
                  onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                >
                  <option value="all">{language === 'en' ? 'Bedrooms' : 'غرف النوم'}</option>
                  {[1, 2, 3, 4, 5].map(num => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>

                <input
                  type="number"
                  placeholder={language === 'en' ? 'Min Price' : 'أقل سعر'}
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                />

                <input
                  type="number"
                  placeholder={language === 'en' ? 'Max Price' : 'أعلى سعر'}
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                />

                <input
                  type="number"
                  placeholder={language === 'en' ? 'Min Area (m²)' : 'أقل مساحة (م²)'}
                  value={filters.minArea}
                  onChange={(e) => setFilters({ ...filters, minArea: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                />

                <input
                  type="number"
                  placeholder={language === 'en' ? 'Max Area (m²)' : 'أعلى مساحة (م²)'}
                  value={filters.maxArea}
                  onChange={(e) => setFilters({ ...filters, maxArea: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C69C6D]"
                />
              </div>
              <button
                onClick={resetFilters}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <X size={16} />
                <span>{language === 'en' ? 'Reset Filters' : 'إعادة تعيين'}</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 mt-4 pt-4 border-t">
            <span className="text-sm text-gray-600 mr-2">
              {language === 'en' ? 'View:' : 'عرض:'}
            </span>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[#C69C6D] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              title={language === 'en' ? 'List View' : 'عرض قائمة'}
            >
              <List size={20} />
            </button>
            <button
              onClick={() => setViewMode('small')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'small' ? 'bg-[#C69C6D] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              title={language === 'en' ? 'Small Grid' : 'شبكة صغيرة'}
            >
              <Grid3x3 size={20} />
            </button>
            <button
              onClick={() => setViewMode('medium')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'medium' ? 'bg-[#C69C6D] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              title={language === 'en' ? 'Medium Grid' : 'شبكة متوسطة'}
            >
              <LayoutGrid size={20} />
            </button>
            <button
              onClick={() => setViewMode('large')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'large' ? 'bg-[#C69C6D] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              title={language === 'en' ? 'Large Grid' : 'شبكة كبيرة'}
            >
              <Square size={20} />
            </button>
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-lg">
            <p className="text-xl text-gray-500">
              {language === 'en' ? 'No listings found' : 'لا توجد عقارات'}
            </p>
          </div>
        ) : (
          <div className={getGridClass()}>
            {filteredListings.map(renderListingCard)}
          </div>
        )}
      </div>
    </div>
  );
};
