import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { MapPin, TrendingUp, ArrowRight, Building } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';

interface Project {
  id: string;
  name_en: string;
  name_ar: string;
  city: string;
  location_en: string;
  location_ar: string;
  main_image: string;
  starting_price: number;
  min_price: number;
  max_price: number;
  unit_types: string[];
  status: string;
  developer_id: string;
  developers?: {
    name_en: string;
    name_ar: string;
    logo_url: string;
  };
}

export const FeaturedProjectsSection = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          developers:developer_id (
            name_en,
            name_ar,
            logo_url
          )
        `)
        .in('status', ['active', 'available'])
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Error loading projects:', error.message);
        setProjects([]);
      } else if (data && data.length > 0) {
        setProjects(data);
      } else {
        setProjects([]);
      }
    } catch (error) {
      console.warn('Failed to load projects:', error);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    if (price >= 1000000) {
      return `${(price / 1000000).toFixed(1)}M EGP`;
    }
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (loading || projects.length === 0) return null;

  return (
    <section className="py-10 md:py-20 bg-gradient-to-br from-blue-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-[#1B75BB] to-[#155a94] bg-clip-text text-transparent mb-3 md:mb-4">
            {language === 'en' ? 'Featured Projects' : 'مشاريع مميزة'}
          </h2>
          <p className="text-base md:text-xl text-gray-600 max-w-3xl mx-auto px-4">
            {language === 'en'
              ? 'Discover the latest primary market projects from top developers'
              : 'اكتشف أحدث مشاريع السوق الأساسي من أفضل المطورين'}
          </p>
        </div>

        <Swiper
          modules={[Navigation, Autoplay]}
          spaceBetween={30}
          slidesPerView={1}
          navigation
          autoplay={{ delay: 3500, disableOnInteraction: false }}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="projects-swiper"
        >
          {projects.map((project, index) => (
            <SwiperSlide key={project.id}>
              <div
                onClick={() => navigate(`/project/${project.id}`)}
                className="group relative bg-white rounded-2xl md:rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer border-2 border-transparent hover:border-[#1B75BB]"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="relative h-44 md:h-56 overflow-hidden">
                  <img
                    src={project.main_image || 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=600'}
                    alt={language === 'en' ? project.name_en : project.name_ar}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  <div className="absolute top-3 md:top-4 right-3 md:right-4">
                    <span className="bg-[#1B75BB] text-white px-2 md:px-4 py-1 md:py-2 rounded-full text-xs md:text-sm font-bold shadow-lg flex items-center gap-1">
                      <TrendingUp size={14} />
                      {language === 'en' ? 'New' : 'جديد'}
                    </span>
                  </div>

                  <div className="absolute bottom-3 md:bottom-4 left-3 md:left-4 right-3 md:right-4">
                    <h3 className="text-xl md:text-2xl font-bold text-white mb-1 drop-shadow-lg">
                      {language === 'en' ? project.name_en : project.name_ar}
                    </h3>
                    <div className="flex items-center gap-1 md:gap-2 text-white/90">
                      <MapPin size={14} className="md:w-4 md:h-4" />
                      <span className="text-xs md:text-sm">{project.city}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 md:p-6">
                  {project.developers && (
                    <div className="flex items-center gap-2 mb-3">
                      {project.developers.logo_url && (
                        <img
                          src={project.developers.logo_url}
                          alt={language === 'en' ? project.developers.name_en : project.developers.name_ar}
                          className="w-8 h-8 object-contain rounded"
                        />
                      )}
                      <span className="text-sm text-gray-600">
                        {language === 'en' ? project.developers.name_en : project.developers.name_ar}
                      </span>
                    </div>
                  )}

                  <div className="mb-4">
                    <div className="text-sm text-gray-500 mb-1">
                      {language === 'en' ? 'Starting from' : 'تبدأ من'}
                    </div>
                    <div className="text-2xl md:text-3xl font-bold text-[#1B75BB]">
                      {formatPrice(project.starting_price || project.min_price)}
                    </div>
                  </div>

                  {project.unit_types && project.unit_types.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.unit_types.slice(0, 3).map((type, i) => (
                        <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs">
                          {type}
                        </span>
                      ))}
                    </div>
                  )}

                  <button className="w-full bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white py-2.5 md:py-3 px-4 md:px-6 rounded-lg md:rounded-xl hover:shadow-lg transition-all text-sm md:text-base font-bold flex items-center justify-center gap-2 group-hover:gap-3 md:group-hover:gap-4">
                    <Building size={18} className="md:w-5 md:h-5" />
                    {language === 'en' ? 'View Details' : 'عرض التفاصيل'}
                    <ArrowRight size={18} className="md:w-5 md:h-5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-[#1B75BB]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="text-center mt-8 md:mt-12">
          <button
            onClick={() => navigate('/projects')}
            className="inline-flex items-center gap-3 bg-white text-[#1B75BB] border-2 border-[#1B75BB] px-8 py-4 rounded-xl font-bold text-lg hover:bg-[#1B75BB] hover:text-white transition-all shadow-lg hover:shadow-xl"
          >
            <Building size={24} />
            {language === 'en' ? 'Browse All Projects' : 'تصفح جميع المشاريع'}
            <ArrowRight size={24} />
          </button>
        </div>
      </div>
    </section>
  );
};
