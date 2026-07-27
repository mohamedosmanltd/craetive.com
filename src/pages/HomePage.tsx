import { useEffect } from 'react';
import { HeroCarousel } from '../components/HeroCarousel';
import { StatsSection } from '../components/StatsSection';
import { DevelopersSection } from '../components/DevelopersSection';
import { FeaturedProjectsSection } from '../components/FeaturedProjectsSection';
import { FeaturedResaleSection } from '../components/FeaturedResaleSection';
import { ContactForm } from '../components/ContactForm';
import { useLanguage } from '../LanguageContext';
import { SEOHead, generateRealEstateKeywords, generateOrganizationSchema, generateWebSiteSchema } from '../components/SEOHead';

export const HomePage = () => {
  const { language } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const allKeywords = [
    generateRealEstateKeywords('primary'),
    generateRealEstateKeywords('resale'),
    generateRealEstateKeywords('commercial'),
    generateRealEstateKeywords('rental'),
  ].join(', ');

  return (
    <div>
      <SEOHead
        title={language === 'en'
          ? 'Creative Real Estate - Properties for Sale & Rent in Egypt | Primary Market, Resale, Commercial'
          : 'كرييتف للعقارات - عقارات للبيع والإيجار في مصر | مطورين، ريسيل، تجاري'}
        description={language === 'en'
          ? 'Leading real estate company in Egypt. Find apartments, villas, commercial units for sale or rent. Browse primary market projects from top developers, resale properties, and rental listings in New Cairo, 6th October, New Capital, and all Egypt.'
          : 'شركة عقارات رائدة في مصر. اعثر على شقق، فيلات، وحدات تجارية للبيع أو الإيجار. تصفح مشاريع المطورين، عقارات ريسيل، والإيجارات في القاهرة الجديدة، السادس من أكتوبر، العاصمة الإدارية، وجميع أنحاء مصر.'}
        keywords={allKeywords}
        structuredData={[generateOrganizationSchema(), generateWebSiteSchema()]}
        canonical="https://creativerealestateltd.com/"
      />
      <HeroCarousel />

      <section className="py-8 md:py-12 bg-gradient-to-br from-blue-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 md:mb-4">
            {language === 'en' ? 'Primary Market' : 'السوق الأساسي'}
          </h2>
          <p className="text-base md:text-lg text-gray-600 max-w-3xl mx-auto px-4">
            {language === 'en'
              ? 'Explore projects from Egypts most trusted and experienced real estate developers'
              : 'استكشف المشاريع من أكثر مطوري العقارات ثقة وخبرة في مصر'}
          </p>
        </div>
      </section>

      <StatsSection />
      <DevelopersSection />
      <FeaturedProjectsSection />
      <FeaturedResaleSection />

      <section className="py-16 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <ContactForm />
        </div>
      </section>
    </div>
  );
};
