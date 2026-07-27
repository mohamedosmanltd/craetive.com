import { Property } from '../types';
import { PropertyCard } from './PropertyCard';
import { useLanguage } from '../LanguageContext';

interface PropertySectionProps {
  type: 'resale' | 'primary';
  properties: Property[];
}

export const PropertySection = ({ type, properties }: PropertySectionProps) => {
  const { t } = useLanguage();

  const title = type === 'resale' ? t('resaleTitle') : t('primaryTitle');
  const description = type === 'resale' ? t('resaleDesc') : t('primaryDesc');
  const sectionId = type === 'resale' ? 'resale' : 'primary';

  return (
    <section id={sectionId} className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">{title}</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">{description}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </div>
    </section>
  );
};
