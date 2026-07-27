import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase, ResaleListing } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { SEOHead, generatePropertyStructuredData } from '../components/SEOHead';
import {
  MapPin,
  Bed,
  Bath,
  Maximize,
  ArrowLeft,
  Phone,
  Mail,
  MessageCircle,
  Eye,
  Building,
  Home,
  Check,
  Share2,
  Heart,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export const ResaleDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [listing, setListing] = useState<ResaleListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) {
      loadListing();
      incrementViews();
    }
  }, [id]);


  const loadListing = async () => {
    try {
      const { data, error } = await supabase
        .from('resale_listings')
        .select(`
          *,
          area:areas(*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setListing(data);
    } catch (error) {
      console.error('Error loading listing:', error);
    } finally {
      setLoading(false);
    }
  };

  const incrementViews = async () => {
    try {
      await supabase.rpc('increment_resale_views', { listing_id: id });
    } catch (error) {
      console.error('Error incrementing views:', error);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US').format(price);
  };

  const getPropertyTypeLabel = (type: string) => {
    const types: Record<string, { en: string; ar: string }> = {
      apartment: { en: 'Apartment', ar: 'شقة' },
      villa: { en: 'Villa', ar: 'فيلا' },
      townhouse: { en: 'Townhouse', ar: 'تاون هاوس' },
      penthouse: { en: 'Penthouse', ar: 'بنتهاوس' },
      duplex: { en: 'Duplex', ar: 'دوبلكس' },
      studio: { en: 'Studio', ar: 'استوديو' },
      office: { en: 'Office', ar: 'مكتب' },
      shop: { en: 'Shop', ar: 'محل' },
      warehouse: { en: 'Warehouse', ar: 'مخزن' },
      building: { en: 'Building', ar: 'مبنى' },
      land: { en: 'Land', ar: 'أرض' }
    };
    return language === 'en' ? types[type]?.en : types[type]?.ar;
  };

  const getFinishingLabel = (finishing?: string) => {
    if (!finishing) return null;
    const types: Record<string, { en: string; ar: string }> = {
      finished: { en: 'Finished', ar: 'تشطيب كامل' },
      semi_finished: { en: 'Semi-Finished', ar: 'نصف تشطيب' },
      unfinished: { en: 'Unfinished', ar: 'بدون تشطيب' },
      luxury: { en: 'Luxury', ar: 'تشطيب فاخر' },
      core_and_shell: { en: 'Core & Shell', ar: 'عظم' }
    };
    return language === 'en' ? types[finishing]?.en : types[finishing]?.ar;
  };

  const handleWhatsApp = () => {
    const phone = listing?.owner_whatsapp || listing?.owner_phone;
    const message = language === 'en'
      ? `Hi, I'm interested in your property: ${listing?.title_en}`
      : `مرحباً، أنا مهتم بالعقار: ${listing?.title_ar}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleCall = () => {
    window.location.href = `tel:${listing?.owner_phone}`;
  };

  const handleEmail = () => {
    if (listing?.owner_email) {
      const subject = language === 'en'
        ? `Inquiry about: ${listing.title_en}`
        : `استفسار عن: ${listing.title_ar}`;
      window.location.href = `mailto:${listing.owner_email}?subject=${encodeURIComponent(subject)}`;
    }
  };

  const nextImage = () => {
    if (listing?.images && selectedImageIndex < listing.images.length) {
      setSelectedImageIndex(selectedImageIndex + 1);
    }
  };

  const prevImage = () => {
    if (selectedImageIndex > 0) {
      setSelectedImageIndex(selectedImageIndex - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-16 h-16 border-4 border-[#1B75BB] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            {language === 'en' ? 'Property not found' : 'العقار غير موجود'}
          </h2>
          <button
            onClick={() => navigate('/resale')}
            className="text-[#1B75BB] hover:underline"
          >
            {language === 'en' ? 'Back to listings' : 'العودة للقوائم'}
          </button>
        </div>
      </div>
    );
  }

  const allImages = [listing.main_image, ...(listing.images || [])];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/resale')}
            className="flex items-center gap-2 text-gray-600 hover:text-[#1B75BB] transition-colors"
          >
            <ArrowLeft size={20} />
            <span>{language === 'en' ? 'Back to listings' : 'العودة للقوائم'}</span>
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="relative h-[500px]">
            <img
              src={allImages[selectedImageIndex]}
              alt={language === 'en' ? listing.title_en : listing.title_ar}
              className="w-full h-full object-contain"
            />

            {allImages.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  disabled={selectedImageIndex === 0}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 p-3 rounded-full hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft size={24} className="text-gray-800" />
                </button>
                <button
                  onClick={nextImage}
                  disabled={selectedImageIndex === allImages.length - 1}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 p-3 rounded-full hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight size={24} className="text-gray-800" />
                </button>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-full">
                  {selectedImageIndex + 1} / {allImages.length}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {allImages.length > 1 && (
            <div className="bg-gray-900 p-4">
              <div className="flex gap-2 overflow-x-auto">
                {allImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImageIndex === index
                        ? 'border-[#1B75BB] scale-105'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title and Price */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    {language === 'en' ? listing.title_en : listing.title_ar}
                  </h1>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin size={20} className="text-[#1B75BB]" />
                    <span>
                      {language === 'en'
                        ? `${listing.area_en}, ${listing.city}`
                        : `${listing.area_ar}، ${listing.city}`}
                    </span>
                  </div>
                  {listing.compound_name_en && (
                    <div className="flex items-center gap-2 text-gray-600 mt-1">
                      <Building size={20} className="text-[#1B75BB]" />
                      <span>
                        {language === 'en' ? listing.compound_name_en : listing.compound_name_ar}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Heart size={24} className="text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Share2 size={24} className="text-gray-600" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-b">
                <div className="text-3xl font-bold text-[#1B75BB]">
                  {formatPrice(listing.price)} {language === 'en' ? 'EGP' : 'جنيه'}
                  {listing.sale_type === 'rent' && (
                    <span className="text-lg text-gray-600">
                      {language === 'en' ? '/month' : '/شهرياً'}
                    </span>
                  )}
                </div>
                {listing.negotiable && (
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    {language === 'en' ? 'Negotiable' : 'قابل للتفاوض'}
                  </span>
                )}
              </div>

              {listing.price_per_meter && (
                <div className="mt-4 text-gray-600">
                  {language === 'en' ? 'Price per m²:' : 'السعر للمتر:'} {formatPrice(listing.price_per_meter)} {language === 'en' ? 'EGP' : 'جنيه'}
                </div>
              )}
            </div>

            {/* Key Features */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                {language === 'en' ? 'Property Details' : 'تفاصيل العقار'}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <Home size={32} className="text-[#1B75BB] mb-2" />
                  <span className="text-sm text-gray-600 mb-1">
                    {language === 'en' ? 'Type' : 'النوع'}
                  </span>
                  <span className="font-bold text-gray-800">
                    {getPropertyTypeLabel(listing.property_type)}
                  </span>
                </div>

                {listing.bedrooms && (
                  <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                    <Bed size={32} className="text-[#1B75BB] mb-2" />
                    <span className="text-sm text-gray-600 mb-1">
                      {language === 'en' ? 'Bedrooms' : 'غرف النوم'}
                    </span>
                    <span className="font-bold text-gray-800">{listing.bedrooms}</span>
                  </div>
                )}

                {listing.bathrooms && (
                  <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                    <Bath size={32} className="text-[#1B75BB] mb-2" />
                    <span className="text-sm text-gray-600 mb-1">
                      {language === 'en' ? 'Bathrooms' : 'الحمامات'}
                    </span>
                    <span className="font-bold text-gray-800">{listing.bathrooms}</span>
                  </div>
                )}

                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <Maximize size={32} className="text-[#1B75BB] mb-2" />
                  <span className="text-sm text-gray-600 mb-1">
                    {language === 'en' ? 'Area' : 'المساحة'}
                  </span>
                  <span className="font-bold text-gray-800">{listing.area_sqm} m²</span>
                </div>

                {listing.finishing && (
                  <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                    <Building size={32} className="text-[#1B75BB] mb-2" />
                    <span className="text-sm text-gray-600 mb-1">
                      {language === 'en' ? 'Finishing' : 'التشطيب'}
                    </span>
                    <span className="font-bold text-gray-800">
                      {getFinishingLabel(listing.finishing)}
                    </span>
                  </div>
                )}

                {listing.floor && (
                  <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                    <Building size={32} className="text-[#1B75BB] mb-2" />
                    <span className="text-sm text-gray-600 mb-1">
                      {language === 'en' ? 'Floor' : 'الدور'}
                    </span>
                    <span className="font-bold text-gray-800">{listing.floor}</span>
                  </div>
                )}

                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <Eye size={32} className="text-[#1B75BB] mb-2" />
                  <span className="text-sm text-gray-600 mb-1">
                    {language === 'en' ? 'Views' : 'المشاهدات'}
                  </span>
                  <span className="font-bold text-gray-800">{listing.views_count}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                {language === 'en' ? 'Description' : 'الوصف'}
              </h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {language === 'en' ? listing.description_en : listing.description_ar}
              </p>
            </div>

            {/* Features */}
            {listing.features_en && listing.features_en.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  {language === 'en' ? 'Features' : 'المميزات'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(language === 'en' ? listing.features_en : listing.features_ar || listing.features_en)?.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check size={20} className="text-green-500 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payment Terms */}
            {listing.payment_terms_en && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  {language === 'en' ? 'Payment Terms' : 'شروط الدفع'}
                </h2>
                <p className="text-gray-700">
                  {language === 'en' ? listing.payment_terms_en : listing.payment_terms_ar}
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 space-y-6">
              {/* Contact Card */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  {language === 'en' ? 'Contact Owner' : 'اتصل بالمالك'}
                </h3>

                <div className="space-y-3">
                  <button
                    onClick={handleWhatsApp}
                    className="w-full flex items-center justify-center gap-3 bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 transition-colors font-medium"
                  >
                    <MessageCircle size={20} />
                    <span>{language === 'en' ? 'WhatsApp' : 'واتساب'}</span>
                  </button>

                  <button
                    onClick={handleCall}
                    className="w-full flex items-center justify-center gap-3 bg-[#1B75BB] text-white py-3 rounded-lg hover:bg-[#155a94] transition-colors font-medium"
                  >
                    <Phone size={20} />
                    <span>{language === 'en' ? 'Call' : 'اتصل'}</span>
                  </button>

                  {listing.owner_email && (
                    <button
                      onClick={handleEmail}
                      className="w-full flex items-center justify-center gap-3 bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900 transition-colors font-medium"
                    >
                      <Mail size={20} />
                      <span>{language === 'en' ? 'Email' : 'بريد إلكتروني'}</span>
                    </button>
                  )}
                </div>

                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm text-gray-600 mb-2">
                    {language === 'en' ? 'Owner:' : 'المالك:'}
                  </p>
                  <p className="font-bold text-gray-800">{listing.owner_name}</p>
                </div>
              </div>

              {/* Additional Info */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  {language === 'en' ? 'Listing Info' : 'معلومات الإعلان'}
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {language === 'en' ? 'Listed:' : 'تاريخ النشر:'}
                    </span>
                    <span className="font-medium text-gray-800">
                      {new Date(listing.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'ar-EG')}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {language === 'en' ? 'Type:' : 'النوع:'}
                    </span>
                    <span className="font-medium text-gray-800">
                      {listing.sale_type === 'sale'
                        ? (language === 'en' ? 'For Sale' : 'للبيع')
                        : (language === 'en' ? 'For Rent' : 'للإيجار')}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {language === 'en' ? 'Category:' : 'الفئة:'}
                    </span>
                    <span className="font-medium text-gray-800">
                      {listing.property_category === 'residential'
                        ? (language === 'en' ? 'Residential' : 'سكني')
                        : (language === 'en' ? 'Commercial' : 'تجاري')}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {language === 'en' ? 'Furnished:' : 'مفروش:'}
                    </span>
                    <span className="font-medium text-gray-800">
                      {listing.furnished
                        ? (language === 'en' ? 'Yes' : 'نعم')
                        : (language === 'en' ? 'No' : 'لا')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
