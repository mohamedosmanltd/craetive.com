import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Plus, Edit2, Trash2, Star } from 'lucide-react';
import ImageUpload from '../../components/ImageUpload';

interface FeaturedArea {
  id: string;
  city: string;
  area_name_en: string;
  area_name_ar: string;
  description_en: string;
  description_ar: string;
  image_url: string;
  listings_count: number;
  featured: boolean;
  order_index: number;
}

export const AdminFeaturedAreasPage = () => {
  const [areas, setAreas] = useState<FeaturedArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingArea, setEditingArea] = useState<FeaturedArea | null>(null);

  useEffect(() => {
    loadAreas();
  }, []);

  const loadAreas = async () => {
    try {
      const { data, error } = await supabase
        .from('featured_areas')
        .select('*')
        .order('order_index');

      if (error) throw error;
      if (data) setAreas(data);
    } catch (error) {
      console.error('Error loading areas:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFeatured = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('featured_areas')
        .update({ featured: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      loadAreas();
    } catch (error) {
      console.error('Error updating area:', error);
    }
  };

  const deleteArea = async (id: string) => {
    if (!confirm('Delete this featured area?')) return;

    try {
      const { error } = await supabase
        .from('featured_areas')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadAreas();
    } catch (error) {
      console.error('Error deleting area:', error);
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
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Featured Areas</h1>
            <p className="text-gray-600 mt-2">Manage featured areas for resale listings</p>
          </div>
          <button
            onClick={() => {
              setEditingArea(null);
              setShowForm(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-[#C69C6D] text-white rounded-lg font-semibold hover:bg-[#A67C52]"
          >
            <Plus size={20} />
            Add Featured Area
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {areas.map((area) => (
          <div key={area.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="relative h-48">
              {area.image_url ? (
                <img src={area.image_url} alt={area.area_name_en} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#C69C6D] to-[#A67C52] flex items-center justify-center">
                  <span className="text-white text-4xl font-bold">{area.area_name_en.charAt(0)}</span>
                </div>
              )}
              <button
                onClick={() => toggleFeatured(area.id, area.featured)}
                className={`absolute top-4 right-4 p-2 rounded-lg ${
                  area.featured
                    ? 'bg-yellow-400 text-yellow-900'
                    : 'bg-white text-gray-400'
                }`}
                title={area.featured ? 'Remove from featured' : 'Add to featured'}
              >
                <Star size={20} fill={area.featured ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-1">{area.area_name_en}</h3>
              <p className="text-sm text-gray-600 mb-1" dir="rtl">{area.area_name_ar}</p>
              <p className="text-sm text-[#C69C6D] font-semibold mb-3">{area.city}</p>

              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-600">
                  {area.listings_count} Listings
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  area.featured ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {area.featured ? 'Featured' : 'Not Featured'}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingArea(area);
                    setShowForm(true);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold hover:bg-blue-200"
                >
                  <Edit2 size={16} className="inline mr-2" />
                  Edit
                </button>
                <button
                  onClick={() => deleteArea(area.id)}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <AreaForm
          area={editingArea}
          onSave={() => {
            loadAreas();
            setShowForm(false);
            setEditingArea(null);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingArea(null);
          }}
        />
      )}
    </AdminLayout>
  );
};

function AreaForm({ area, onSave, onCancel }: {
  area: FeaturedArea | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    city: area?.city || '',
    area_name_en: area?.area_name_en || '',
    area_name_ar: area?.area_name_ar || '',
    description_en: area?.description_en || '',
    description_ar: area?.description_ar || '',
    image_url: area?.image_url || '',
    listings_count: area?.listings_count || 0,
    featured: area?.featured || false,
    order_index: area?.order_index || 0,
  });

  const handleSubmit = async () => {
    try {
      if (area) {
        const { error } = await supabase
          .from('featured_areas')
          .update(formData)
          .eq('id', area.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('featured_areas')
          .insert([formData]);

        if (error) throw error;
      }

      alert('Area saved successfully!');
      onSave();
    } catch (error) {
      console.error('Error saving area:', error);
      alert('Error saving area');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {area ? 'Edit Featured Area' : 'Add New Featured Area'}
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">City</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C69C6D]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Area Name (English)</label>
              <input
                type="text"
                value={formData.area_name_en}
                onChange={(e) => setFormData({...formData, area_name_en: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C69C6D]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Area Name (Arabic)</label>
              <input
                type="text"
                value={formData.area_name_ar}
                onChange={(e) => setFormData({...formData, area_name_ar: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C69C6D]"
                dir="rtl"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Description (English)</label>
              <textarea
                value={formData.description_en}
                onChange={(e) => setFormData({...formData, description_en: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C69C6D]"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Description (Arabic)</label>
              <textarea
                value={formData.description_ar}
                onChange={(e) => setFormData({...formData, description_ar: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C69C6D]"
                rows={3}
                dir="rtl"
              />
            </div>
          </div>

          <ImageUpload
            label="Area Image"
            value={formData.image_url}
            onChange={(url) => setFormData({...formData, image_url: url})}
          />

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Listings Count</label>
              <input
                type="number"
                value={formData.listings_count}
                onChange={(e) => setFormData({...formData, listings_count: parseInt(e.target.value)})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C69C6D]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Order</label>
              <input
                type="number"
                value={formData.order_index}
                onChange={(e) => setFormData({...formData, order_index: parseInt(e.target.value)})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C69C6D]"
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({...formData, featured: e.target.checked})}
                  className="w-5 h-5"
                />
                <span className="text-sm font-bold text-gray-700">Featured</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSubmit}
            className="flex-1 px-6 py-3 bg-[#C69C6D] text-white rounded-lg font-semibold hover:bg-[#A67C52]"
          >
            Save Area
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
