import { Search, SlidersHorizontal, MapPin, DollarSign, Bed, Home } from 'lucide-react';
import { useState } from 'react';
import { FilterOptions } from '../types';
import { useLanguage } from '../LanguageContext';

interface FiltersBarProps {
  onFilterChange: (filters: FilterOptions) => void;
}

export const FiltersBar = ({ onFilterChange }: FiltersBarProps) => {
  const { language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    type: 'all',
    city: '',
    minPrice: undefined,
    maxPrice: undefined,
    bedrooms: undefined,
    unitType: '',
  });

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const cities = [
    { value: '', label: language === 'en' ? 'All Cities' : 'كل المدن' },
    { value: 'Cairo', label: language === 'en' ? 'Cairo' : 'القاهرة' },
    { value: 'Giza', label: language === 'en' ? 'Giza' : 'الجيزة' },
    { value: 'Alexandria', label: language === 'en' ? 'Alexandria' : 'الإسكندرية' },
    { value: 'North Coast', label: language === 'en' ? 'North Coast' : 'الساحل الشمالي' },
    { value: 'Red Sea', label: language === 'en' ? 'Red Sea' : 'البحر الأحمر' },
    { value: 'New Alamein', label: language === 'en' ? 'New Alamein' : 'العلمين الجديدة' },
  ];

  const unitTypes = [
    { value: '', label: language === 'en' ? 'All Types' : 'كل الأنواع' },
    { value: 'apartment', label: language === 'en' ? 'Apartment' : 'شقة' },
    { value: 'villa', label: language === 'en' ? 'Villa' : 'فيلا' },
    { value: 'duplex', label: language === 'en' ? 'Duplex' : 'دوبلكس' },
    { value: 'penthouse', label: language === 'en' ? 'Penthouse' : 'بنتهاوس' },
    { value: 'studio', label: language === 'en' ? 'Studio' : 'استوديو' },
    { value: 'townhouse', label: language === 'en' ? 'Townhouse' : 'تاون هاوس' },
  ];

  return (
    <div className="bg-white shadow-lg rounded-2xl p-6 mb-8">
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder={language === 'en' ? 'Search projects...' : 'ابحث عن المشاريع...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#1B75BB] transition-colors"
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-6 py-3 bg-[#1B75BB] text-white rounded-lg hover:bg-[#155a94] transition-colors font-medium whitespace-nowrap"
        >
          <SlidersHorizontal size={20} />
          {language === 'en' ? 'Filters' : 'الفلاتر'}
        </button>
      </div>

      {showFilters && (
        <div className="mt-6 pt-6 border-t border-gray-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Home size={16} className="text-[#1B75BB]" />
              {language === 'en' ? 'Property Type' : 'نوع العقار'}
            </label>
            <select
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#1B75BB] transition-colors"
            >
              <option value="all">{language === 'en' ? 'All' : 'الكل'}</option>
              <option value="primary">{language === 'en' ? 'Primary' : 'جديد'}</option>
              <option value="resale">{language === 'en' ? 'Resale' : 'إعادة بيع'}</option>
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <MapPin size={16} className="text-[#1B75BB]" />
              {language === 'en' ? 'City' : 'المدينة'}
            </label>
            <select
              value={filters.city}
              onChange={(e) => handleFilterChange('city', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#1B75BB] transition-colors"
            >
              {cities.map((city) => (
                <option key={city.value} value={city.value}>{city.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Home size={16} className="text-[#1B75BB]" />
              {language === 'en' ? 'Unit Type' : 'نوع الوحدة'}
            </label>
            <select
              value={filters.unitType}
              onChange={(e) => handleFilterChange('unitType', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#1B75BB] transition-colors"
            >
              {unitTypes.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <DollarSign size={16} className="text-[#1B75BB]" />
              {language === 'en' ? 'Min Price (EGP)' : 'أقل سعر (جنيه)'}
            </label>
            <input
              type="number"
              placeholder="0"
              value={filters.minPrice || ''}
              onChange={(e) => handleFilterChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#1B75BB] transition-colors"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <DollarSign size={16} className="text-[#1B75BB]" />
              {language === 'en' ? 'Max Price (EGP)' : 'أعلى سعر (جنيه)'}
            </label>
            <input
              type="number"
              placeholder="∞"
              value={filters.maxPrice || ''}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#1B75BB] transition-colors"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Bed size={16} className="text-[#1B75BB]" />
              {language === 'en' ? 'Bedrooms' : 'غرف النوم'}
            </label>
            <select
              value={filters.bedrooms || ''}
              onChange={(e) => handleFilterChange('bedrooms', e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#1B75BB] transition-colors"
            >
              <option value="">{language === 'en' ? 'Any' : 'أي'}</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5+</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
};
