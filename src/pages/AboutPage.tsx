import { useEffect, useState } from 'react';
import { useLanguage } from '../LanguageContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { MapPin, Phone, Mail, Building2, Target, Eye, Award, Clock, MessageSquare } from 'lucide-react';
import { supabase } from '../lib/supabase';

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'instant' });
};

interface CompanySettings {
  about_en: string;
  about_ar: string;
  phone_primary: string;
  email_primary: string;
  address_en: string;
  address_ar: string;
  location_lat: number;
  location_lng: number;
  location_map_url: string;
  logo_url: string;
  working_hours_en: string;
  working_hours_ar: string;
}

interface ContactSettings {
  admin_phones: { number: string; label: string }[];
  sales_phones: { number: string; whatsapp: boolean; call: boolean }[];
  hr_phone: string;
  hr_whatsapp_enabled: boolean;
}

export const AboutPage = () => {
  const { language, t } = useLanguage();
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [contactSettings, setContactSettings] = useState<ContactSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    scrollToTop();
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [companyRes, contactRes] = await Promise.all([
        supabase
          .from('company_settings')
          .select('*')
          .eq('id', '00000000-0000-0000-0000-000000000001')
          .maybeSingle(),
        supabase.from('contact_settings').select('*').maybeSingle(),
      ]);

      if (companyRes.error) throw companyRes.error;
      if (contactRes.error) throw contactRes.error;

      if (companyRes.data) setSettings(companyRes.data);
      if (contactRes.data) setContactSettings(contactRes.data);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="pt-20 md:pt-24">
        <div className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              {!loading && settings?.logo_url && (
                <div className="flex justify-center mb-8">
                  <img
                    src={settings.logo_url}
                    alt="Creative Real Estate Logo"
                    className="w-32 h-32 md:w-40 md:h-40 object-contain bg-white rounded-full p-4 shadow-lg"
                  />
                </div>
              )}
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                {language === 'en' ? 'About Creative Real Estate' : 'عن كرييتف للعقارات'}
              </h1>
              <p className="text-xl text-blue-100">
                {language === 'en'
                  ? 'Your trusted partner in finding the perfect property'
                  : 'شريكك الموثوق في إيجاد العقار المثالي'}
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12 md:py-16">
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#1B75BB] border-t-transparent"></div>
              <p className="mt-4 text-gray-600">{t('loading')}</p>
            </div>
          ) : (
            <>
              <div className="max-w-4xl mx-auto mb-16">
                <div className={`bg-white rounded-2xl shadow-lg p-8 md:p-12 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  <div className={`flex items-center gap-4 mb-6 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                    {settings?.logo_url ? (
                      <img
                        src={settings.logo_url}
                        alt="Creative Real Estate Logo"
                        className="w-16 h-16 object-contain"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gradient-to-br from-[#1B75BB] to-[#155a94] rounded-full flex items-center justify-center">
                        <Building2 className="text-white no-flip" size={32} />
                      </div>
                    )}
                    <h2 className="text-3xl font-bold text-gray-900">
                      {language === 'en' ? 'Who We Are' : 'من نحن'}
                    </h2>
                  </div>
                  <div className="prose max-w-none text-gray-700 leading-relaxed text-lg">
                    {settings?.about_en || settings?.about_ar ? (
                      <p className="whitespace-pre-wrap">
                        {language === 'en' ? settings.about_en : settings.about_ar}
                      </p>
                    ) : (
                      <p>
                        {language === 'en'
                          ? 'Creative Real Estate is your premier destination for finding exceptional properties in Egypt. With years of experience in the real estate market, we specialize in connecting buyers with their dream properties, whether in the primary or resale market. Our team of dedicated professionals is committed to providing personalized service and expert guidance throughout your property journey.'
                          : 'كرييتف للعقارات هي وجهتك الأولى للعثور على عقارات استثنائية في مصر. مع سنوات من الخبرة في سوق العقارات، نحن متخصصون في ربط المشترين بعقاراتهم المثالية، سواء في السوق الابتدائي أو سوق إعادة البيع. فريقنا من المحترفين المتفانين ملتزم بتقديم خدمة شخصية وإرشاد خبير طوال رحلة عقارك.'}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8 mb-16 max-w-6xl mx-auto">
                <div className={`bg-white rounded-2xl shadow-lg p-8 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  <div className={`flex items-center gap-4 mb-6 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                    <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
                      <Target className="text-[#1B75BB] no-flip" size={28} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {language === 'en' ? 'Our Mission' : 'مهمتنا'}
                    </h3>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {language === 'en'
                      ? 'To simplify the property buying process and make real estate accessible to everyone through transparent, professional, and client-focused services.'
                      : 'تبسيط عملية شراء العقارات وجعل العقارات في متناول الجميع من خلال خدمات شفافة واحترافية تركز على العميل.'}
                  </p>
                </div>

                <div className={`bg-white rounded-2xl shadow-lg p-8 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  <div className={`flex items-center gap-4 mb-6 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                    <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
                      <Eye className="text-[#1B75BB] no-flip" size={28} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {language === 'en' ? 'Our Vision' : 'رؤيتنا'}
                    </h3>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {language === 'en'
                      ? 'To become the most trusted real estate platform in Egypt, known for integrity, innovation, and exceptional customer satisfaction.'
                      : 'أن نصبح المنصة العقارية الأكثر موثوقية في مصر، المعروفة بالنزاهة والابتكار ورضا العملاء الاستثنائي.'}
                  </p>
                </div>
              </div>

              <div className="max-w-4xl mx-auto mb-16">
                <div className={`bg-gradient-to-r from-[#1B75BB] to-[#155a94] rounded-2xl shadow-xl p-8 md:p-12 text-white ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  <div className={`flex items-center gap-4 mb-8 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                    <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                      <Award className="text-white no-flip" size={28} />
                    </div>
                    <h3 className="text-2xl font-bold">
                      {language === 'en' ? 'Why Choose Us' : 'لماذا تختارنا'}
                    </h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    {[
                      {
                        en: 'Expert Market Knowledge',
                        ar: 'خبرة في السوق'
                      },
                      {
                        en: 'Personalized Service',
                        ar: 'خدمة شخصية'
                      },
                      {
                        en: 'Transparent Pricing',
                        ar: 'أسعار شفافة'
                      },
                      {
                        en: 'After-Sales Support',
                        ar: 'دعم ما بعد البيع'
                      }
                    ].map((item, index) => (
                      <div key={index} className={`flex items-center gap-3 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                        <div className="w-2 h-2 bg-white rounded-full flex-shrink-0"></div>
                        <span className="text-lg">{language === 'en' ? item.en : item.ar}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {settings && (settings.location_lat && settings.location_lng || settings.location_map_url) && (
                <div className="max-w-6xl mx-auto mb-16">
                  <h2 className={`text-3xl font-bold text-gray-900 mb-8 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                    {language === 'en' ? 'Visit Our Office' : 'زر مكتبنا'}
                  </h2>
                  <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    {settings.location_map_url ? (
                      <iframe
                        src={settings.location_map_url}
                        width="100%"
                        height="450"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Company Location"
                      ></iframe>
                    ) : settings.location_lat && settings.location_lng ? (
                      <iframe
                        src={`https://www.google.com/maps/embed/v1/place?key=YOUR_API_KEY&q=${settings.location_lat},${settings.location_lng}`}
                        width="100%"
                        height="450"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Company Location"
                      ></iframe>
                    ) : null}
                  </div>
                </div>
              )}

              <div className="max-w-6xl mx-auto">
                <h2 className={`text-3xl font-bold text-gray-900 mb-8 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  {language === 'en' ? 'Contact Information' : 'معلومات الاتصال'}
                </h2>
                <div className="grid md:grid-cols-3 gap-6">
                  {contactSettings?.admin_phones && contactSettings.admin_phones.length > 0 && (
                    <div className={`bg-white rounded-2xl shadow-lg p-6 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      <div className={`flex items-center gap-3 mb-6 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Phone className="text-[#1B75BB] no-flip" size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {language === 'en' ? 'Administration' : 'الإدارة'}
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {contactSettings.admin_phones.map((phone, idx) => (
                          <div key={idx}>
                            <p className="text-sm text-gray-600 mb-1">{phone.label}</p>
                            <a
                              href={`tel:${phone.number}`}
                              className="text-lg font-semibold text-gray-900 hover:text-[#1B75BB] transition-colors block"
                            >
                              {phone.number}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {contactSettings?.sales_phones && contactSettings.sales_phones.length > 0 && (
                    <div className={`bg-white rounded-2xl shadow-lg p-6 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      <div className={`flex items-center gap-3 mb-6 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <MessageSquare className="text-[#1B75BB] no-flip" size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {language === 'en' ? 'Sales Department' : 'قسم المبيعات'}
                        </h3>
                      </div>
                      <div className="space-y-4">
                        {contactSettings.sales_phones.map((phone, idx) => (
                          <div key={idx}>
                            <p className="text-lg font-semibold text-gray-900 mb-2">{phone.number}</p>
                            <div className={`flex gap-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                              {phone.whatsapp && (
                                <a
                                  href={`https://wa.me/${phone.number.replace(/\D/g, '')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
                                >
                                  {language === 'en' ? 'WhatsApp' : 'واتساب'}
                                </a>
                              )}
                              {phone.call && (
                                <a
                                  href={`tel:${phone.number}`}
                                  className="px-4 py-2 bg-[#1B75BB] text-white text-sm rounded-lg hover:bg-[#155a94] transition-colors"
                                >
                                  {language === 'en' ? 'Call' : 'اتصال'}
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {contactSettings?.hr_phone && (
                    <div className={`bg-white rounded-2xl shadow-lg p-6 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      <div className={`flex items-center gap-3 mb-6 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Phone className="text-[#1B75BB] no-flip" size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {language === 'en' ? 'Human Resources' : 'الموارد البشرية'}
                        </h3>
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-gray-900 mb-3">{contactSettings.hr_phone}</p>
                        <div className={`flex gap-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                          {contactSettings.hr_whatsapp_enabled && (
                            <a
                              href={`https://wa.me/${contactSettings.hr_phone.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
                            >
                              {language === 'en' ? 'WhatsApp' : 'واتساب'}
                            </a>
                          )}
                          <a
                            href={`tel:${contactSettings.hr_phone}`}
                            className="px-4 py-2 bg-[#1B75BB] text-white text-sm rounded-lg hover:bg-[#155a94] transition-colors"
                          >
                            {language === 'en' ? 'Call' : 'اتصال'}
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-6 mt-6">
                  {settings?.email_primary && (
                    <div className={`bg-white rounded-2xl shadow-lg p-6 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      <div className={`flex items-center gap-4 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Mail className="text-[#1B75BB] no-flip" size={24} />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">
                            {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
                          </p>
                          <a href={`mailto:${settings.email_primary}`} className="text-lg font-semibold text-gray-900 hover:text-[#1B75BB] transition-colors break-all">
                            {settings.email_primary}
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {settings?.working_hours_en && settings?.working_hours_ar && (
                    <div className={`bg-white rounded-2xl shadow-lg p-6 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      <div className={`flex items-center gap-4 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Clock className="text-[#1B75BB] no-flip" size={24} />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">
                            {language === 'en' ? 'Working Hours' : 'أوقات العمل'}
                          </p>
                          <p className="text-lg font-semibold text-gray-900">
                            {language === 'en' ? settings.working_hours_en : settings.working_hours_ar}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {settings && (settings.address_en || settings.address_ar) && (
                  <div className={`bg-white rounded-2xl shadow-lg p-6 mt-6 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                    <div className={`flex items-center gap-4 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <MapPin className="text-[#1B75BB] no-flip" size={24} />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          {language === 'en' ? 'Address' : 'العنوان'}
                        </p>
                        <p className="text-lg font-semibold text-gray-900">
                          {language === 'en' ? settings.address_en || 'Cairo, Egypt' : settings.address_ar || 'القاهرة، مصر'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};
