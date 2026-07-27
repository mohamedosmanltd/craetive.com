import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Save, Upload, Plus, X, Trash2, Image as ImageIcon } from 'lucide-react';
import ImageUpload from '../../components/ImageUpload';

interface SiteSettings {
  site_name_en: string;
  site_name_ar: string;
  logo_url: string;
  hero_title_en: string;
  hero_title_ar: string;
  hero_subtitle_en: string;
  hero_subtitle_ar: string;
  about_us_en: string;
  about_us_ar: string;
  contact_email: string;
  contact_phone: string;
  whatsapp_number: string;
  facebook_url: string;
  instagram_url: string;
  twitter_url: string;
  linkedin_url: string;
}

interface CarouselSlide {
  id: string;
  image_url: string;
  title_en: string;
  title_ar: string;
  subtitle_en: string;
  subtitle_ar: string;
  button_text_en: string;
  button_text_ar: string;
  button_link: string;
  order_index: number;
  is_active: boolean;
}

interface PartnerLogo {
  id: string;
  name: string;
  logo_url: string;
  order_index: number;
  is_active: boolean;
}

export const AdminSettingsPage = () => {
  const [settings, setSettings] = useState<SiteSettings>({
    site_name_en: '',
    site_name_ar: '',
    logo_url: '',
    hero_title_en: '',
    hero_title_ar: '',
    hero_subtitle_en: '',
    hero_subtitle_ar: '',
    about_us_en: '',
    about_us_ar: '',
    contact_email: '',
    contact_phone: '',
    whatsapp_number: '',
    facebook_url: '',
    instagram_url: '',
    twitter_url: '',
    linkedin_url: '',
  });

  const [slides, setSlides] = useState<CarouselSlide[]>([]);
  const [partners, setPartners] = useState<PartnerLogo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'carousel' | 'partners'>('general');
  const [showSlideForm, setShowSlideForm] = useState(false);
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  const [editingSlide, setEditingSlide] = useState<CarouselSlide | null>(null);
  const [editingPartner, setEditingPartner] = useState<PartnerLogo | null>(null);

  useEffect(() => {
    loadSettings();
    loadSlides();
    loadPartners();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .single();

      if (error) throw error;
      if (data) setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSlides = async () => {
    try {
      const { data, error } = await supabase
        .from('hero_carousel_slides')
        .select('*')
        .order('order_index');

      if (error) throw error;
      if (data) setSlides(data);
    } catch (error) {
      console.error('Error loading slides:', error);
    }
  };

  const loadPartners = async () => {
    try {
      const { data, error } = await supabase
        .from('partner_logos')
        .select('*')
        .order('order_index');

      if (error) throw error;
      if (data) setPartners(data);
    } catch (error) {
      console.error('Error loading partners:', error);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('site_settings')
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

  const saveSlide = async (slide: Partial<CarouselSlide>) => {
    try {
      if (slide.id) {
        const { error } = await supabase
          .from('hero_carousel_slides')
          .update(slide)
          .eq('id', slide.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('hero_carousel_slides')
          .insert([slide]);
        if (error) throw error;
      }
      loadSlides();
      setShowSlideForm(false);
      setEditingSlide(null);
      alert('Slide saved successfully!');
    } catch (error) {
      console.error('Error saving slide:', error);
      alert('Error saving slide');
    }
  };

  const deleteSlide = async (id: string) => {
    if (!confirm('Delete this slide?')) return;
    try {
      const { error } = await supabase
        .from('hero_carousel_slides')
        .delete()
        .eq('id', id);
      if (error) throw error;
      loadSlides();
    } catch (error) {
      console.error('Error deleting slide:', error);
    }
  };

  const savePartner = async (partner: Partial<PartnerLogo>) => {
    try {
      if (partner.id) {
        const { error } = await supabase
          .from('partner_logos')
          .update(partner)
          .eq('id', partner.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('partner_logos')
          .insert([partner]);
        if (error) throw error;
      }
      loadPartners();
      setShowPartnerForm(false);
      setEditingPartner(null);
      alert('Partner saved successfully!');
    } catch (error) {
      console.error('Error saving partner:', error);
      alert('Error saving partner');
    }
  };

  const deletePartner = async (id: string) => {
    if (!confirm('Delete this partner?')) return;
    try {
      const { error } = await supabase
        .from('partner_logos')
        .delete()
        .eq('id', id);
      if (error) throw error;
      loadPartners();
    } catch (error) {
      console.error('Error deleting partner:', error);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Site Settings</h1>
        <p className="text-gray-600 mt-2">Manage all website content and appearance</p>
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('general')}
          className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
            activeTab === 'general'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          General Settings
        </button>
        <button
          onClick={() => setActiveTab('carousel')}
          className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
            activeTab === 'carousel'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Hero Carousel
        </button>
        <button
          onClick={() => setActiveTab('partners')}
          className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
            activeTab === 'partners'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Partner Logos
        </button>
      </div>

      {activeTab === 'general' && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Site Name (English)
                </label>
                <input
                  type="text"
                  value={settings.site_name_en}
                  onChange={(e) => setSettings({...settings, site_name_en: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Site Name (Arabic)
                </label>
                <input
                  type="text"
                  value={settings.site_name_ar}
                  onChange={(e) => setSettings({...settings, site_name_ar: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  dir="rtl"
                />
              </div>
            </div>

            <ImageUpload
              label="Company Logo"
              value={settings.logo_url}
              onChange={(url) => setSettings({...settings, logo_url: url})}
            />

            <div className="border-t pt-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Hero Section</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Hero Title (English)
                    </label>
                    <input
                      type="text"
                      value={settings.hero_title_en}
                      onChange={(e) => setSettings({...settings, hero_title_en: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Hero Title (Arabic)
                    </label>
                    <input
                      type="text"
                      value={settings.hero_title_ar}
                      onChange={(e) => setSettings({...settings, hero_title_ar: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      dir="rtl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Hero Subtitle (English)
                    </label>
                    <textarea
                      value={settings.hero_subtitle_en}
                      onChange={(e) => setSettings({...settings, hero_subtitle_en: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Hero Subtitle (Arabic)
                    </label>
                    <textarea
                      value={settings.hero_subtitle_ar}
                      onChange={(e) => setSettings({...settings, hero_subtitle_ar: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                      dir="rtl"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.contact_email}
                    onChange={(e) => setSettings({...settings, contact_email: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={settings.contact_phone}
                    onChange={(e) => setSettings({...settings, contact_phone: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={settings.whatsapp_number}
                    onChange={(e) => setSettings({...settings, whatsapp_number: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Social Media</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    value={settings.facebook_url}
                    onChange={(e) => setSettings({...settings, facebook_url: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settings.instagram_url}
                    onChange={(e) => setSettings({...settings, instagram_url: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Twitter URL
                  </label>
                  <input
                    type="url"
                    value={settings.twitter_url}
                    onChange={(e) => setSettings({...settings, twitter_url: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={settings.linkedin_url}
                    onChange={(e) => setSettings({...settings, linkedin_url: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-6 border-t">
              <button
                onClick={saveSettings}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                <Save size={20} />
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'carousel' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-gray-600">Manage homepage carousel slides</p>
            <button
              onClick={() => {
                setEditingSlide(null);
                setShowSlideForm(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus size={20} />
              Add Slide
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {slides.map((slide) => (
              <div key={slide.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="relative h-48">
                  <img src={slide.image_url} alt={slide.title_en} className="w-full h-full object-cover" />
                  <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold ${
                    slide.is_active ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
                  }`}>
                    {slide.is_active ? 'Active' : 'Inactive'}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 mb-1">{slide.title_en}</h3>
                  <p className="text-sm text-gray-600 mb-3">{slide.subtitle_en}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingSlide(slide);
                        setShowSlideForm(true);
                      }}
                      className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 rounded font-semibold hover:bg-blue-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteSlide(slide.id)}
                      className="px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {showSlideForm && (
            <SlideForm
              slide={editingSlide}
              onSave={saveSlide}
              onCancel={() => {
                setShowSlideForm(false);
                setEditingSlide(null);
              }}
            />
          )}
        </div>
      )}

      {activeTab === 'partners' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-gray-600">Manage partner/client logos</p>
            <button
              onClick={() => {
                setEditingPartner(null);
                setShowPartnerForm(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus size={20} />
              Add Partner
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {partners.map((partner) => (
              <div key={partner.id} className="bg-white rounded-lg shadow-lg p-4">
                <div className="relative h-24 mb-2 flex items-center justify-center">
                  <img src={partner.logo_url} alt={partner.name} className="max-h-full max-w-full object-contain" />
                </div>
                <p className="text-sm text-center font-semibold text-gray-900 mb-2">{partner.name}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingPartner(partner);
                      setShowPartnerForm(true);
                    }}
                    className="flex-1 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deletePartner(partner.id)}
                    className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {showPartnerForm && (
            <PartnerForm
              partner={editingPartner}
              onSave={savePartner}
              onCancel={() => {
                setShowPartnerForm(false);
                setEditingPartner(null);
              }}
            />
          )}
        </div>
      )}
    </AdminLayout>
  );
};

function SlideForm({ slide, onSave, onCancel }: {
  slide: CarouselSlide | null;
  onSave: (slide: Partial<CarouselSlide>) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<Partial<CarouselSlide>>(
    slide || {
      image_url: '',
      title_en: '',
      title_ar: '',
      subtitle_en: '',
      subtitle_ar: '',
      button_text_en: '',
      button_text_ar: '',
      button_link: '',
      order_index: 0,
      is_active: true,
    }
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {slide ? 'Edit Slide' : 'Add New Slide'}
        </h2>

        <div className="space-y-4">
          <ImageUpload
            label="Carousel Slide Image"
            value={formData.image_url}
            onChange={(url) => setFormData({...formData, image_url: url})}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Title (English)</label>
              <input
                type="text"
                value={formData.title_en}
                onChange={(e) => setFormData({...formData, title_en: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Title (Arabic)</label>
              <input
                type="text"
                value={formData.title_ar}
                onChange={(e) => setFormData({...formData, title_ar: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                dir="rtl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Subtitle (English)</label>
              <textarea
                value={formData.subtitle_en}
                onChange={(e) => setFormData({...formData, subtitle_en: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Subtitle (Arabic)</label>
              <textarea
                value={formData.subtitle_ar}
                onChange={(e) => setFormData({...formData, subtitle_ar: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                dir="rtl"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Order</label>
              <input
                type="number"
                value={formData.order_index}
                onChange={(e) => setFormData({...formData, order_index: parseInt(e.target.value)})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="col-span-2 flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  className="w-5 h-5"
                />
                <span className="text-sm font-bold text-gray-700">Active</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => onSave(formData)}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
          >
            Save Slide
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function PartnerForm({ partner, onSave, onCancel }: {
  partner: PartnerLogo | null;
  onSave: (partner: Partial<PartnerLogo>) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<Partial<PartnerLogo>>(
    partner || {
      name: '',
      logo_url: '',
      order_index: 0,
      is_active: true,
    }
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {partner ? 'Edit Partner' : 'Add New Partner'}
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Partner Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <ImageUpload
            label="Partner Logo"
            value={formData.logo_url}
            onChange={(url) => setFormData({...formData, logo_url: url})}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Order</label>
              <input
                type="number"
                value={formData.order_index}
                onChange={(e) => setFormData({...formData, order_index: parseInt(e.target.value)})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  className="w-5 h-5"
                />
                <span className="text-sm font-bold text-gray-700">Active</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => onSave(formData)}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
          >
            Save Partner
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
