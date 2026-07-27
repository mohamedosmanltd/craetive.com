import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ProjectFormModal } from '../../components/admin/ProjectFormModal';
import { supabase } from '../../lib/supabase';
import { useAdmin } from '../../contexts/AdminContext';
import {
  FolderKanban,
  Plus,
  Edit,
  Trash2,
  Search,
  MapPin,
  DollarSign,
  Star,
  User,
} from 'lucide-react';

interface Project {
  id: string;
  name_en: string;
  name_ar: string;
  location_en: string;
  location_ar: string;
  city: string;
  min_price: number;
  max_price: number;
  main_image: string;
  developer_id: string;
  is_featured?: boolean;
  unit_types?: string[];
  created_by_admin?: string;
  createdBy?: any;
}

export const AdminProjectsPage = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [allAdmins, setAllAdmins] = useState<any[]>([]);
  const [uploaderFilter, setUploaderFilter] = useState<string>('all');
  const { admin } = useAdmin();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    console.log('🔵 Loading projects...');
    try {
      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select('*')
        .order('name_en');

      console.log('🔵 Projects data:', projectsData);
      console.log('🔵 Projects error:', projectsError);

      if (projectsError) {
        console.error('❌ Error fetching projects:', projectsError);
        throw projectsError;
      }

      if (projectsData) {
        const userIds = [...new Set(projectsData.map(p => p.created_by_admin).filter(Boolean))];

        const { data: adminUsers } = await supabase
          .from('admin_users')
          .select('id, full_name, email')
          .in('id', userIds);

        const usersMap = new Map(adminUsers?.map(u => [u.id, u]) || []);

        const enrichedProjects = projectsData.map(project => ({
          ...project,
          createdBy: project.created_by_admin ? usersMap.get(project.created_by_admin) : null
        }));

        setProjects(enrichedProjects);
        setAllAdmins(adminUsers || []);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      const supabase = getAdminSupabaseClient();

      const adminUser = localStorage.getItem('admin_user');
      if (adminUser) {
        const user = JSON.parse(adminUser);
        await supabase.rpc('set_admin_context', { admin_id: user.id }).catch(() => {});
      }

      const { error } = await supabase.from('projects').delete().eq('id', id);

      if (error) throw error;
      loadProjects();
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Failed to delete project');
    }
  };

  const toggleFeatured = async (id: string, currentValue: boolean) => {
    try {
      const supabase = getAdminSupabaseClient();

      const adminUser = localStorage.getItem('admin_user');
      if (adminUser) {
        const user = JSON.parse(adminUser);
        await supabase.rpc('set_admin_context', { admin_id: user.id }).catch(() => {});
      }

      const { error } = await supabase
        .from('projects')
        .update({ is_featured: !currentValue })
        .eq('id', id);

      if (error) throw error;
      loadProjects();
    } catch (error) {
      console.error('Error toggling featured:', error);
      alert('Failed to update featured status');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const filteredProjects = projects.filter((project) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      project.name_en.toLowerCase().includes(query) ||
      project.name_ar.toLowerCase().includes(query) ||
      project.city.toLowerCase().includes(query);

    const matchesUploader = uploaderFilter === 'all' || project.created_by_admin === uploaderFilter;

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
              <FolderKanban className="text-[#1B75BB]" size={36} />
              Projects Management
            </h1>
            <p className="text-gray-600 mt-2">Manage all real estate projects</p>
          </div>
          <button
            onClick={() => {
              setEditingProject(null);
              setShowModal(true);
            }}
            className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:shadow-lg transition-all"
          >
            <Plus size={20} />
            Add Project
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
                placeholder="Search projects..."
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

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Project</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Location</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Price Range</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Property Types</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Creator</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={project.main_image}
                          alt={project.name_en}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-gray-900">{project.name_en}</p>
                            {project.is_featured && (
                              <Star size={16} className="text-yellow-500 fill-yellow-500" />
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{project.name_ar}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-700">
                        <MapPin size={16} />
                        <span>{project.city}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-[#1B75BB] font-bold">
                        <DollarSign size={16} />
                        {project.min_price ? formatPrice(project.min_price) : 'N/A'}
                        {project.max_price && project.max_price !== project.min_price && (
                          <span className="text-sm"> - {formatPrice(project.max_price)}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-700">{Array.isArray(project.unit_types) ? project.unit_types.join(', ') : project.unit_types}</span>
                    </td>
                    <td className="px-6 py-4">
                      {project.createdBy && (
                        <div className="flex items-center gap-2 text-sm">
                          <User size={14} className="text-[#1B75BB]" />
                          <span className="font-semibold text-[#1B75BB]">{project.createdBy.full_name}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => toggleFeatured(project.id, project.is_featured || false)}
                          className={`p-2 rounded-lg transition-colors ${
                            project.is_featured
                              ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                          title={project.is_featured ? 'Remove from featured' : 'Add to featured'}
                        >
                          <Star size={16} className={project.is_featured ? 'fill-white' : ''} />
                        </button>
                        <button
                          onClick={() => {
                            setEditingProject(project);
                            setShowModal(true);
                          }}
                          className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(project.id)}
                          className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-12">
              <FolderKanban size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">No projects found</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <ProjectFormModal
          project={editingProject}
          onClose={() => {
            setShowModal(false);
            setEditingProject(null);
          }}
          onSuccess={loadProjects}
        />
      )}
    </AdminLayout>
  );
};
