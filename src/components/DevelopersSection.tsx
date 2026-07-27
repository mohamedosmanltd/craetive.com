import { Building2, Award, MapPin, TrendingUp, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Developer, supabase } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import { ContactButtons } from './ContactButtons';
import { useCompanySettings } from '../hooks/useCompanySettings';
import 'swiper/css';
import 'swiper/css/navigation';

export const DevelopersSection = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { settings } = useCompanySettings();
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDevelopers();
  }, []);

  const loadDevelopers = async () => {
    try {
      const { data, error } = await supabase
        .from('developers')
        .select('*')
        .eq('featured', true)
        .order('total_projects', { ascending: false });

      if (error) {
        console.warn('Error loading developers:', error.message);
        setDevelopers([]);
      } else if (data && data.length > 0) {
        setDevelopers(data);
      } else {
        setDevelopers([]);
      }
    } catch (error) {
      console.warn('Failed to load developers:', error);
      setDevelopers([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="developers" className="py-10 md:py-20 bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-[#1B75BB] to-[#155a94] bg-clip-text text-transparent mb-3 md:mb-4">
            {language === 'en' ? 'Leading Developers' : 'أفضل المطورين'}
          </h2>
          <p className="text-base md:text-xl text-gray-600 max-w-3xl mx-auto px-4">
            {language === 'en'
              ? 'Explore projects from Egypt\'s most trusted and experienced real estate developers'
              : 'اكتشف مشاريع أكثر المطورين العقاريين ثقة وخبرة في مصر'}
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#1B75BB]"></div>
          </div>
        ) : (
          <Swiper
            modules={[Navigation, Autoplay]}
            spaceBetween={30}
            slidesPerView={1}
            navigation
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            breakpoints={{
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="developers-swiper"
          >
            {developers.map((developer, index) => (
              <SwiperSlide key={developer.id}>
              <div
                onClick={() => navigate(`/developer/${developer.id}`)}
                className="group relative bg-white rounded-2xl md:rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer border-2 border-transparent hover:border-[#1B75BB]"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute top-3 md:top-4 right-3 md:right-4 z-10">
                  <div className="bg-[#1B75BB] text-white px-2 md:px-4 py-1 md:py-2 rounded-full text-xs md:text-sm font-bold shadow-lg">
                    {developer.years_experience}+ {language === 'en' ? 'Years' : 'سنة'}
                  </div>
                </div>

                <div className="relative h-44 md:h-56 bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 overflow-hidden">
                  <img
                    src={developer.logo_url || 'https://images.pexels.com/photos/280222/pexels-photo-280222.jpeg?auto=compress&cs=tinysrgb&w=600'}
                    alt={language === 'en' ? developer.name_en : developer.name_ar}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  <div className="absolute bottom-3 md:bottom-4 left-3 md:left-4 right-3 md:right-4">
                    <h3 className="text-xl md:text-3xl font-bold text-white mb-1 drop-shadow-lg">
                      {language === 'en' ? developer.name_en : developer.name_ar}
                    </h3>
                    {developer.headquarters && (
                      <div className="flex items-center gap-1 md:gap-2 text-white/90">
                        <MapPin size={14} className="md:w-4 md:h-4" />
                        <span className="text-xs md:text-sm">{developer.headquarters}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 md:p-6">
                  <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6 line-clamp-2 min-h-[2.5rem] md:min-h-[3rem] leading-relaxed">
                    {language === 'en' ? developer.description_en : developer.description_ar}
                  </p>

                  <div className="grid grid-cols-3 gap-2 md:gap-3 mb-4 md:mb-6">
                    <div className="text-center p-2 md:p-3 bg-blue-50 rounded-lg md:rounded-xl">
                      <Building2 className="mx-auto mb-1 md:mb-2 text-[#1B75BB]" size={20} />
                      <p className="text-lg md:text-2xl font-bold text-gray-800">{developer.total_projects || 0}</p>
                      <p className="text-[10px] md:text-xs text-gray-600">{language === 'en' ? 'Projects' : 'مشاريع'}</p>
                    </div>

                    <div className="text-center p-2 md:p-3 bg-green-50 rounded-lg md:rounded-xl">
                      <Award className="mx-auto mb-1 md:mb-2 text-green-600" size={20} />
                      <p className="text-lg md:text-2xl font-bold text-gray-800">{developer.delivered_projects || 0}</p>
                      <p className="text-[10px] md:text-xs text-gray-600">{language === 'en' ? 'Delivered' : 'مسلم'}</p>
                    </div>

                    <div className="text-center p-2 md:p-3 bg-orange-50 rounded-lg md:rounded-xl">
                      <TrendingUp className="mx-auto mb-1 md:mb-2 text-orange-600" size={20} />
                      <p className="text-lg md:text-2xl font-bold text-gray-800">{developer.ongoing_projects || 0}</p>
                      <p className="text-[10px] md:text-xs text-gray-600">{language === 'en' ? 'Ongoing' : 'جاري'}</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <button className="w-full bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white py-2.5 md:py-3 px-4 md:px-6 rounded-lg md:rounded-xl hover:shadow-lg transition-all text-sm md:text-base font-bold flex items-center justify-center gap-2 group-hover:gap-3 md:group-hover:gap-4">
                      {language === 'en' ? 'Explore Projects' : 'استكشف المشاريع'}
                      <ArrowRight size={18} className="md:w-5 md:h-5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>

                  <ContactButtons
                    whatsappNumber={settings.whatsapp_primary}
                    phoneNumber={settings.phone_primary}
                    variant="minimal"
                  />
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-[#1B75BB]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  );
};
