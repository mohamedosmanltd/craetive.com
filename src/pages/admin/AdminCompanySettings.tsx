import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Save, Phone, Mail, MessageCircle, MapPin, Globe } from 'lucide-react';

interface CompanySettings {
  id: string;
  company_name_en: string;
  company_name_ar: string;
  phone_primary: string;
  phone_secondary: string;
  whatsapp_primary: string;
  whatsapp_secondary: string;
  email_primary: string;
  email_secondary: string;
  address_en: string;
  address_ar: string;
  about_en?: string;
  about_ar?: string;
  location_lat?: number;
  location_lng?: number;
  location_map_url?: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  twitter_url: string;
  youtube_url: string;
  tiktok_url: string;
  working_hours_en: string;
  working_hours_ar: string;
  show_facebook: boolean;
  show_instagram: boolean;
  show_linkedin: boolean;
  show_twitter: boolean;
  show_youtube: boolean;
  show_tiktok: boolean;
}

export const AdminCompanySettings = () => {
  const [settings, setSettings] = useState<CompanySettings>({
    id: '00000000-0000-0000-0000-000000000001',
    company_name_en: 'Creative Real Estate',
    company_name_ar: 'كريتيف للتسويق العقاري',
    phone_primary: '',
    phone_secondary: '',
    whatsapp_primary: '',
    whatsapp_secondary: '',
    email_primary: '',
    email_secondary: '',
    address_en: '',
    address_ar: '',
    about_en: '',
    about_ar: '',
    location_lat: undefined,
    location_lng: undefined,
    location_map_url: '',
    facebook_url: '',
    instagram_url: '',
    linkedin_url: '',
    twitter_url: '',
    youtube_url: '',
    tiktok_url: '',
    working_hours_en: '9:00 AM - 6:00 PM',
    working_hours_ar: '9:00 صباحاً - 6:00 مساءً',
    show_facebook: true,
    show_instagram: true,
    show_linkedin: true,
    show_twitter: true,
    show_youtube: true,
    show_tiktok: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('company_settings')
        .select('*')
        .eq('id', '00000000-0000-0000-0000-000000000001')
        .maybeSingle();

      if (error) throw error;
      if (data) setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('company_settings')
        .update(settings)
        .eq('id', '00000000-0000-0000-0000-000000000001');

      if (error) throw error;
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-[#1B75BB] border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Company Settings</h1>
        <p className="text-gray-600 mt-2">Manage company contact information and social media links</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="space-y-8">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Phone className="text-[#1B75BB]" size={24} />
              Primary Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Primary Phone Number
                </label>
                <input
                  type="tel"
                  value={settings.phone_primary}
                  onChange={(e) => setSettings({...settings, phone_primary: e.target.value})}
                  placeholder="+20 123 456 7890"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Secondary Phone Number
                </label>
                <input
                  type="tel"
                  value={settings.phone_secondary}
                  onChange={(e) => setSettings({...settings, phone_secondary: e.target.value})}
                  placeholder="+20 123 456 7890"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MessageCircle className="text-green-600" size={24} />
              WhatsApp Numbers
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Primary WhatsApp
                </label>
                <input
                  type="tel"
                  value={settings.whatsapp_primary}
                  onChange={(e) => setSettings({...settings, whatsapp_primary: e.target.value})}
                  placeholder="+20 123 456 7890"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Secondary WhatsApp
                </label>
                <input
                  type="tel"
                  value={settings.whatsapp_secondary}
                  onChange={(e) => setSettings({...settings, whatsapp_secondary: e.target.value})}
                  placeholder="+20 123 456 7890"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Mail className="text-blue-600" size={24} />
              Email Addresses
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Primary Email
                </label>
                <input
                  type="email"
                  value={settings.email_primary}
                  onChange={(e) => setSettings({...settings, email_primary: e.target.value})}
                  placeholder="info@creative-realestate.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Secondary Email
                </label>
                <input
                  type="email"
                  value={settings.email_secondary}
                  onChange={(e) => setSettings({...settings, email_secondary: e.target.value})}
                  placeholder="sales@creative-realestate.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="text-red-600" size={24} />
              Office Address & Working Hours
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Address (English)
                </label>
                <textarea
                  value={settings.address_en}
                  onChange={(e) => setSettings({...settings, address_en: e.target.value})}
                  rows={3}
                  placeholder="123 Main Street, Cairo, Egypt"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Address (Arabic)
                </label>
                <textarea
                  value={settings.address_ar}
                  onChange={(e) => setSettings({...settings, address_ar: e.target.value})}
                  rows={3}
                  placeholder="123 الشارع الرئيسي، القاهرة، مصر"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  dir="rtl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  About Company (English)
                </label>
                <textarea
                  value={settings.about_en || ''}
                  onChange={(e) => setSettings({...settings, about_en: e.target.value})}
                  rows={5}
                  placeholder="Write about your company..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  About Company (Arabic)
                </label>
                <textarea
                  value={settings.about_ar || ''}
                  onChange={(e) => setSettings({...settings, about_ar: e.target.value})}
                  rows={5}
                  placeholder="اكتب عن شركتك..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  dir="rtl"
                />
              </div>
            </div>

            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-4">Company Location</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.00000001"
                    value={settings.location_lat || ''}
                    onChange={(e) => setSettings({...settings, location_lat: e.target.value ? parseFloat(e.target.value) : undefined})}
                    placeholder="30.0444"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] number-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.00000001"
                    value={settings.location_lng || ''}
                    onChange={(e) => setSettings({...settings, location_lng: e.target.value ? parseFloat(e.target.value) : undefined})}
                    placeholder="31.2357"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] number-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Google Maps Embed URL
                  </label>
                  <input
                    type="url"
                    value={settings.location_map_url || ''}
                    onChange={(e) => setSettings({...settings, location_map_url: e.target.value})}
                    placeholder="https://www.google.com/maps/embed?pb=..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>
              </div>
              <p className="text-sm text-gray-500">
                Get Google Maps embed URL from <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="text-[#1B75BB] hover:underline">Google Maps</a> → Share → Embed a map
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Working Hours (English)
                </label>
                <input
                  type="text"
                  value={settings.working_hours_en}
                  onChange={(e) => setSettings({...settings, working_hours_en: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Working Hours (Arabic)
                </label>
                <input
                  type="text"
                  value={settings.working_hours_ar}
                  onChange={(e) => setSettings({...settings, working_hours_ar: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  dir="rtl"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Globe className="text-purple-600" size={24} />
              Social Media Links
            </h3>
            <p className="text-sm text-gray-600 mb-4">Add links and toggle visibility for each platform</p>

            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    value={settings.facebook_url}
                    onChange={(e) => setSettings({...settings, facebook_url: e.target.value})}
                    placeholder="https://facebook.com/creative"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>
                <div className="flex items-center gap-2 mt-8">
                  <input
                    type="checkbox"
                    id="show_facebook"
                    checked={settings.show_facebook}
                    onChange={(e) => setSettings({...settings, show_facebook: e.target.checked})}
                    className="w-5 h-5 text-[#1B75BB] rounded focus:ring-[#1B75BB]"
                  />
                  <label htmlFor="show_facebook" className="text-sm font-medium text-gray-700">
                    Show
                  </label>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settings.instagram_url}
                    onChange={(e) => setSettings({...settings, instagram_url: e.target.value})}
                    placeholder="https://instagram.com/creative"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>
                <div className="flex items-center gap-2 mt-8">
                  <input
                    type="checkbox"
                    id="show_instagram"
                    checked={settings.show_instagram}
                    onChange={(e) => setSettings({...settings, show_instagram: e.target.checked})}
                    className="w-5 h-5 text-[#1B75BB] rounded focus:ring-[#1B75BB]"
                  />
                  <label htmlFor="show_instagram" className="text-sm font-medium text-gray-700">
                    Show
                  </label>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    TikTok URL
                  </label>
                  <input
                    type="url"
                    value={settings.tiktok_url}
                    onChange={(e) => setSettings({...settings, tiktok_url: e.target.value})}
                    placeholder="https://tiktok.com/@creative"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>
                <div className="flex items-center gap-2 mt-8">
                  <input
                    type="checkbox"
                    id="show_tiktok"
                    checked={settings.show_tiktok}
                    onChange={(e) => setSettings({...settings, show_tiktok: e.target.checked})}
                    className="w-5 h-5 text-[#1B75BB] rounded focus:ring-[#1B75BB]"
                  />
                  <label htmlFor="show_tiktok" className="text-sm font-medium text-gray-700">
                    Show
                  </label>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={settings.linkedin_url}
                    onChange={(e) => setSettings({...settings, linkedin_url: e.target.value})}
                    placeholder="https://linkedin.com/company/creative"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>
                <div className="flex items-center gap-2 mt-8">
                  <input
                    type="checkbox"
                    id="show_linkedin"
                    checked={settings.show_linkedin}
                    onChange={(e) => setSettings({...settings, show_linkedin: e.target.checked})}
                    className="w-5 h-5 text-[#1B75BB] rounded focus:ring-[#1B75BB]"
                  />
                  <label htmlFor="show_linkedin" className="text-sm font-medium text-gray-700">
                    Show
                  </label>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Twitter URL
                  </label>
                  <input
                    type="url"
                    value={settings.twitter_url}
                    onChange={(e) => setSettings({...settings, twitter_url: e.target.value})}
                    placeholder="https://twitter.com/creative"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>
                <div className="flex items-center gap-2 mt-8">
                  <input
                    type="checkbox"
                    id="show_twitter"
                    checked={settings.show_twitter}
                    onChange={(e) => setSettings({...settings, show_twitter: e.target.checked})}
                    className="w-5 h-5 text-[#1B75BB] rounded focus:ring-[#1B75BB]"
                  />
                  <label htmlFor="show_twitter" className="text-sm font-medium text-gray-700">
                    Show
                  </label>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    YouTube URL
                  </label>
                  <input
                    type="url"
                    value={settings.youtube_url}
                    onChange={(e) => setSettings({...settings, youtube_url: e.target.value})}
                    placeholder="https://youtube.com/@creative"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>
                <div className="flex items-center gap-2 mt-8">
                  <input
                    type="checkbox"
                    id="show_youtube"
                    checked={settings.show_youtube}
                    onChange={(e) => setSettings({...settings, show_youtube: e.target.checked})}
                    className="w-5 h-5 text-[#1B75BB] rounded focus:ring-[#1B75BB]"
                  />
                  <label htmlFor="show_youtube" className="text-sm font-medium text-gray-700">
                    Show
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-8 border-t">
            <button
              onClick={saveSettings}
              disabled={saving}
              className="flex items-center gap-2 px-8 py-3 bg-[#1B75BB] text-white rounded-xl font-semibold hover:bg-[#155a94] disabled:opacity-50 transition-colors"
            >
              <Save size={20} />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
