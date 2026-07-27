import { useState, useEffect } from 'react';
import { supabase, Developer } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { SEOHead } from '../components/SEOHead';
import {
  Search,
  MapPin,
  Filter,
  SlidersHorizontal,
  Building2,
  Award,
  TrendingUp,
  Grid3x3,
  List,
  X,
  LayoutGrid,
  Square,
  Calendar,
  ArrowRight,
  Loader
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DevelopersListingPage = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [filteredDevelopers, setFilteredDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'small' | 'medium' | 'large'>('medium');
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    searchQuery: '',
    city: 'all',
    minYears: '',
    minProjects: '',
    sortBy: 'total_projects'
  });

  const cities = ['Cairo', 'New Cairo', 'Sheikh Zayed', '6th of October', 'New Capital', 'Alexandria', 'Giza'];

  useEffect(() => {
    window.scrollTo(0, 0);
    loadDevelopers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [developers, filters]);

  const loadDevelopers = async () => {
    try {
      const { data, error } = await supabase
        .from('developers')
        .select('*')
        .order('total_projects', { ascending: false });

      if (error) throw error;
      if (data) setDevelopers(data);
    } catch (error) {
      console.error('Error loading developers:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...developers];

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(dev =>
        dev.name_en.toLowerCase().includes(query) ||
        dev.name_ar?.toLowerCase().includes(query) ||
        dev.headquarters?.toLowerCase().includes(query)
      );
    }

    if (filters.city !== 'all') {
      filtered = filtered.filter(dev =>
        dev.headquarters?.toLowerCase().includes(filters.city.toLowerCase())
      );
    }

    if (filters.minYears) {
      filtered = filtered.filter(dev => dev.years_experience >= parseInt(filters.minYears));
    }

    if (filters.minProjects) {
      filtered = filtered.filter(dev => (dev.total_projects || 0) >= parseInt(filters.minProjects));
    }

    switch (filters.sortBy) {
      case 'name':
        filtered.sort((a, b) => a.name_en.localeCompare(b.name_en));
        break;
      case 'years':
        filtered.sort((a, b) => (b.years_experience || 0) - (a.years_experience || 0));
        break;
      case 'total_projects':
        filtered.sort((a, b) => (b.total_projects || 0) - (a.total_projects || 0));
        break;
      case 'delivered':
        filtered.sort((a, b) => (b.delivered_projects || 0) - (a.delivered_projects || 0));
        break;
    }

    setFilteredDevelopers(filtered);
  };

  const clearFilters = () => {
    setFilters({
      searchQuery: '',
      city: 'all',
      minYears: '',
      minProjects: '',
      sortBy: 'total_projects'
    });
  };

  const getGridClass = () => {
    switch (viewMode) {
      case 'list': return 'grid-cols-1';
      case 'small': return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
      case 'medium': return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
      case 'large': return 'grid-cols-1 md:grid-cols-2';
      default: return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SEOHead
        title={language === 'en'
          ? 'All Real Estate Developers in Egypt - Creative Real Estate'
          : 'جميع المطورين العقاريين في مصر - كرييتف للعقارات'}
        description={language === 'en'
          ? 'Browse all real estate developers in Egypt. Find trusted developers with proven track records.'
          : 'تصفح جميع المطورين العقاريين في مصر. اعثر على مطورين موثوقين ذوي سجلات حافلة.'}
        keywords="real estate developers Egypt, property developers, مطورين عقاريين مصر"
        canonical="https://creativerealestateltd.com/developers"
      />

      <div className="bg-gradient-to-br from-[#1B75BB] to-[#155a94] text-white py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {language === 'en' ? 'Leading Developers' : 'أفضل المطورين'}
          </h1>
          <p className="text-xl text-white/90">
            {language === 'en'
              ? `Explore projects from Egypt's most trusted developers`
              : 'استكشف المشاريع من أكثر مطوري العقارات ثقة في مصر'}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex-1 relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              placeholder={language === 'en' ? 'Search developers...' : 'ابحث عن المطورين...'}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] bg-white"
            />
          </div>

          <div className="flex gap-2 items-center flex-wrap">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <SlidersHorizontal size={20} />
              <span>{language === 'en' ? 'Filters' : 'الفلاتر'}</span>
            </button>

            <div className="flex gap-1 bg-white border border-gray-300 rounded-xl p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[#1B75BB] text-white' : 'hover:bg-gray-100'}`}
              >
                <List size={20} />
              </button>
              <button
                onClick={() => setViewMode('small')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'small' ? 'bg-[#1B75BB] text-white' : 'hover:bg-gray-100'}`}
              >
                <Grid3x3 size={20} />
              </button>
              <button
                onClick={() => setViewMode('medium')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'medium' ? 'bg-[#1B75BB] text-white' : 'hover:bg-gray-100'}`}
              >
                <LayoutGrid size={20} />
              </button>
              <button
                onClick={() => setViewMode('large')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'large' ? 'bg-[#1B75BB] text-white' : 'hover:bg-gray-100'}`}
              >
                <Square size={20} />
              </button>
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="mb-6 bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Filter size={20} />
                {language === 'en' ? 'Filter Developers' : 'فلترة المطورين'}
              </h3>
              <button
                onClick={clearFilters}
                className="text-sm text-[#1B75BB] hover:underline flex items-center gap-1"
              >
                <X size={16} />
                {language === 'en' ? 'Clear All' : 'مسح الكل'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <MapPin size={16} />
                  {language === 'en' ? 'City' : 'المدينة'}
                </label>
                <select
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                >
                  <option value="all">{language === 'en' ? 'All Cities' : 'كل المدن'}</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Calendar size={16} />
                  {language === 'en' ? 'Min. Years' : 'الحد الأدنى للسنوات'}
                </label>
                <input
                  type="number"
                  value={filters.minYears}
                  onChange={(e) => setFilters({ ...filters, minYears: e.target.value })}
                  placeholder="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Building2 size={16} />
                  {language === 'en' ? 'Min. Projects' : 'الحد الأدنى للمشاريع'}
                </label>
                <input
                  type="number"
                  value={filters.minProjects}
                  onChange={(e) => setFilters({ ...filters, minProjects: e.target.value })}
                  placeholder="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <TrendingUp size={16} />
                  {language === 'en' ? 'Sort By' : 'ترتيب حسب'}
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                >
                  <option value="name">{language === 'en' ? 'Name' : 'الاسم'}</option>
                  <option value="years">{language === 'en' ? 'Years Experience' : 'سنوات الخبرة'}</option>
                  <option value="total_projects">{language === 'en' ? 'Total Projects' : 'إجمالي المشاريع'}</option>
                  <option value="delivered">{language === 'en' ? 'Delivered Projects' : 'المشاريع المسلمة'}</option>
                </select>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">
            {filteredDevelopers.length} {language === 'en' ? 'Developers Found' : 'مطور'}
          </h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader className="animate-spin text-[#1B75BB]" size={48} />
          </div>
        ) : filteredDevelopers.length > 0 ? (
          <div className={`grid ${getGridClass()} gap-6`}>
            {filteredDevelopers.map((developer) => (
              <div
                key={developer.id}
                onClick={() => navigate(`/developer/${developer.id}`)}
                className={`group relative bg-white rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer border-2 border-transparent hover:border-[#1B75BB] ${
                  viewMode === 'list' ? 'flex flex-row' : 'flex flex-col'
                }`}
              >
                <div className="absolute top-4 right-4 z-10">
                  <div className="bg-[#1B75BB] text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                    {developer.years_experience}+ {language === 'en' ? 'Years' : 'سنة'}
                  </div>
                </div>

                <div className={`relative bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 overflow-hidden ${
                  viewMode === 'list' ? 'w-64 h-full' : 'h-56 w-full'
                }`}>
                  <img
                    src={developer.logo_url || 'https://images.pexels.com/photos/280222/pexels-photo-280222.jpeg?auto=compress&cs=tinysrgb&w=600'}
                    alt={language === 'en' ? developer.name_en : developer.name_ar}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className={`font-bold text-white drop-shadow-lg ${
                      viewMode === 'small' ? 'text-xl' : 'text-3xl'
                    }`}>
                      {language === 'en' ? developer.name_en : developer.name_ar}
                    </h3>
                    {developer.headquarters && (
                      <div className="flex items-center gap-2 text-white/90 mt-1">
                        <MapPin size={16} />
                        <span className="text-sm">{developer.headquarters}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className={`p-6 flex-1 ${viewMode === 'list' ? 'flex flex-col justify-between' : ''}`}>
                  <p className={`text-base text-gray-600 mb-6 leading-relaxed ${
                    viewMode === 'small' ? 'line-clamp-2 min-h-[3rem]' : 'line-clamp-3'
                  }`}>
                    {language === 'en' ? developer.description_en : developer.description_ar}
                  </p>

                  <div className={`grid gap-3 mb-6 ${
                    viewMode === 'list' ? 'grid-cols-3' : viewMode === 'small' ? 'grid-cols-2' : 'grid-cols-3'
                  }`}>
                    <div className="text-center p-3 bg-blue-50 rounded-xl">
                      <Building2 className="mx-auto mb-2 text-[#1B75BB]" size={24} />
                      <p className="text-2xl font-bold text-gray-800">{developer.total_projects || 0}</p>
                      <p className="text-xs text-gray-600">{language === 'en' ? 'Projects' : 'مشاريع'}</p>
                    </div>

                    <div className="text-center p-3 bg-green-50 rounded-xl">
                      <Award className="mx-auto mb-2 text-green-600" size={24} />
                      <p className="text-2xl font-bold text-gray-800">{developer.delivered_projects || 0}</p>
                      <p className="text-xs text-gray-600">{language === 'en' ? 'Delivered' : 'مسلم'}</p>
                    </div>

                    <div className="text-center p-3 bg-orange-50 rounded-xl">
                      <TrendingUp className="mx-auto mb-2 text-orange-600" size={24} />
                      <p className="text-2xl font-bold text-gray-800">{developer.ongoing_projects || 0}</p>
                      <p className="text-xs text-gray-600">{language === 'en' ? 'Ongoing' : 'جاري'}</p>
                    </div>
                  </div>

                  <button className="w-full bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white py-3 px-6 rounded-xl hover:shadow-lg transition-all font-bold flex items-center justify-center gap-2 group-hover:gap-4">
                    {language === 'en' ? 'View Details' : 'عرض التفاصيل'}
                    <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                  </button>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-[#1B75BB]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl">
            <Building2 className="mx-auto mb-4 text-gray-400" size={64} />
            <p className="text-xl text-gray-500">
              {language === 'en' ? 'No developers found' : 'لا يوجد مطورين'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
