import { useState, useEffect, useRef } from 'react';
import { getAdminSupabaseClient, Developer, adminDataOperation } from '../../lib/supabase';
import { useAdmin } from '../../contexts/AdminContext';
import { X, Loader } from 'lucide-react';
import ImageUpload from '../ImageUpload';
import MultiImageUpload from '../MultiImageUpload';
import { MultiVideoUpload } from '../MultiVideoUpload';

interface Project {
  id: string;
  name_en: string;
  name_ar: string;
  location_en: string;
  location_ar: string;
  city: string;
  starting_price: number;
  main_image: string;
  developer_id: string;
}

interface ProjectFormModalProps {
  project?: Project | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ProjectFormModal = ({ project, onClose, onSuccess }: ProjectFormModalProps) => {
  const [loading, setLoading] = useState(false);
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [compounds, setCompounds] = useState<any[]>([]);
  const [areas, setAreas] = useState<any[]>([]);
  const [compoundSearch, setCompoundSearch] = useState('');
  const [showCompoundDropdown, setShowCompoundDropdown] = useState(false);
  const compoundDropdownRef = useRef<HTMLDivElement>(null);
  const [developerSearch, setDeveloperSearch] = useState('');
  const [showDeveloperDropdown, setShowDeveloperDropdown] = useState(false);
  const developerDropdownRef = useRef<HTMLDivElement>(null);
  const [areaSearch, setAreaSearch] = useState('');
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const areaDropdownRef = useRef<HTMLDivElement>(null);
  const { admin } = useAdmin();
  const [formData, setFormData] = useState({
    name_en: '',
    name_ar: '',
    description_en: '',
    description_ar: '',
    location_en: '',
    location_ar: '',
    city: 'New Cairo',
    type: '',
    category: '',
    status: 'active',
    min_price: 0,
    max_price: 0,
    starting_price: 0,
    main_image: '',
    master_plan_image: '',
    developer_id: '',
    compound_id: null as string | null,
    amenities_en: '',
    amenities_ar: '',
    delivery_date: '',
    handover_date: '',
    total_units: 0,
    available_units: 0,
    compound_area: 0,
    project_area: 0,
    green_space_percentage: 0,
    unit_types: [] as string[],
    finishing_types: [] as string[],
    transportation: [] as string[],
    featured: false,
    is_featured: false,
    featured_order: 0,
    video_url: '',
    video_urls: [] as string[],
    virtual_tour_url: '',
    brochure_url: '',
    gallery_images: [] as string[],
    master_plan_images: [] as string[],
    payment_plan_images: [] as string[],
    unit_images: {},
    payment_plans: {},
    available_units_details: {},
    floor_plans: {},
    nearby_landmarks: {},
    location_lat: undefined as number | undefined,
    location_lng: undefined as number | undefined,
    location_address_en: '',
    location_address_ar: '',
    location_map_url: '',
    distances: {},
    creative_phone: '',
    creative_whatsapp: '',
    creative_email: '',
    sales_rep_name: '',
    sales_rep_phone: '',
    project_phase: '',
    completion_percentage: 0,
    down_payment_percentage: 0,
    installment_years: 0,
    maintenance_fees: 0,
    roi_expected: 0,
  });

  useEffect(() => {
    loadDevelopers();
    loadCompounds();
    loadAreas();

    const handleClickOutside = (event: MouseEvent) => {
      if (compoundDropdownRef.current && !compoundDropdownRef.current.contains(event.target as Node)) {
        setShowCompoundDropdown(false);
      }
      if (developerDropdownRef.current && !developerDropdownRef.current.contains(event.target as Node)) {
        setShowDeveloperDropdown(false);
      }
      if (areaDropdownRef.current && !areaDropdownRef.current.contains(event.target as Node)) {
        setShowAreaDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (project) {
      const proj = project as any;

      if (proj.developer_id && developers.length > 0) {
        const selectedDeveloper = developers.find((d: any) => d.id === proj.developer_id);
        if (selectedDeveloper) {
          setDeveloperSearch(selectedDeveloper.name_en);
        }
      }

      if (proj.compound_id && compounds.length > 0) {
        const selectedCompound = compounds.find((c: any) => c.id === proj.compound_id);
        if (selectedCompound) {
          setCompoundSearch(`${selectedCompound.name_en} - ${selectedCompound.areas?.name_en || ''}`);
        }
      } else {
        setCompoundSearch('No Compound (Standalone Project)');
      }

      if (proj.location_en && areas.length > 0) {
        setAreaSearch(proj.location_en);
      }

      setFormData({
        name_en: project.name_en || '',
        name_ar: project.name_ar || '',
        description_en: proj.description_en || '',
        description_ar: proj.description_ar || '',
        location_en: project.location_en || '',
        location_ar: project.location_ar || '',
        city: project.city || 'New Cairo',
        type: proj.type || '',
        category: proj.category || '',
        status: proj.status || 'available',
        min_price: proj.min_price || 0,
        max_price: proj.max_price || 0,
        starting_price: project.starting_price || 0,
        main_image: project.main_image || '',
        master_plan_image: proj.master_plan_image || '',
        developer_id: project.developer_id || '',
        compound_id: proj.compound_id || null,
        amenities_en: Array.isArray(proj.amenities_en) ? proj.amenities_en.join(', ') : '',
        amenities_ar: Array.isArray(proj.amenities_ar) ? proj.amenities_ar.join(', ') : '',
        delivery_date: proj.delivery_date || '',
        handover_date: proj.handover_date || '',
        total_units: proj.total_units || 0,
        available_units: proj.available_units || 0,
        compound_area: proj.compound_area || 0,
        project_area: proj.project_area || 0,
        green_space_percentage: proj.green_space_percentage || 0,
        unit_types: proj.unit_types || [],
        finishing_types: proj.finishing_types || [],
        transportation: proj.transportation || [],
        featured: proj.featured || false,
        is_featured: proj.is_featured || false,
        featured_order: proj.featured_order || 0,
        video_url: proj.video_url || '',
        video_urls: proj.video_urls || [],
        virtual_tour_url: proj.virtual_tour_url || '',
        brochure_url: proj.brochure_url || '',
        gallery_images: proj.gallery_images || [],
        master_plan_images: proj.master_plan_images || [],
        payment_plan_images: proj.payment_plan_images || [],
        unit_images: proj.unit_images || {},
        payment_plans: proj.payment_plans || {},
        available_units_details: proj.available_units_details || {},
        floor_plans: proj.floor_plans || {},
        nearby_landmarks: proj.nearby_landmarks || {},
        location_lat: proj.location_lat,
        location_lng: proj.location_lng,
        location_address_en: proj.location_address_en || '',
        location_address_ar: proj.location_address_ar || '',
        location_map_url: proj.location_map_url || '',
        distances: proj.distances || {},
        creative_phone: proj.creative_phone || '',
        creative_whatsapp: proj.creative_whatsapp || '',
        creative_email: proj.creative_email || '',
        sales_rep_name: proj.sales_rep_name || '',
        sales_rep_phone: proj.sales_rep_phone || '',
        project_phase: proj.project_phase || '',
        completion_percentage: proj.completion_percentage || 0,
        down_payment_percentage: proj.down_payment_percentage || 0,
        installment_years: proj.installment_years || 0,
        maintenance_fees: proj.maintenance_fees || 0,
        roi_expected: proj.roi_expected || 0,
      });
    }
  }, [project, compounds, developers, areas]);

  const loadDevelopers = async () => {
    try {
      const supabase = getAdminSupabaseClient();

      const adminUser = localStorage.getItem('admin_user');
      if (adminUser) {
        const user = JSON.parse(adminUser);
        const { error: contextError } = await supabase.rpc('set_admin_context', { admin_id: user.id });
        if (contextError) {
          console.warn('Failed to set admin context:', contextError);
        }
      }

      const { data, error } = await supabase
        .from('developers')
        .select('*')
        .order('name_en');

      if (error) {
        console.error('Error loading developers:', error);
        throw error;
      }
      if (data) {
        console.log('Loaded developers:', data.length);
        setDevelopers(data);
      }
    } catch (error) {
      console.error('Error loading developers:', error);
    }
  };

  const loadCompounds = async () => {
    try {
      const supabase = getAdminSupabaseClient();

      const adminUser = localStorage.getItem('admin_user');
      if (adminUser) {
        const user = JSON.parse(adminUser);
        const { error: contextError } = await supabase.rpc('set_admin_context', { admin_id: user.id });
        if (contextError) {
          console.warn('Failed to set admin context:', contextError);
        }
      }

      const { data, error } = await supabase
        .from('compounds')
        .select('*, areas(name_en)')
        .eq('is_active', true)
        .order('order_index');

      if (error) {
        console.error('Error loading compounds:', error);
        throw error;
      }
      if (data) {
        console.log('Loaded compounds:', data.length);
        setCompounds(data);
      }
    } catch (error) {
      console.error('Error loading compounds:', error);
    }
  };

  const loadAreas = async () => {
    try {
      const supabase = getAdminSupabaseClient();

      const adminUser = localStorage.getItem('admin_user');
      if (adminUser) {
        const user = JSON.parse(adminUser);
        const { error: contextError } = await supabase.rpc('set_admin_context', { admin_id: user.id });
        if (contextError) {
          console.warn('Failed to set admin context:', contextError);
        }
      }

      const { data, error } = await supabase
        .from('areas')
        .select('*')
        .eq('is_active', true)
        .order('order_index');

      if (error) {
        console.error('Error loading areas:', error);
        throw error;
      }
      if (data) {
        console.log('Loaded areas:', data.length);
        setAreas(data);
      }
    } catch (error) {
      console.error('Error loading areas:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const amenities_en = formData.amenities_en.split(',').map(a => a.trim()).filter(Boolean);
      const amenities_ar = formData.amenities_ar.split(',').map(a => a.trim()).filter(Boolean);

      console.log('🔍 Form Data before save:', {
        compound_id: formData.compound_id,
        compound_id_type: typeof formData.compound_id,
        compound_id_value: JSON.stringify(formData.compound_id)
      });

      const projectData: any = {
        name_en: formData.name_en,
        name_ar: formData.name_ar,
        description_en: formData.description_en,
        description_ar: formData.description_ar,
        location_en: formData.location_en,
        location_ar: formData.location_ar,
        city: formData.city,
        type: formData.type || null,
        category: formData.category || null,
        status: formData.status || 'active',
        min_price: formData.min_price || 0,
        max_price: formData.max_price || 0,
        main_image: formData.main_image,
        master_plan_image: formData.master_plan_image || null,
        developer_id: formData.developer_id,
        compound_id: formData.compound_id || null,
        amenities_en,
        amenities_ar,
        delivery_date: formData.delivery_date || null,
        handover_date: formData.handover_date || null,
        total_units: formData.total_units || 0,
        available_units: formData.available_units || 0,
        compound_area: formData.compound_area || 0,
        project_area: formData.project_area || 0,
        green_space_percentage: formData.green_space_percentage || 0,
        unit_types: formData.unit_types || [],
        finishing_types: formData.finishing_types || [],
        transportation: formData.transportation || [],
        featured: formData.featured || false,
        is_featured: formData.is_featured || false,
        featured_order: formData.featured_order || 0,
        video_url: formData.video_url || null,
        video_urls: formData.video_urls || [],
        virtual_tour_url: formData.virtual_tour_url || null,
        brochure_url: formData.brochure_url || null,
        gallery_images: formData.gallery_images || [],
        master_plan_images: formData.master_plan_images || [],
        payment_plan_images: formData.payment_plan_images || [],
        unit_images: formData.unit_images || {},
        payment_plans: formData.payment_plans || {},
        available_units_details: formData.available_units_details || {},
        floor_plans: formData.floor_plans || {},
        nearby_landmarks: formData.nearby_landmarks || {},
        location_lat: formData.location_lat || null,
        location_lng: formData.location_lng || null,
        location_address_en: formData.location_address_en || null,
        location_address_ar: formData.location_address_ar || null,
        location_map_url: formData.location_map_url || null,
        distances: formData.distances || {},
        creative_phone: formData.creative_phone || null,
        creative_whatsapp: formData.creative_whatsapp || null,
        creative_email: formData.creative_email || null,
        sales_rep_name: formData.sales_rep_name || null,
        sales_rep_phone: formData.sales_rep_phone || null,
        project_phase: formData.project_phase || null,
        completion_percentage: formData.completion_percentage || 0,
        down_payment_percentage: formData.down_payment_percentage || 0,
        installment_years: formData.installment_years || 0,
        maintenance_fees: formData.maintenance_fees || 0,
        roi_expected: formData.roi_expected || 0,
      };

      console.log('🔍 Project Data to send:', {
        compound_id: projectData.compound_id,
        compound_id_type: typeof projectData.compound_id,
        compound_id_value: JSON.stringify(projectData.compound_id)
      });

      if (projectData.compound_id === '') {
        console.error('❌ Empty string detected in compound_id! Converting to null');
        projectData.compound_id = null;
      }

      if (project) {
        await adminDataOperation('update', 'projects', projectData, project.id);
      } else {
        await adminDataOperation('insert', 'projects', projectData);
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving project:', error);
      alert(error.message || 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {project ? 'Edit Project' : 'Add Project'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="relative" ref={developerDropdownRef}>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Developer *
            </label>
            <input
              type="text"
              value={developerSearch}
              onChange={(e) => {
                setDeveloperSearch(e.target.value);
                setShowDeveloperDropdown(true);
              }}
              onFocus={() => setShowDeveloperDropdown(true)}
              placeholder="Type to search developers..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              required
            />
            {showDeveloperDropdown && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                {developers
                  .filter((dev: Developer) =>
                    dev.name_en.toLowerCase().includes(developerSearch.toLowerCase()) ||
                    dev.name_ar?.toLowerCase().includes(developerSearch.toLowerCase())
                  )
                  .map((dev: Developer) => (
                    <div
                      key={dev.id}
                      onClick={() => {
                        setFormData({ ...formData, developer_id: dev.id });
                        setDeveloperSearch(dev.name_en);
                        setShowDeveloperDropdown(false);
                      }}
                      className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100"
                    >
                      <div className="font-medium text-gray-900">{dev.name_en}</div>
                      {dev.name_ar && (
                        <div className="text-sm text-gray-500">{dev.name_ar}</div>
                      )}
                    </div>
                  ))}
                {developers.filter((dev: Developer) =>
                  dev.name_en.toLowerCase().includes(developerSearch.toLowerCase()) ||
                  dev.name_ar?.toLowerCase().includes(developerSearch.toLowerCase())
                ).length === 0 && developerSearch && (
                  <div className="px-4 py-3 text-gray-500 text-center">
                    No developers found matching "{developerSearch}"
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="relative" ref={compoundDropdownRef}>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Compound (Optional)
            </label>
            <input
              type="text"
              value={compoundSearch}
              onChange={(e) => {
                setCompoundSearch(e.target.value);
                setShowCompoundDropdown(true);
              }}
              onFocus={() => setShowCompoundDropdown(true)}
              placeholder="Type to search compounds..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
            />
            {showCompoundDropdown && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                <div
                  onClick={() => {
                    setFormData({ ...formData, compound_id: null });
                    setCompoundSearch('No Compound (Standalone Project)');
                    setShowCompoundDropdown(false);
                  }}
                  className="px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-200 font-medium"
                >
                  No Compound (Standalone Project)
                </div>
                {compounds
                  .filter((compound: any) =>
                    compound.name_en.toLowerCase().includes(compoundSearch.toLowerCase()) ||
                    compound.areas?.name_en?.toLowerCase().includes(compoundSearch.toLowerCase())
                  )
                  .map((compound: any) => (
                    <div
                      key={compound.id}
                      onClick={() => {
                        setFormData({ ...formData, compound_id: compound.id });
                        setCompoundSearch(`${compound.name_en} - ${compound.areas?.name_en || ''}`);
                        setShowCompoundDropdown(false);
                      }}
                      className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100"
                    >
                      <div className="font-medium text-gray-900">{compound.name_en}</div>
                      {compound.areas?.name_en && (
                        <div className="text-sm text-gray-500">{compound.areas.name_en}</div>
                      )}
                    </div>
                  ))}
                {compounds.filter((compound: any) =>
                  compound.name_en.toLowerCase().includes(compoundSearch.toLowerCase()) ||
                  compound.areas?.name_en?.toLowerCase().includes(compoundSearch.toLowerCase())
                ).length === 0 && compoundSearch && (
                  <div className="px-4 py-3 text-gray-500 text-center">
                    No compounds found matching "{compoundSearch}"
                  </div>
                )}
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Type to search and select a compound, or leave empty for standalone projects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Name (English) *
              </label>
              <input
                type="text"
                value={formData.name_en}
                onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Name (Arabic) *
              </label>
              <input
                type="text"
                value={formData.name_ar}
                onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description (English)
              </label>
              <textarea
                value={formData.description_en}
                onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description (Arabic)
              </label>
              <textarea
                value={formData.description_ar}
                onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
              />
            </div>
          </div>

          <div className="relative" ref={areaDropdownRef}>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Area / Location *
            </label>
            <input
              type="text"
              value={areaSearch}
              onChange={(e) => {
                setAreaSearch(e.target.value);
                setShowAreaDropdown(true);
              }}
              onFocus={() => setShowAreaDropdown(true)}
              placeholder="Type to search areas (e.g., New Cairo, 6th October)..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              required
            />
            {showAreaDropdown && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                {areas
                  .filter((area: any) =>
                    area.name_en.toLowerCase().includes(areaSearch.toLowerCase()) ||
                    area.name_ar?.toLowerCase().includes(areaSearch.toLowerCase())
                  )
                  .map((area: any) => (
                    <div
                      key={area.id}
                      onClick={() => {
                        setFormData({
                          ...formData,
                          location_en: area.name_en,
                          location_ar: area.name_ar || area.name_en
                        });
                        setAreaSearch(area.name_en);
                        setShowAreaDropdown(false);
                      }}
                      className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100"
                    >
                      <div className="font-medium text-gray-900">{area.name_en}</div>
                      {area.name_ar && (
                        <div className="text-sm text-gray-500">{area.name_ar}</div>
                      )}
                    </div>
                  ))}
                {areas.filter((area: any) =>
                  area.name_en.toLowerCase().includes(areaSearch.toLowerCase()) ||
                  area.name_ar?.toLowerCase().includes(areaSearch.toLowerCase())
                ).length === 0 && areaSearch && (
                  <div className="px-4 py-3 text-gray-500 text-center">
                    No areas found matching "{areaSearch}"
                  </div>
                )}
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Select from existing areas or type a custom location
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <select
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              >
                <option value="">Select Area</option>
                {areas.map((area: any) => (
                  <option key={area.id} value={area.name_en}>
                    {area.name_en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-xl mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📍 Google Maps Location</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Address (English)
                </label>
                <input
                  type="text"
                  value={formData.location_address_en}
                  onChange={(e) => setFormData({ ...formData, location_address_en: e.target.value })}
                  placeholder="123 Main Street, New Cairo, Egypt"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Address (Arabic)
                </label>
                <input
                  type="text"
                  value={formData.location_address_ar}
                  onChange={(e) => setFormData({ ...formData, location_address_ar: e.target.value })}
                  placeholder="123 الشارع الرئيسي، القاهرة الجديدة، مصر"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  dir="rtl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Latitude
                </label>
                <input
                  type="number"
                  step="0.00000001"
                  value={formData.location_lat || ''}
                  onChange={(e) => setFormData({ ...formData, location_lat: e.target.value ? parseFloat(e.target.value) : undefined })}
                  placeholder="30.0444"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Longitude
                </label>
                <input
                  type="number"
                  step="0.00000001"
                  value={formData.location_lng || ''}
                  onChange={(e) => setFormData({ ...formData, location_lng: e.target.value ? parseFloat(e.target.value) : undefined })}
                  placeholder="31.2357"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google Maps Embed URL
                </label>
                <input
                  type="url"
                  value={formData.location_map_url}
                  onChange={(e) => setFormData({ ...formData, location_map_url: e.target.value })}
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              💡 Get embed URL: <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="text-[#1B75BB] hover:underline">Google Maps</a> → Find location → Share → Embed a map → Copy iframe src URL
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Types *
              </label>
              <input
                type="text"
                value={formData.unit_types.join(', ')}
                onChange={(e) => setFormData({ ...formData, unit_types: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                placeholder="Apartments, Villas, Townhouses"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Price (EGP) *
              </label>
              <input
                type="number"
                value={formData.min_price}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setFormData({ ...formData, min_price: value, starting_price: value });
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
                min="0"
                placeholder="e.g., 2000000"
              />
              <p className="text-xs text-gray-500 mt-1">Minimum unit price</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Price (EGP) *
              </label>
              <input
                type="number"
                value={formData.max_price}
                onChange={(e) => setFormData({ ...formData, max_price: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
                min="0"
                placeholder="e.g., 8000000"
              />
              <p className="text-xs text-gray-500 mt-1">Maximum unit price</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delivery Date
              </label>
              <input
                type="date"
                value={formData.delivery_date}
                onChange={(e) => setFormData({ ...formData, delivery_date: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              />
              <p className="text-xs text-gray-500 mt-1">Expected delivery</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Units
              </label>
              <input
                type="number"
                value={formData.total_units}
                onChange={(e) => setFormData({ ...formData, total_units: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Units
              </label>
              <input
                type="number"
                value={formData.available_units}
                onChange={(e) => setFormData({ ...formData, available_units: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                min="0"
              />
            </div>
          </div>

          <ImageUpload
            label="Main Project Image *"
            value={formData.main_image}
            onChange={(url) => setFormData({ ...formData, main_image: url })}
          />

          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Gallery Images</h3>
            <MultiImageUpload
              value={formData.gallery_images}
              onChange={(images) => setFormData({ ...formData, gallery_images: images })}
              label="Upload Gallery Images"
              maxImages={10}
            />
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Master Plan Images</h3>
            <MultiImageUpload
              value={formData.master_plan_images}
              onChange={(images) => setFormData({ ...formData, master_plan_images: images })}
              label="Upload Master Plan Images"
              maxImages={10}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amenities (English)
              </label>
              <textarea
                value={formData.amenities_en}
                onChange={(e) => setFormData({ ...formData, amenities_en: e.target.value })}
                placeholder="Separate with commas: Pool, Gym, Spa"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amenities (Arabic)
              </label>
              <textarea
                value={formData.amenities_ar}
                onChange={(e) => setFormData({ ...formData, amenities_ar: e.target.value })}
                placeholder="افصل بفواصل: حمام سباحة، جيم، سبا"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-20"
              />
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Videos (Optional)</h3>
            <MultiVideoUpload
              value={formData.video_urls}
              onChange={(urls) => setFormData({ ...formData, video_urls: urls })}
              label="Project Videos"
              maxVideos={5}
            />
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-5 h-5 text-[#1B75BB] rounded focus:ring-2 focus:ring-[#1B75BB]"
              />
              <span className="text-gray-700 font-medium">Featured Project</span>
            </label>
          </div>

          <div className="flex gap-4 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#1B75BB] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#155a94] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  Saving...
                </>
              ) : (
                project ? 'Update Project' : 'Create Project'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
