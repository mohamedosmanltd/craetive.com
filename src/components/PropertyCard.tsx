import { Bed, Bath, Maximize } from 'lucide-react';
import { Property } from '../types';
import { useLanguage } from '../LanguageContext';
import { ContactButtons } from './ContactButtons';
import { useCompanySettings } from '../hooks/useCompanySettings';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard = ({ property }: PropertyCardProps) => {
  const { language, t } = useLanguage();
  const { settings } = useCompanySettings();

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow duration-300">
      <div className="relative h-64 overflow-hidden">
        <img
          src={property.image}
          alt={language === 'en' ? property.title : property.titleAr}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-4 right-4 bg-[#1B75BB] text-white px-4 py-2 rounded-lg font-bold">
          {property.price}
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">
          {language === 'en' ? property.title : property.titleAr}
        </h3>
        <p className="text-gray-600 mb-4">
          {language === 'en' ? property.location : property.locationAr}
        </p>

        <div className="flex items-center justify-between mb-6 text-gray-700">
          <div className="flex items-center gap-2">
            <Bed size={20} className="text-[#1B75BB]" />
            <span>{property.bedrooms} {t('bedrooms')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Bath size={20} className="text-[#1B75BB]" />
            <span>{property.bathrooms} {t('bathrooms')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Maximize size={20} className="text-[#1B75BB]" />
            <span>{property.area} {t('area')}</span>
          </div>
        </div>

        <ContactButtons
          whatsappNumber={settings.whatsapp_primary}
          phoneNumber={settings.phone_primary}
          variant="default"
        />
      </div>
    </div>
  );
};
