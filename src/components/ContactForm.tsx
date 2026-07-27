import { useState } from 'react';
import { useLanguage } from '../LanguageContext';
import { Send, User, Phone, Mail, MapPin, DollarSign, Home, MessageSquare } from 'lucide-react';

export const ContactForm = () => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    interested_in: 'primary',
    property_type: '',
    budget_min: '',
    budget_max: '',
    preferred_location: '',
    bedrooms: '',
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const webhookData = {
        full_name: formData.full_name,
        phone: formData.phone,
        email: formData.email || null,
        message: formData.message || null,
        property_type: formData.property_type || null,
        preferred_location: formData.preferred_location || null,
        interested_in: formData.interested_in,
        budget_min: formData.budget_min ? parseFloat(formData.budget_min) : null,
        budget_max: formData.budget_max ? parseFloat(formData.budget_max) : null,
        bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : null,
        source: 'website',
      };

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const response = await fetch(`${supabaseUrl}/functions/v1/website-lead-webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(webhookData),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess(true);
        setFormData({
          full_name: '',
          phone: '',
          email: '',
          interested_in: 'primary',
          property_type: '',
          budget_min: '',
          budget_max: '',
          preferred_location: '',
          bedrooms: '',
          message: '',
        });

        setTimeout(() => setSuccess(false), 5000);
      } else {
        throw new Error(result.error || 'Failed to submit');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert(language === 'en' ? 'Error submitting form. Please try again.' : 'حدث خطأ. الرجاء المحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {language === 'en' ? 'Get in Touch' : 'تواصل معنا'}
        </h2>
        <p className="text-gray-600">
          {language === 'en'
            ? 'Fill out the form below and our team will contact you shortly'
            : 'املأ النموذج أدناه وسيتواصل معك فريقنا قريباً'}
        </p>
      </div>

      {success && (
        <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-xl">
          {language === 'en'
            ? 'Thank you! We will contact you soon.'
            : 'شكراً لك! سنتواصل معك قريباً.'}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {language === 'en' ? 'Full Name' : 'الاسم بالكامل'} *
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                placeholder={language === 'en' ? 'John Doe' : 'أحمد محمد'}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {language === 'en' ? 'Phone Number' : 'رقم الهاتف'} *
            </label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                placeholder="+20 123 456 7890"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {language === 'en' ? 'Email Address' : 'البريد الإلكتروني'}
          </label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              placeholder="example@email.com"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {language === 'en' ? 'Interested In' : 'مهتم بـ'} *
            </label>
            <select
              required
              value={formData.interested_in}
              onChange={(e) => setFormData({ ...formData, interested_in: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
            >
              <option value="primary">{language === 'en' ? 'Primary Market' : 'السوق الأولي'}</option>
              <option value="resale">{language === 'en' ? 'Resale Market' : 'سوق الريسيل'}</option>
              <option value="both">{language === 'en' ? 'Both' : 'كلاهما'}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {language === 'en' ? 'Property Type' : 'نوع العقار'}
            </label>
            <select
              value={formData.property_type}
              onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
            >
              <option value="">{language === 'en' ? 'Select type' : 'اختر النوع'}</option>
              <option value="apartment">{language === 'en' ? 'Apartment' : 'شقة'}</option>
              <option value="villa">{language === 'en' ? 'Villa' : 'فيلا'}</option>
              <option value="townhouse">{language === 'en' ? 'Townhouse' : 'تاون هاوس'}</option>
              <option value="penthouse">{language === 'en' ? 'Penthouse' : 'بنتهاوس'}</option>
              <option value="duplex">{language === 'en' ? 'Duplex' : 'دوبلكس'}</option>
              <option value="chalet">{language === 'en' ? 'Chalet' : 'شاليه'}</option>
              <option value="commercial">{language === 'en' ? 'Commercial' : 'تجاري'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {language === 'en' ? 'Minimum Budget (EGP)' : 'الحد الأدنى للميزانية (جنيه)'}
            </label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="number"
                value={formData.budget_min}
                onChange={(e) => setFormData({ ...formData, budget_min: e.target.value })}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                placeholder="1,000,000"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {language === 'en' ? 'Maximum Budget (EGP)' : 'الحد الأقصى للميزانية (جنيه)'}
            </label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="number"
                value={formData.budget_max}
                onChange={(e) => setFormData({ ...formData, budget_max: e.target.value })}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                placeholder="5,000,000"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {language === 'en' ? 'Preferred Location' : 'الموقع المفضل'}
            </label>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={formData.preferred_location}
                onChange={(e) => setFormData({ ...formData, preferred_location: e.target.value })}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                placeholder={language === 'en' ? 'New Cairo, Sheikh Zayed...' : 'القاهرة الجديدة، الشيخ زايد...'}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {language === 'en' ? 'Number of Bedrooms' : 'عدد غرف النوم'}
            </label>
            <div className="relative">
              <Home className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={formData.bedrooms}
                onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              >
                <option value="">{language === 'en' ? 'Select' : 'اختر'}</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5+</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {language === 'en' ? 'Additional Message' : 'رسالة إضافية'}
          </label>
          <div className="relative">
            <MessageSquare className="absolute left-4 top-4 text-gray-400" size={20} />
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              rows={4}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              placeholder={language === 'en' ? 'Tell us more about what you\'re looking for...' : 'أخبرنا المزيد عما تبحث عنه...'}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-[#1B75BB] text-white rounded-xl font-bold text-lg hover:bg-[#155a94] disabled:opacity-50 transition-colors"
        >
          <Send size={20} />
          {submitting
            ? (language === 'en' ? 'Sending...' : 'جارٍ الإرسال...')
            : (language === 'en' ? 'Send Inquiry' : 'إرسال الاستفسار')}
        </button>
      </form>
    </div>
  );
};
