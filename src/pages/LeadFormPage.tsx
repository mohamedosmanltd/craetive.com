import { useState, FormEvent } from 'react';
import { useLanguage } from '../LanguageContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Loader, CheckCircle, XCircle } from 'lucide-react';

export default function LeadFormPage() {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    property_type: '',
    preferred_location: '',
    message: '',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError(false);

    try {
      const webhookUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/website-lead-webhook`;

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: formData.name,
          phone: formData.phone,
          email: formData.email || null,
          property_type: formData.property_type || null,
          preferred_location: formData.preferred_location || null,
          message: formData.message || null,
          source: 'website',
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess(true);
        setFormData({
          name: '',
          phone: '',
          email: '',
          property_type: '',
          preferred_location: '',
          message: '',
        });
        setTimeout(() => setSuccess(false), 5000);
      } else {
        throw new Error(result.error || 'Unknown error');
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      setError(true);
      setTimeout(() => setError(false), 5000);
    } finally {
      setLoading(false);
    }
  };

  const content = {
    en: {
      title: 'Contact Us',
      subtitle: 'We are here to help you find your perfect property',
      name: 'Full Name',
      phone: 'Phone Number',
      email: 'Email',
      propertyType: 'Property Type',
      location: 'Preferred Location',
      message: 'Your Message',
      submit: 'Submit Request',
      submitting: 'Sending...',
      required: '*',
      selectType: 'Select property type',
      apartment: 'Apartment',
      villa: 'Villa',
      land: 'Land',
      commercial: 'Commercial',
      office: 'Office',
      warehouse: 'Warehouse',
      successMsg: 'Your request has been sent successfully! We will contact you soon.',
      errorMsg: 'An error occurred. Please try again.',
      securityNote: 'Your data is secure and will not be shared with any third party',
    },
    ar: {
      title: 'استفسر الآن',
      subtitle: 'نحن هنا لمساعدتك في إيجاد عقارك المثالي',
      name: 'الاسم الكامل',
      phone: 'رقم الهاتف',
      email: 'البريد الإلكتروني',
      propertyType: 'نوع العقار',
      location: 'المنطقة المفضلة',
      message: 'رسالتك',
      submit: 'إرسال الطلب',
      submitting: 'جاري الإرسال...',
      required: '*',
      selectType: 'اختر نوع العقار',
      apartment: 'شقة',
      villa: 'فيلا',
      land: 'أرض',
      commercial: 'محل تجاري',
      office: 'مكتب',
      warehouse: 'مستودع',
      successMsg: 'تم إرسال طلبك بنجاح! سنتواصل معك في أقرب وقت.',
      errorMsg: 'حدث خطأ في الإرسال. يرجى المحاولة مرة أخرى.',
      securityNote: 'بياناتك آمنة ولن يتم مشاركتها مع أي جهة خارجية',
    },
  };

  const t = content[language];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />

      <div className="pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 animate-fade-in">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-3">{t.title}</h1>
              <p className="text-gray-600">{t.subtitle}</p>
            </div>

            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 animate-fade-in">
                <CheckCircle className="text-green-600 flex-shrink-0" size={24} />
                <p className="text-green-800">{t.successMsg}</p>
              </div>
            )}

            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 animate-fade-in">
                <XCircle className="text-red-600 flex-shrink-0" size={24} />
                <p className="text-red-800">{t.errorMsg}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  {t.name} <span className="text-red-500">{t.required}</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent transition-all"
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
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/[^\d+\-\s()]/g, '') })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">{t.email}</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">{t.propertyType}</label>
                <select
                  value={formData.property_type}
                  onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent transition-all"
                >
                  <option value="">{t.selectType}</option>
                  <option value="apartment">{t.apartment}</option>
                  <option value="villa">{t.villa}</option>
                  <option value="land">{t.land}</option>
                  <option value="commercial">{t.commercial}</option>
                  <option value="office">{t.office}</option>
                  <option value="warehouse">{t.warehouse}</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">{t.location}</label>
                <input
                  type="text"
                  value={formData.preferred_location}
                  onChange={(e) => setFormData({ ...formData, preferred_location: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">{t.message}</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white py-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader className="animate-spin" size={20} />
                    {t.submitting}
                  </>
                ) : (
                  t.submit
                )}
              </button>

              <p className="text-center text-sm text-gray-500 mt-4">
                🔒 {t.securityNote}
              </p>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
