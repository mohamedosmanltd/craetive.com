import { MapPin, Calendar, TrendingUp, Building2, Eye } from 'lucide-react';
import { Project } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { ContactButtons } from './ContactButtons';
import { useCompanySettings } from '../hooks/useCompanySettings';

interface ProjectCardProps {
  project: Project;
  onViewDetails: (project: Project) => void;
}

export const ProjectCard = ({ project, onViewDetails }: ProjectCardProps) => {
  const { language } = useLanguage();
  const { settings } = useCompanySettings();

  const formatPrice = (price?: number) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('en-US').format(price) + ' EGP';
  };

  const statusColors = {
    active: 'bg-green-500',
    sold_out: 'bg-red-500',
    coming_soon: 'bg-blue-500',
  };

  const statusLabels = {
    active: language === 'en' ? 'Available' : 'متاح',
    sold_out: language === 'en' ? 'Sold Out' : 'بيعت كلها',
    coming_soon: language === 'en' ? 'Coming Soon' : 'قريباً',
  };

  return (
    <div className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
      <div className="relative h-72 overflow-hidden">
        <img
          src={project.main_image || 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=800'}
          alt={language === 'en' ? project.name_en : project.name_ar}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
          <span className={`${statusColors[project.status]} text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg`}>
            {statusLabels[project.status]}
          </span>
          {project.featured && (
            <span className="bg-yellow-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
              {language === 'en' ? 'Featured' : 'مميز'}
            </span>
          )}
        </div>

        <button
          onClick={() => onViewDetails(project)}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#1B75BB] text-white px-6 py-3 rounded-full font-bold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 flex items-center gap-2 shadow-xl hover:bg-[#155a94]"
        >
          <Eye size={20} />
          {language === 'en' ? 'View Details' : 'عرض التفاصيل'}
        </button>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-2xl font-bold text-gray-800 group-hover:text-[#1B75BB] transition-colors">
            {language === 'en' ? project.name_en : project.name_ar}
          </h3>
          {project.type === 'primary' && (
            <span className="bg-[#1B75BB] text-white px-3 py-1 rounded-lg text-xs font-bold">
              {language === 'en' ? 'NEW' : 'جديد'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-gray-600 mb-4">
          <MapPin size={18} className="text-[#1B75BB]" />
          <span>{language === 'en' ? project.location_en : project.location_ar}</span>
        </div>

        <p className="text-gray-600 mb-4 line-clamp-2 min-h-[3rem]">
          {language === 'en' ? project.description_en : project.description_ar}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Building2 size={18} className="text-[#1B75BB]" />
            <div>
              <p className="text-xs text-gray-500">{language === 'en' ? 'Total Units' : 'إجمالي الوحدات'}</p>
              <p className="font-bold text-gray-800">{project.total_units}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-green-600" />
            <div>
              <p className="text-xs text-gray-500">{language === 'en' ? 'Available' : 'متاح'}</p>
              <p className="font-bold text-green-600">{project.available_units}</p>
            </div>
          </div>
        </div>

        {project.delivery_date && (
          <div className="flex items-center gap-2 text-gray-600 mb-4">
            <Calendar size={18} className="text-[#1B75BB]" />
            <span className="text-sm">
              {language === 'en' ? 'Delivery: ' : 'التسليم: '}
              {new Date(project.delivery_date).toLocaleDateString(language === 'en' ? 'en-US' : 'ar-EG', {
                year: 'numeric',
                month: 'long'
              })}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">
              {language === 'en' ? 'Starting from' : 'يبدأ من'}
            </p>
            <p className="text-2xl font-bold text-[#1B75BB]">
              {formatPrice(project.min_price)}
            </p>
          </div>
          {project.developer && (
            <div className="text-right">
              <p className="text-xs text-gray-500 mb-1">
                {language === 'en' ? 'Developer' : 'المطور'}
              </p>
              <p className="font-medium text-gray-700 text-sm">
                {language === 'en' ? project.developer.name_en : project.developer.name_ar}
              </p>
            </div>
          )}
        </div>

        <ContactButtons
          whatsappNumber={settings.whatsapp_primary}
          phoneNumber={settings.phone_primary}
          variant="minimal"
        />
      </div>
    </div>
  );
};
