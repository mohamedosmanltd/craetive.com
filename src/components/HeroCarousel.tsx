import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { supabase } from '../lib/supabase';

interface Slide {
  image: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  type: 'project' | 'developer' | 'resale';
  id?: string;
}

export const HeroCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { language, t } = useLanguage();
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const loadAllData = async () => {
    try {
      const [projectsRes, developersRes, resaleRes] = await Promise.all([
        supabase.from('projects').select('id, name_en, name_ar, description_en, description_ar, main_image').eq('featured', true).limit(10),
        supabase.from('developers').select('id, name_en, name_ar, description_en, description_ar, logo_url, cover_image').eq('featured', true).limit(10),
        supabase.from('resale_properties').select('id, title_en, title_ar, description_en, description_ar, images').eq('featured', true).limit(10),
      ]);

      const allSlides: Slide[] = [];

      if (projectsRes.data) {
        projectsRes.data.forEach((project) => {
          allSlides.push({
            id: project.id,
            type: 'project',
            image: project.main_image || 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1920&dpr=2',
            titleEn: project.name_en,
            titleAr: project.name_ar,
            descEn: project.description_en?.substring(0, 100) + '...' || 'Explore this amazing project',
            descAr: project.description_ar?.substring(0, 100) + '...' || 'استكشف هذا المشروع الرائع',
          });
        });
      }

      if (developersRes.data) {
        developersRes.data.forEach((developer) => {
          allSlides.push({
            id: developer.id,
            type: 'developer',
            image: developer.cover_image || developer.logo_url || 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1920&dpr=2',
            titleEn: developer.name_en,
            titleAr: developer.name_ar,
            descEn: developer.description_en?.substring(0, 100) + '...' || 'Discover projects by this developer',
            descAr: developer.description_ar?.substring(0, 100) + '...' || 'اكتشف مشاريع هذا المطور',
          });
        });
      }

      if (resaleRes.data) {
        resaleRes.data.forEach((resale) => {
          allSlides.push({
            id: resale.id,
            type: 'resale',
            image: (resale.images && resale.images[0]) || 'https://images.pexels.com/photos/2079234/pexels-photo-2079234.jpeg?auto=compress&cs=tinysrgb&w=1920&dpr=2',
            titleEn: resale.title_en,
            titleAr: resale.title_ar,
            descEn: resale.description_en?.substring(0, 100) + '...' || 'Find your dream property',
            descAr: resale.description_ar?.substring(0, 100) + '...' || 'اعثر على عقارك المثالي',
          });
        });
      }

      const shuffled = allSlides.sort(() => Math.random() - 0.5);
      setSlides(shuffled);
    } catch (error) {
      console.error('Error loading carousel data:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  if (loading) {
    return (
      <section id="home" className="relative h-[60vh] md:h-screen mt-16 md:mt-20 bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#1B75BB]"></div>
        </div>
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section id="home" className="relative h-[60vh] md:h-screen mt-16 md:mt-20 bg-gradient-to-br from-[#1B75BB] to-[#155a94]">
        <div className="relative h-full flex items-center justify-center text-center">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-3 md:mb-6">
              {t('welcome')}
            </h1>
            <p className="text-xl sm:text-2xl md:text-3xl text-white">
              {language === 'en' ? 'Discover Your Dream Property' : 'اكتشف عقارك المثالي'}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="home" className="relative h-[60vh] md:h-screen mt-16 md:mt-20">
      <div className="absolute inset-0">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={slide.image}
              alt={language === 'en' ? slide.titleEn : slide.titleAr}
              className="w-full h-full object-cover"
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'auto'}
            />
            <div className="absolute inset-0 bg-black bg-opacity-40" />
          </div>
        ))}
      </div>

      <div className="relative h-full flex items-center justify-center text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-3 md:mb-6 animate-fade-in">
            {t('welcome')}
          </h1>
          <p className="text-xl sm:text-2xl md:text-3xl text-white mb-2 md:mb-4 animate-fade-in">
            {language === 'en' ? slides[currentSlide].titleEn : slides[currentSlide].titleAr}
          </p>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-white max-w-2xl mx-auto animate-fade-in px-4">
            {language === 'en' ? slides[currentSlide].descEn : slides[currentSlide].descAr}
          </p>
        </div>
      </div>

      <button
        onClick={prevSlide}
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-30 hover:bg-opacity-50 text-white p-2 md:p-3 rounded-full transition-all"
        aria-label="Previous slide"
      >
        <ChevronLeft size={24} className="md:w-8 md:h-8" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-30 hover:bg-opacity-50 text-white p-2 md:p-3 rounded-full transition-all"
        aria-label="Next slide"
      >
        <ChevronRight size={24} className="md:w-8 md:h-8" />
      </button>

    </section>
  );
};
