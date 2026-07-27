import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Save, Plus, Edit2, Trash2, Search } from 'lucide-react';

interface SEOSettings {
  id: string;
  page_slug: string;
  page_name: string;
  meta_title_en: string;
  meta_title_ar: string;
  meta_description_en: string;
  meta_description_ar: string;
  meta_keywords: string[];
  og_title_en: string;
  og_title_ar: string;
  og_description_en: string;
  og_description_ar: string;
  og_image_url: string;
  canonical_url: string;
  robots_directives: string;
}

export const AdminSEOPage = () => {
  const [seoPages, setSeoPages] = useState<SEOSettings[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPage, setEditingPage] = useState<SEOSettings | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadSEOSettings();
  }, []);

  const loadSEOSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('seo_settings')
        .select('*')
        .order('page_name');

      if (error) throw error;
      if (data) setSeoPages(data);
    } catch (error) {
      console.error('Error loading SEO settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const deletePage = async (id: string) => {
    if (!confirm('Delete this SEO page?')) return;
    try {
      const { error } = await supabase
        .from('seo_settings')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadSEOSettings();
    } catch (error) {
      console.error('Error deleting page:', error);
    }
  };

  const filteredPages = seoPages.filter(page =>
    page.page_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    page.page_slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">SEO Management</h1>
          <p className="text-gray-600 mt-2">Manage SEO settings for all pages</p>
        </div>
        <button
          onClick={() => {
            setEditingPage(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-6 py-3 bg-[#1B75BB] text-white rounded-xl font-semibold hover:bg-[#155a94]"
        >
          <Plus size={20} />
          Add Page
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search pages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPages.map((page) => (
          <div key={page.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{page.page_name}</h3>
                <p className="text-sm text-gray-500 mt-1">/{page.page_slug}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingPage(page);
                    setShowForm(true);
                  }}
                  className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => deletePage(page.id)}
                  className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Meta Title (EN)</p>
                <p className="text-sm text-gray-900">{page.meta_title_en || '—'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Meta Description (EN)</p>
                <p className="text-sm text-gray-700 line-clamp-2">{page.meta_description_en || '—'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Robots</p>
                <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                  {page.robots_directives}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <SEOForm
          page={editingPage}
          onSave={() => {
            loadSEOSettings();
            setShowForm(false);
            setEditingPage(null);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingPage(null);
          }}
        />
      )}
    </AdminLayout>
  );
};

function SEOForm({ page, onSave, onCancel }: {
  page: SEOSettings | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<Partial<SEOSettings>>(
    page || {
      page_slug: '',
      page_name: '',
      meta_title_en: '',
      meta_title_ar: '',
      meta_description_en: '',
      meta_description_ar: '',
      meta_keywords: [],
      og_title_en: '',
      og_title_ar: '',
      og_description_en: '',
      og_description_ar: '',
      og_image_url: '',
      canonical_url: '',
      robots_directives: 'index, follow',
    }
  );

  const [keywordInput, setKeywordInput] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (page) {
        const { error } = await supabase
          .from('seo_settings')
          .update(formData)
          .eq('id', page.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('seo_settings')
          .insert([formData]);
        if (error) throw error;
      }
      alert('SEO settings saved successfully!');
      onSave();
    } catch (error) {
      console.error('Error saving SEO settings:', error);
      alert('Error saving SEO settings');
    } finally {
      setSaving(false);
    }
  };

  const addKeyword = () => {
    if (keywordInput.trim()) {
      setFormData({
        ...formData,
        meta_keywords: [...(formData.meta_keywords || []), keywordInput.trim()]
      });
      setKeywordInput('');
    }
  };

  const removeKeyword = (index: number) => {
    const newKeywords = [...(formData.meta_keywords || [])];
    newKeywords.splice(index, 1);
    setFormData({ ...formData, meta_keywords: newKeywords });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full my-8 p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">
          {page ? 'Edit SEO Settings' : 'Add New Page'}
        </h2>

        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Page Name *</label>
              <input
                type="text"
                value={formData.page_name}
                onChange={(e) => setFormData({ ...formData, page_name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                placeholder="Home Page"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Page Slug *</label>
              <input
                type="text"
                value={formData.page_slug}
                onChange={(e) => setFormData({ ...formData, page_slug: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                placeholder="home"
                disabled={!!page}
              />
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Meta Tags</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Meta Title (English)</label>
                  <input
                    type="text"
                    value={formData.meta_title_en}
                    onChange={(e) => setFormData({ ...formData, meta_title_en: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                    placeholder="60-70 characters ideal"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Meta Title (Arabic)</label>
                  <input
                    type="text"
                    value={formData.meta_title_ar}
                    onChange={(e) => setFormData({ ...formData, meta_title_ar: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                    dir="rtl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Meta Description (English)</label>
                  <textarea
                    value={formData.meta_description_en}
                    onChange={(e) => setFormData({ ...formData, meta_description_en: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                    placeholder="150-160 characters ideal"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Meta Description (Arabic)</label>
                  <textarea
                    value={formData.meta_description_ar}
                    onChange={(e) => setFormData({ ...formData, meta_description_ar: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                    dir="rtl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Meta Keywords</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                    placeholder="Add keyword and press Enter"
                  />
                  <button
                    type="button"
                    onClick={addKeyword}
                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.meta_keywords?.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                    >
                      {keyword}
                      <button
                        type="button"
                        onClick={() => removeKeyword(index)}
                        className="hover:text-blue-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Open Graph Tags (Social Media)</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">OG Title (English)</label>
                  <input
                    type="text"
                    value={formData.og_title_en}
                    onChange={(e) => setFormData({ ...formData, og_title_en: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">OG Title (Arabic)</label>
                  <input
                    type="text"
                    value={formData.og_title_ar}
                    onChange={(e) => setFormData({ ...formData, og_title_ar: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                    dir="rtl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">OG Image URL</label>
                <input
                  type="url"
                  value={formData.og_image_url}
                  onChange={(e) => setFormData({ ...formData, og_image_url: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  placeholder="https://example.com/image.jpg (1200x630px recommended)"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Technical Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Canonical URL</label>
                <input
                  type="url"
                  value={formData.canonical_url}
                  onChange={(e) => setFormData({ ...formData, canonical_url: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  placeholder="https://example.com/page"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Robots Directives</label>
                <select
                  value={formData.robots_directives}
                  onChange={(e) => setFormData({ ...formData, robots_directives: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                >
                  <option value="index, follow">Index, Follow</option>
                  <option value="noindex, follow">No Index, Follow</option>
                  <option value="index, nofollow">Index, No Follow</option>
                  <option value="noindex, nofollow">No Index, No Follow</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-8 pt-6 border-t">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#1B75BB] text-white rounded-xl font-semibold hover:bg-[#155a94] disabled:opacity-50"
          >
            <Save size={20} />
            {saving ? 'Saving...' : 'Save SEO Settings'}
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
