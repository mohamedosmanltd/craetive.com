import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { SEOHead, generateRealEstateKeywords, generateBreadcrumbSchema } from '../components/SEOHead';
import {
  Search,
  MapPin,
  DollarSign,
  Filter,
  SlidersHorizontal,
  Building2,
  Home,
  Calendar,
  TrendingUp,
  Grid3x3,
  List,
  X,
  LayoutGrid,
  Square
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Project {
  id: string;
  name_en: string;
  name_ar: string;
  city: string;
  location_en: string;
  location_ar: string;
  main_image: string;
  starting_price?: number;
  delivery_date?: string;
  unit_types?: string[];
  status: string;
  category?: string;
  developer?: {
    name_en: string;
    name_ar: string;
    logo_url?: string;
  };
}

export const ProjectsListingPage = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'small' | 'medium' | 'large'>('medium');
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    searchQuery: '',
    city: 'all',
    minPrice: '',
    maxPrice: '',
    propertyType: 'all',
    status: 'all',
    category: 'all',
    sortBy: 'name'
  });

  const cities = ['New Cairo', 'Sheikh Zayed', '6th of October', 'New Capital', 'North Coast', 'Ain Sokhna', 'Mostakbal City', 'Shorouk', 'Obour', 'Heliopolis'];
  const propertyTypes = ['Apartment', 'Villa', 'Duplex', 'Penthouse', 'Studio', 'Townhouse', 'Twin House', 'Chalet'];
  const statuses = ['active', 'coming_soon', 'sold_out'];
  const categories = ['residential', 'commercial', 'mixed'];

  useEffect(() => {
    window.scrollTo(0, 0);
    loadProjects();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [projects, filters]);

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          developer:developers(name_en, name_ar, logo_url)
        `)
        .order('name_en');

      if (error) throw error;
      if (data) setProjects(data);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...projects];

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name_en.toLowerCase().includes(query) ||
        p.name_ar.toLowerCase().includes(query) ||
        p.city.toLowerCase().includes(query) ||
        p.developer?.name_en.toLowerCase().includes(query) ||
        p.developer?.name_ar.toLowerCase().includes(query)
      );
    }

    if (filters.city !== 'all') {
      filtered = filtered.filter(p => p.city === filters.city);
    }

    if (filters.minPrice) {
      filtered = filtered.filter(p => (p.starting_price || 0) >= Number(filters.minPrice));
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(p => (p.starting_price || 0) <= Number(filters.maxPrice));
    }

    if (filters.propertyType !== 'all') {
      filtered = filtered.filter(p =>
        p.unit_types?.some(type => type.toLowerCase().includes(filters.propertyType.toLowerCase()))
      );
    }

    if (filters.status !== 'all') {
      filtered = filtered.filter(p => p.status === filters.status);
    }

    if (filters.category !== 'all') {
      filtered = filtered.filter(p => p.category === filters.category);
    }

    switch (filters.sortBy) {
      case 'price_low':
        filtered.sort((a, b) => (a.starting_price || 0) - (b.starting_price || 0));
        break;
      case 'price_high':
        filtered.sort((a, b) => (b.starting_price || 0) - (a.starting_price || 0));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.delivery_date || '').getTime() - new Date(a.delivery_date || '').getTime());
        break;
      case 'name':
      default:
        filtered.sort((a, b) => a.name_en.localeCompare(b.name_en));
    }

    setFilteredProjects(filtered);
  };

  const clearFilters = () => {
    setFilters({
      searchQuery: '',
      city: 'all',
      minPrice: '',
      maxPrice: '',
      propertyType: 'all',
      status: 'all',
      category: 'all',
      sortBy: 'name'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      active: { color: 'bg-green-100 text-green-700', text: language === 'en' ? 'Active' : 'متاح' },
      coming_soon: { color: 'bg-blue-100 text-blue-700', text: language === 'en' ? 'Coming Soon' : 'قريباً' },
      sold_out: { color: 'bg-red-100 text-red-700', text: language === 'en' ? 'Sold Out' : 'مباع' }
    };
    const badge = badges[status as keyof typeof badges] || badges.active;
    return <span className={`px-3 py-1 rounded-full text-xs font-bold ${badge.color}`}>{badge.text}</span>;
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
    { name: language === 'en' ? 'Primary Market Projects' : 'مشاريع السوق الأساسي', url: '/projects' },
  ];

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <SEOHead
        title={language === 'en'
          ? 'Primary Market Projects in Egypt | New Compounds from Top Developers'
          : 'مشاريع السوق الأساسي في مصر | كمبوندات جديدة من كبار المطورين'}
        description={language === 'en'
          ? 'Browse primary market real estate projects in Egypt. Find new apartments, villas, and commercial units from leading developers in New Cairo, 6th October, New Capital. Best prices with installment plans.'
          : 'تصفح مشاريع السوق الأساسي للعقارات في مصر. اعثر على شقق وفيلات ووحدات تجارية جديدة من كبار المطورين في القاهرة الجديدة، السادس من أكتوبر، العاصمة الإدارية. أفضل الأسعار مع خطط التقسيط.'}
        keywords={generateRealEstateKeywords('primary')}
        structuredData={generateBreadcrumbSchema(breadcrumbs)}
        canonical="https://creativerealestateltd.com/projects"
      />
      <div className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {language === 'en' ? 'Browse All Projects' : 'تصفح جميع المشاريع'}
          </h1>
          <p className="text-lg text-blue-100">
            {language === 'en'
              ? `Discover ${projects.length} premium real estate projects`
              : `اكتشف ${projects.length} مشروع عقاري متميز`}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <SlidersHorizontal size={24} className="text-[#1B75BB]" />
                  {language === 'en' ? 'Filters' : 'الفلاتر'}
                </h2>
                <button
                  onClick={() => setShowFilters(false)}
                  className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {language === 'en' ? 'Search' : 'بحث'}
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      value={filters.searchQuery}
                      onChange={(e) => setFilters({...filters, searchQuery: e.target.value})}
                      placeholder={language === 'en' ? 'Search projects...' : 'ابحث عن مشاريع...'}
                      className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    <MapPin size={16} className="inline mr-1" />
                    {language === 'en' ? 'City' : 'المدينة'}
                  </label>
                  <select
                    value={filters.city}
                    onChange={(e) => setFilters({...filters, city: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
                  >
                    <option value="all">{language === 'en' ? 'All Cities' : 'كل المدن'}</option>
                    {cities.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    <DollarSign size={16} className="inline mr-1" />
                    {language === 'en' ? 'Price Range' : 'نطاق السعر'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={filters.minPrice}
                      onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
                      placeholder={language === 'en' ? 'Min' : 'من'}
                      className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
                    />
                    <input
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
                      placeholder={language === 'en' ? 'Max' : 'إلى'}
                      className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    <Home size={16} className="inline mr-1" />
                    {language === 'en' ? 'Property Type' : 'نوع العقار'}
                  </label>
                  <select
                    value={filters.propertyType}
                    onChange={(e) => setFilters({...filters, propertyType: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
                  >
                    <option value="all">{language === 'en' ? 'All Types' : 'كل الأنواع'}</option>
                    {propertyTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    <Filter size={16} className="inline mr-1" />
                    {language === 'en' ? 'Status' : 'الحالة'}
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
                  >
                    <option value="all">{language === 'en' ? 'All Status' : 'كل الحالات'}</option>
                    {statuses.map(status => (
                      <option key={status} value={status}>
                        {status === 'active' ? (language === 'en' ? 'Active' : 'متاح') :
                         status === 'coming_soon' ? (language === 'en' ? 'Coming Soon' : 'قريباً') :
                         (language === 'en' ? 'Sold Out' : 'مباع')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    <Building2 size={16} className="inline mr-1" />
                    {language === 'en' ? 'Category' : 'الفئة'}
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilters({...filters, category: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
                  >
                    <option value="all">{language === 'en' ? 'All Categories' : 'كل الفئات'}</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat === 'residential' ? (language === 'en' ? 'Residential' : 'سكني') :
                         cat === 'commercial' ? (language === 'en' ? 'Commercial' : 'تجاري') :
                         (language === 'en' ? 'Mixed' : 'مختلط')}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={clearFilters}
                  className="w-full py-2 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  {language === 'en' ? 'Clear All Filters' : 'مسح كل الفلاتر'}
                </button>
              </div>
            </div>
          </aside>

          <main className="flex-1">
            <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowFilters(true)}
                    className="lg:hidden flex items-center gap-2 px-4 py-2 bg-[#1B75BB] text-white rounded-lg font-semibold"
                  >
                    <Filter size={18} />
                    {language === 'en' ? 'Filters' : 'فلاتر'}
                  </button>
                  <p className="text-gray-700 font-semibold">
                    {filteredProjects.length} {language === 'en' ? 'Projects Found' : 'مشروع'}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={18} className="text-gray-600" />
                    <select
                      value={filters.sortBy}
                      onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                      className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent text-sm"
                    >
                      <option value="name">{language === 'en' ? 'Name' : 'الاسم'}</option>
                      <option value="price_low">{language === 'en' ? 'Price: Low to High' : 'السعر: من الأقل للأعلى'}</option>
                      <option value="price_high">{language === 'en' ? 'Price: High to Low' : 'السعر: من الأعلى للأقل'}</option>
                      <option value="newest">{language === 'en' ? 'Newest' : 'الأحدث'}</option>
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[#1B75BB] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      title={language === 'en' ? 'List View' : 'عرض قائمة'}
                    >
                      <List size={20} />
                    </button>
                    <button
                      onClick={() => setViewMode('small')}
                      className={`p-2 rounded-lg transition-colors ${viewMode === 'small' ? 'bg-[#1B75BB] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      title={language === 'en' ? 'Small Grid' : 'شبكة صغيرة'}
                    >
                      <Grid3x3 size={20} />
                    </button>
                    <button
                      onClick={() => setViewMode('medium')}
                      className={`p-2 rounded-lg transition-colors ${viewMode === 'medium' ? 'bg-[#1B75BB] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      title={language === 'en' ? 'Medium Grid' : 'شبكة متوسطة'}
                    >
                      <LayoutGrid size={20} />
                    </button>
                    <button
                      onClick={() => setViewMode('large')}
                      className={`p-2 rounded-lg transition-colors ${viewMode === 'large' ? 'bg-[#1B75BB] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      title={language === 'en' ? 'Large Grid' : 'شبكة كبيرة'}
                    >
                      <Square size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <Building2 size={64} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {language === 'en' ? 'No Projects Found' : 'لا توجد مشاريع'}
                </h3>
                <p className="text-gray-600 mb-4">
                  {language === 'en' ? 'Try adjusting your filters' : 'جرب تعديل الفلاتر'}
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-2 bg-[#1B75BB] text-white rounded-lg font-semibold hover:bg-[#155a94] transition-colors"
                >
                  {language === 'en' ? 'Clear Filters' : 'مسح الفلاتر'}
                </button>
              </div>
            ) : (
              <div className={
                viewMode === 'list' ? 'space-y-4' :
                viewMode === 'small' ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3' :
                viewMode === 'medium' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6' :
                'grid grid-cols-1 md:grid-cols-2 gap-8'
              }>
                {filteredProjects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => navigate(`/project/${project.id}`)}
                    className={`bg-white ${viewMode === 'small' ? 'rounded-lg shadow-md' : 'rounded-2xl shadow-lg'} overflow-hidden hover:shadow-2xl transition-all cursor-pointer group ${
                      viewMode === 'list' ? 'flex flex-col md:flex-row' : ''
                    }`}
                  >
                    <div className={viewMode === 'list' ? 'md:w-80' : ''}>
                      <div className={`relative ${viewMode === 'small' ? 'h-32' : viewMode === 'large' ? 'h-80' : 'h-56'} overflow-hidden`}>
                        <img
                          src={project.main_image}
                          alt={language === 'en' ? project.name_en : project.name_ar}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        <div className="absolute top-4 right-4">
                          {getStatusBadge(project.status)}
                        </div>
                        {project.developer?.logo_url && (
                          <div className="absolute bottom-4 left-4 bg-white rounded-lg p-2 shadow-lg">
                            <img
                              src={project.developer.logo_url}
                              alt={project.developer.name_en}
                              className="h-8 object-contain"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={`${viewMode === 'small' ? 'p-3' : 'p-6'} flex-1`}>
                      <h3 className={`${viewMode === 'small' ? 'text-sm' : 'text-xl'} font-bold text-gray-900 mb-2 group-hover:text-[#1B75BB] transition-colors ${viewMode === 'small' ? 'line-clamp-1' : ''}`}>
                        {language === 'en' ? project.name_en : project.name_ar}
                      </h3>

                      {project.developer && (
                        <p className="text-sm text-gray-600 mb-3">
                          {language === 'en' ? 'by ' : 'من '}
                          {language === 'en' ? project.developer.name_en : project.developer.name_ar}
                        </p>
                      )}

                      <div className="flex items-center gap-2 text-gray-700 mb-3">
                        <MapPin size={16} className="text-[#1B75BB]" />
                        <span className="text-sm">{project.city}</span>
                      </div>

                      {project.unit_types && project.unit_types.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {project.unit_types.slice(0, 3).map((type, idx) => (
                            <span key={idx} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                              {type}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                        {project.starting_price ? (
                          <div>
                            <p className="text-xs text-gray-600 mb-1">
                              {language === 'en' ? 'Starting from' : 'يبدأ من'}
                            </p>
                            <p className="text-lg font-bold text-[#1B75BB]">
                              {formatPrice(project.starting_price)}
                            </p>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-600">
                            {language === 'en' ? 'Price on request' : 'السعر عند الطلب'}
                          </div>
                        )}

                        {project.delivery_date && (
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar size={16} />
                            <span>{new Date(project.delivery_date).getFullYear()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
