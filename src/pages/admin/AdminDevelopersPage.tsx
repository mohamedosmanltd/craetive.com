import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { EnhancedDeveloperFormModal } from '../../components/admin/EnhancedDeveloperFormModal';
import { supabase, Developer } from '../../lib/supabase';
import { useAdmin } from '../../contexts/AdminContext';
import {
  Building2,
  Plus,
  Edit,
  Trash2,
  Search,
  MapPin,
  Award,
  User,
} from 'lucide-react';

export const AdminDevelopersPage = () => {
  const [developers, setDevelopers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDeveloper, setEditingDeveloper] = useState<Developer | null>(null);
  const [allAdmins, setAllAdmins] = useState<any[]>([]);
  const [uploaderFilter, setUploaderFilter] = useState<string>('all');
  const { admin } = useAdmin();

  useEffect(() => {
    loadDevelopers();
  }, []);

  const loadDevelopers = async () => {
    try {
      const { data: devsData, error: devsError } = await supabase
        .from('developers')
        .select('*')
        .order('name_en');

      if (devsError) throw devsError;

      if (devsData) {
        const userIds = [...new Set(devsData.map(d => d.created_by_admin).filter(Boolean))];

        const { data: adminUsers } = await supabase
          .from('admin_users')
          .select('id, full_name, email')
          .in('id', userIds);

        const usersMap = new Map(adminUsers?.map(u => [u.id, u]) || []);

        const enrichedDevelopers = devsData.map(dev => ({
          ...dev,
          createdBy: dev.created_by_admin ? usersMap.get(dev.created_by_admin) : null
        }));

        setDevelopers(enrichedDevelopers);
        setAllAdmins(adminUsers || []);
      }
    } catch (error) {
      console.error('Error loading developers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this developer?')) return;

    try {
      const { error } = await supabase.from('developers').delete().eq('id', id);

      if (error) throw error;
      loadDevelopers();
    } catch (error) {
      console.error('Error deleting developer:', error);
      alert('Failed to delete developer');
    }
  };

  const filteredDevelopers = developers.filter((dev) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      dev.name_en.toLowerCase().includes(query) ||
      dev.name_ar.toLowerCase().includes(query);

    const matchesUploader = uploaderFilter === 'all' || dev.created_by_admin === uploaderFilter;

    return matchesSearch && matchesUploader;
  });

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-[#1B75BB] border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Building2 className="text-[#1B75BB]" size={36} />
              Developers Management
            </h1>
            <p className="text-gray-600 mt-2">Manage all real estate developers</p>
          </div>
          <button
            onClick={() => {
              setEditingDeveloper(null);
              setShowModal(true);
            }}
            className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:shadow-lg transition-all"
          >
            <Plus size={20} />
            Add Developer
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="mb-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search developers..."
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
              />
            </div>
            <select
              value={uploaderFilter}
              onChange={(e) => setUploaderFilter(e.target.value)}
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
            >
              <option value="all">All Creators</option>
              {allAdmins.map((admin) => (
                <option key={admin.id} value={admin.id}>
                  {admin.full_name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDevelopers.map((developer) => (
              <div
                key={developer.id}
                className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {developer.name_en}
                    </h3>
                    <p className="text-gray-600 text-sm">{developer.name_ar}</p>
                  </div>
                  <img
                    src={developer.logo_url || 'https://images.pexels.com/photos/280222/pexels-photo-280222.jpeg?auto=compress&cs=tinysrgb&w=200'}
                    alt={developer.name_en}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                </div>

                <div className="space-y-2 mb-4">
                  {developer.headquarters && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={16} />
                      {developer.headquarters}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Award size={16} />
                    {developer.years_experience}+ years experience
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-blue-50 p-2 rounded-lg text-center">
                    <p className="text-lg font-bold text-blue-600">{developer.total_projects || 0}</p>
                    <p className="text-xs text-gray-600">Projects</p>
                  </div>
                  <div className="bg-green-50 p-2 rounded-lg text-center">
                    <p className="text-lg font-bold text-green-600">{developer.delivered_projects || 0}</p>
                    <p className="text-xs text-gray-600">Delivered</p>
                  </div>
                  <div className="bg-orange-50 p-2 rounded-lg text-center">
                    <p className="text-lg font-bold text-orange-600">{developer.ongoing_projects || 0}</p>
                    <p className="text-xs text-gray-600">Ongoing</p>
                  </div>
                </div>

                {developer.createdBy && (
                  <div className="mb-4 flex items-center gap-2 text-sm">
                    <User size={14} className="text-[#1B75BB]" />
                    <span className="text-gray-600">Created by:</span>
                    <span className="font-semibold text-[#1B75BB]">{developer.createdBy.full_name}</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingDeveloper(developer);
                      setShowModal(true);
                    }}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
                  >
                    <Edit size={16} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(developer.id)}
                    className="flex-1 bg-red-600 text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-red-700 transition-colors"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredDevelopers.length === 0 && (
            <div className="text-center py-12">
              <Building2 size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">No developers found</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <EnhancedDeveloperFormModal
          developer={editingDeveloper}
          onClose={() => {
            setShowModal(false);
            setEditingDeveloper(null);
          }}
          onSuccess={loadDevelopers}
        />
      )}
    </AdminLayout>
  );
};
