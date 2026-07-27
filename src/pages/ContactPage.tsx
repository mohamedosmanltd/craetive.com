import { useState, useEffect } from 'react';
import { useLanguage } from '../LanguageContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Phone, Mail, MapPin, Clock, MessageSquare } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ContactSettings {
  admin_phones: { number: string; label: string }[];
  sales_phones: { number: string; whatsapp: boolean; call: boolean }[];
  hr_phone: string;
  hr_whatsapp_enabled: boolean;
}

interface CompanySettings {
  address_en: string;
  address_ar: string;
  location_lat: string;
  location_lng: string;
  location_map_url: string;
  working_hours_en: string;
  working_hours_ar: string;
}

export default function ContactPage() {
  const { language } = useLanguage();
  const [contactSettings, setContactSettings] = useState<ContactSettings | null>(null);
  const [companySettings, setCompanySettings] = useState<CompanySettings | null>(null);
  const [activeTab, setActiveTab] = useState<'inquiry' | 'career'>('inquiry');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const [contactRes, companyRes] = await Promise.all([
        supabase.from('contact_settings').select('*').maybeSingle(),
        supabase.from('company_settings').select('*').maybeSingle(),
      ]);

      if (contactRes.error) throw contactRes.error;
      if (companyRes.error) throw companyRes.error;

      if (contactRes.data) setContactSettings(contactRes.data);
      if (companyRes.data) setCompanySettings(companyRes.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const content = {
    en: {
      pageTitle: 'Contact Us',
      pageSubtitle: 'Get in touch with our team',
      inquiryTab: 'General Inquiry',
      careerTab: 'Career Opportunities',
      adminTitle: 'Administration',
      salesTitle: 'Sales Department',
      hrTitle: 'Human Resources',
      whatsapp: 'WhatsApp',
      call: 'Call',
      location: 'Our Location',
      workingHours: 'Working Hours',
    },
    ar: {
      pageTitle: 'تواصل معنا',
      pageSubtitle: 'تواصل مع فريقنا',
      inquiryTab: 'استفسار عام',
      careerTab: 'فرص عمل',
      adminTitle: 'الإدارة',
      salesTitle: 'قسم المبيعات',
      hrTitle: 'الموارد البشرية',
      whatsapp: 'واتساب',
      call: 'اتصال',
      location: 'موقعنا',
      workingHours: 'أوقات العمل',
    },
  };

  const t = content[language];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Header />

      <div className="pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">{t.pageTitle}</h1>
            <p className="text-xl text-gray-600">{t.pageSubtitle}</p>
          </div>

          <div className="flex justify-center gap-4 mb-12">
            <button
              onClick={() => setActiveTab('inquiry')}
              className={`px-8 py-3 rounded-xl font-semibold transition-all ${
                activeTab === 'inquiry'
                  ? 'bg-[#1B75BB] text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {t.inquiryTab}
            </button>
            <button
              onClick={() => setActiveTab('career')}
              className={`px-8 py-3 rounded-xl font-semibold transition-all ${
                activeTab === 'career'
                  ? 'bg-[#1B75BB] text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {t.careerTab}
            </button>
          </div>

          {activeTab === 'inquiry' && (
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl shadow-xl p-8 space-y-8">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-blue-100 p-3 rounded-xl">
                      <Phone className="text-[#1B75BB]" size={24} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">{t.adminTitle}</h2>
                  </div>
                  <div className="space-y-2 ml-14">
                    {contactSettings?.admin_phones.map((phone, idx) => (
                      <a
                        key={idx}
                        href={`tel:${phone.number}`}
                        className="block text-lg text-gray-700 hover:text-[#1B75BB] transition-colors"
                      >
                        {phone.number} {phone.label && `(${phone.label})`}
                      </a>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-green-100 p-3 rounded-xl">
                      <MessageSquare className="text-green-600" size={24} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">{t.salesTitle}</h2>
                  </div>
                  <div className="space-y-3 ml-14">
                    {contactSettings?.sales_phones.map((phone, idx) => (
                      <div key={idx} className="flex items-center gap-4">
                        <span className="text-lg text-gray-700">{phone.number}</span>
                        <div className="flex gap-2">
                          {phone.whatsapp && (
                            <a
                              href={`https://wa.me/${phone.number.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-colors"
                            >
                              {t.whatsapp}
                            </a>
                          )}
                          {phone.call && (
                            <a
                              href={`tel:${phone.number}`}
                              className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors"
                            >
                              {t.call}
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-orange-100 p-3 rounded-xl">
                      <Clock className="text-orange-600" size={24} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">{t.workingHours}</h2>
                  </div>
                  <div className="space-y-1 ml-14">
                    <p className="text-gray-700">
                      {language === 'en' ? companySettings?.working_hours_en : companySettings?.working_hours_ar}
                    </p>
                  </div>
                </div>

                {companySettings?.address_en && (
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-red-100 p-3 rounded-xl">
                        <MapPin className="text-red-600" size={24} />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900">{t.location}</h2>
                    </div>
                    <p className="text-gray-700 ml-14">
                      {language === 'en' ? companySettings.address_en : companySettings.address_ar}
                    </p>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl shadow-xl p-8">
                {companySettings?.location_map_url ? (
                  <iframe
                    src={companySettings.location_map_url}
                    width="100%"
                    height="100%"
                    style={{ border: 0, minHeight: '500px' }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="rounded-xl"
                  ></iframe>
                ) : (
                  <div className="flex items-center justify-center h-[500px] bg-gray-100 rounded-xl">
                    <p className="text-gray-500">
                      {language === 'en' ? 'Map not available' : 'الخريطة غير متاحة'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'career' && (
            <CareerForm
              language={language}
              hrPhone={contactSettings?.hr_phone || ''}
              hrWhatsappEnabled={contactSettings?.hr_whatsapp_enabled || false}
            />
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

interface CareerFormProps {
  language: 'en' | 'ar';
  hrPhone: string;
  hrWhatsappEnabled: boolean;
}

function CareerForm({ language, hrPhone, hrWhatsappEnabled }: CareerFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    position: '',
    experience_years: 0,
    cover_letter: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error: submitError } = await supabase
        .from('career_applications')
        .insert([formData]);

      if (submitError) throw submitError;

      setSuccess(true);
      setFormData({
        full_name: '',
        email: '',
        phone: '',
        position: '',
        experience_years: 0,
        cover_letter: '',
      });

      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const content = {
    en: {
      title: 'Join Our Team',
      subtitle: 'We are always looking for talented individuals',
      fullName: 'Full Name',
      email: 'Email',
      phone: 'Phone Number',
      position: 'Desired Position',
      experience: 'Years of Experience',
      coverLetter: 'Cover Letter',
      submit: 'Submit Application',
      submitting: 'Submitting...',
      successMsg: 'Your application has been submitted successfully!',
      hrContact: 'Or contact HR directly',
      whatsapp: 'WhatsApp',
      call: 'Call',
      required: '*',
    },
    ar: {
      title: 'انضم لفريقنا',
      subtitle: 'نبحث دائماً عن أشخاص موهوبين',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      position: 'الوظيفة المرغوبة',
      experience: 'سنوات الخبرة',
      coverLetter: 'رسالة تقديم',
      submit: 'إرسال الطلب',
      submitting: 'جاري الإرسال...',
      successMsg: 'تم إرسال طلبك بنجاح!',
      hrContact: 'أو تواصل مع الموارد البشرية مباشرة',
      whatsapp: 'واتساب',
      call: 'اتصال',
      required: '*',
    },
  };

  const t = content[language];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">{t.title}</h2>
          <p className="text-gray-600">{t.subtitle}</p>
        </div>

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 text-center">
            <p className="text-green-800 font-semibold">{t.successMsg}</p>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 text-center">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              {t.fullName} <span className="text-red-500">{t.required}</span>
            </label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                {t.email} <span className="text-red-500">{t.required}</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                {t.phone} <span className="text-red-500">{t.required}</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                {t.position} <span className="text-red-500">{t.required}</span>
              </label>
              <input
                type="text"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">{t.experience}</label>
              <input
                type="number"
                min="0"
                value={formData.experience_years}
                onChange={(e) =>
                  setFormData({ ...formData, experience_years: parseInt(e.target.value) || 0 })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">{t.coverLetter}</label>
            <textarea
              value={formData.cover_letter}
              onChange={(e) => setFormData({ ...formData, cover_letter: e.target.value })}
              rows={6}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white py-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all disabled:opacity-50"
          >
            {loading ? t.submitting : t.submit}
          </button>
        </form>

        {hrPhone && (
          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-center text-gray-600 mb-4">{t.hrContact}</p>
            <div className="flex justify-center gap-4">
              {hrWhatsappEnabled && (
                <a
                  href={`https://wa.me/${hrPhone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-colors flex items-center gap-2"
                >
                  <MessageSquare size={20} />
                  {t.whatsapp}
                </a>
              )}
              <a
                href={`tel:${hrPhone}`}
                className="px-6 py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors flex items-center gap-2"
              >
                <Phone size={20} />
                {t.call}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
