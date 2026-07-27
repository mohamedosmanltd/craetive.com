import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ResaleListing, supabase } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { MapPin, Bed, Bath, Maximize, DollarSign, ArrowRight, Key } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import { ContactButtons } from './ContactButtons';
import { useCompanySettings } from '../hooks/useCompanySettings';
import 'swiper/css';
import 'swiper/css/navigation';

export const FeaturedResaleSection = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { settings } = useCompanySettings();
  const [listings, setListings] = useState<ResaleListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadListings();
  }, []);

  const loadListings = async () => {
    try {
      const { data, error } = await supabase
        .from('resale_listings')
        .select('*')
        .eq('status', 'approved')
        .eq('is_featured', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Error loading resale listings:', error.message);
        setListings([]);
      } else if (data && data.length > 0) {
        setListings(data);
      } else {
        setListings([]);
      }
    } catch (error) {
      console.warn('Failed to load resale listings:', error);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (loading || listings.length === 0) return null;

  return (
    <section className="py-10 md:py-20 bg-gradient-to-br from-white to-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-[#C69C6D] to-[#A67C52] bg-clip-text text-transparent mb-3 md:mb-4">
            {language === 'en' ? 'Featured Resale Units' : 'وحدات ريسيل مميزة'}
          </h2>
          <p className="text-base md:text-xl text-gray-600 max-w-3xl mx-auto px-4">
            {language === 'en'
              ? 'Handpicked premium resale properties ready for immediate move-in'
              : 'وحدات ريسيل مميزة جاهزة للسكن الفوري'}
          </p>
        </div>

        <Swiper
          modules={[Navigation, Autoplay]}
          spaceBetween={30}
          slidesPerView={1}
          navigation
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="resale-swiper"
        >
          {listings.map((listing, index) => (
            <SwiperSlide key={listing.id}>
            <div
              key={listing.id}
              onClick={() => navigate(`/resale/${listing.id}`)}
              className="group relative bg-white rounded-2xl md:rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer border-2 border-transparent hover:border-[#C69C6D]"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="relative h-44 md:h-56 overflow-hidden">
                <img
                  src={listing.main_image}
                  alt={language === 'en' ? listing.title_en : listing.title_ar}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                <div className="absolute top-3 md:top-4 right-3 md:right-4">
                  <span className="bg-[#C69C6D] text-white px-2 md:px-4 py-1 md:py-2 rounded-full text-xs md:text-sm font-bold shadow-lg">
                    {language === 'en' ? 'Featured' : 'مميز'}
                  </span>
                </div>

                {listing.negotiable && (
                  <div className="absolute top-3 md:top-4 left-3 md:left-4">
                    <span className="bg-yellow-400 text-yellow-900 px-2 md:px-3 py-1 rounded-full text-xs font-bold">
                      {language === 'en' ? 'Negotiable' : 'قابل للتفاوض'}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-4 md:p-6">
                <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-[#C69C6D] transition-colors">
                  {language === 'en' ? listing.title_en : listing.title_ar}
                </h3>

                <div className="flex items-center gap-2 text-gray-700 mb-3">
                  <MapPin size={16} className="text-[#C69C6D]" />
                  <span className="text-sm">{listing.city}</span>
                </div>

                <div className="flex flex-wrap gap-3 mb-4">
                  {listing.bedrooms && (
                    <div className="flex items-center gap-1 text-gray-700 text-sm">
                      <Bed size={16} />
                      <span>{listing.bedrooms}</span>
                    </div>
                  )}
                  {listing.bathrooms && (
                    <div className="flex items-center gap-1 text-gray-700 text-sm">
                      <Bath size={16} />
                      <span>{listing.bathrooms}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-gray-700 text-sm">
                    <Maximize size={16} />
                    <span>{listing.area_sqm} m²</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                    {listing.property_type}
                  </span>
                  {listing.furnished && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-semibold">
                      {language === 'en' ? 'Furnished' : 'مفروش'}
                    </span>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-200 mb-4">
                  <div className="flex items-center gap-1 text-[#C69C6D] font-bold text-xl md:text-2xl">
                    <DollarSign size={20} />
                    {formatPrice(listing.price)}
                  </div>
                  {listing.price_per_meter && (
                    <p className="text-xs text-gray-600 mt-1">
                      {formatPrice(listing.price_per_meter)}/m²
                    </p>
                  )}
                </div>

                <div className="mb-3">
                  <button className="w-full bg-gradient-to-r from-[#C69C6D] to-[#A67C52] text-white py-2.5 md:py-3 px-4 md:px-6 rounded-lg md:rounded-xl hover:shadow-lg transition-all text-sm md:text-base font-bold flex items-center justify-center gap-2 group-hover:gap-3 md:group-hover:gap-4">
                    {language === 'en' ? 'View Details' : 'عرض التفاصيل'}
                    <ArrowRight size={18} className="md:w-5 md:h-5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>

                <ContactButtons
                  whatsappNumber={settings.whatsapp_primary}
                  phoneNumber={settings.phone_primary}
                  variant="minimal"
                />
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-[#C69C6D]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="text-center mt-8 md:mt-12">
          <button
            onClick={() => navigate('/resale')}
            className="inline-flex items-center gap-3 bg-white text-[#C69C6D] border-2 border-[#C69C6D] px-8 py-4 rounded-xl font-bold text-lg hover:bg-[#C69C6D] hover:text-white transition-all shadow-lg hover:shadow-xl"
          >
            <Key size={24} />
            {language === 'en' ? 'Browse All Resale Units' : 'تصفح جميع وحدات الريسيل'}
            <ArrowRight size={24} />
          </button>
        </div>
      </div>
    </section>
  );
};
