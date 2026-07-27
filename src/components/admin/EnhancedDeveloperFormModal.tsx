import { useState, useEffect } from 'react';
import { supabase, Developer, adminDataOperation } from '../../lib/supabase';
import { useAdmin } from '../../contexts/AdminContext';
import { X, Loader, Upload, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import ImageUpload from '../ImageUpload';
import MultiImageUpload from '../MultiImageUpload';
import { VideoUpload } from '../VideoUpload';

interface DeveloperFormModalProps {
  developer?: Developer | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const EnhancedDeveloperFormModal = ({ developer, onClose, onSuccess }: DeveloperFormModalProps) => {
  const [loading, setLoading] = useState(false);
  const { admin } = useAdmin();

  const [formData, setFormData] = useState({
    name_en: '',
    name_ar: '',
    description_en: '',
    description_ar: '',
    about_en: '',
    about_ar: '',
    vision_en: '',
    vision_ar: '',
    mission_en: '',
    mission_ar: '',
    logo_url: '',
    headquarters: '',
    founded_year: new Date().getFullYear(),
    years_experience: 0,
    total_projects: 0,
    delivered_projects: 0,
    ongoing_projects: 0,
    total_units_delivered: 0,
    portfolio_en: '',
    portfolio_ar: '',
    category: '',
    facebook_url: '',
    instagram_url: '',
    linkedin_url: '',
    twitter_url: '',
    youtube_url: '',
    ceo_name: '',
    established_date: '',
    employees_count: 0,
    awards: [] as string[],
    partners: [] as any[],
    design_companies: [] as any[],
    facility_management: [] as any[],
    board_members: [] as any[],
    key_executives: [] as any[],
    certifications: [] as string[],
    gallery_images: [] as string[],
    featured: false,
    promotional_video_url: '',
    video_urls: [] as string[],
  });

  const [newPartner, setNewPartner] = useState('');
  const [newDesignCompany, setNewDesignCompany] = useState('');
  const [newFacility, setNewFacility] = useState('');
  const [newCertification, setNewCertification] = useState('');

  useEffect(() => {
    if (developer) {
      console.log('🟡 Loading developer into form:', developer);
      const dev = developer as any;

      console.log('🟡 Raw developer data:');
      console.log('  - partners:', dev.partners);
      console.log('  - design_companies:', dev.design_companies);
      console.log('  - facility_management:', dev.facility_management);
      console.log('  - certifications:', dev.certifications);

      const newFormData = {
        name_en: developer.name_en || '',
        name_ar: developer.name_ar || '',
        description_en: developer.description_en || '',
        description_ar: developer.description_ar || '',
        about_en: dev.about_en || '',
        about_ar: dev.about_ar || '',
        vision_en: dev.vision_en || '',
        vision_ar: dev.vision_ar || '',
        mission_en: dev.mission_en || '',
        mission_ar: dev.mission_ar || '',
        logo_url: developer.logo_url || '',
        headquarters: developer.headquarters || '',
        founded_year: developer.founded_year || new Date().getFullYear(),
        years_experience: developer.years_experience || 0,
        total_projects: developer.total_projects || 0,
        delivered_projects: developer.delivered_projects || 0,
        ongoing_projects: developer.ongoing_projects || 0,
        total_units_delivered: dev.total_units_delivered || 0,
        portfolio_en: dev.portfolio_en || '',
        portfolio_ar: dev.portfolio_ar || '',
        category: dev.category || '',
        facebook_url: dev.facebook_url || '',
        instagram_url: dev.instagram_url || '',
        linkedin_url: dev.linkedin_url || '',
        twitter_url: dev.twitter_url || '',
        youtube_url: dev.youtube_url || '',
        ceo_name: developer.ceo_name || '',
        established_date: dev.established_date || '',
        employees_count: developer.employees_count || 0,
        awards: dev.awards || [],
        partners: dev.partners || [],
        design_companies: dev.design_companies || [],
        facility_management: dev.facility_management || [],
        board_members: dev.board_members || [],
        key_executives: dev.key_executives || [],
        certifications: dev.certifications || [],
        gallery_images: dev.gallery_images || [],
        featured: developer.featured || false,
        promotional_video_url: dev.promotional_video_url || '',
        video_urls: dev.video_urls || [],
      };

      console.log('🟡 Form data after processing:');
      console.log('  - partners:', newFormData.partners);
      console.log('  - design_companies:', newFormData.design_companies);
      console.log('  - facility_management:', newFormData.facility_management);
      console.log('  - certifications:', newFormData.certifications);

      setFormData(newFormData);
    }
  }, [developer]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSave = {
        name_en: formData.name_en,
        name_ar: formData.name_ar,
        description_en: formData.description_en || null,
        description_ar: formData.description_ar || null,
        about_en: formData.about_en || null,
        about_ar: formData.about_ar || null,
        vision_en: formData.vision_en || null,
        vision_ar: formData.vision_ar || null,
        mission_en: formData.mission_en || null,
        mission_ar: formData.mission_ar || null,
        logo_url: formData.logo_url || null,
        headquarters: formData.headquarters || null,
        founded_year: formData.founded_year || null,
        years_experience: formData.years_experience || 0,
        total_projects: formData.total_projects || 0,
        delivered_projects: formData.delivered_projects || 0,
        ongoing_projects: formData.ongoing_projects || 0,
        total_units_delivered: formData.total_units_delivered || 0,
        portfolio_en: formData.portfolio_en || null,
        portfolio_ar: formData.portfolio_ar || null,
        category: formData.category || null,
        facebook_url: formData.facebook_url || null,
        instagram_url: formData.instagram_url || null,
        linkedin_url: formData.linkedin_url || null,
        twitter_url: formData.twitter_url || null,
        youtube_url: formData.youtube_url || null,
        ceo_name: formData.ceo_name || null,
        established_date: formData.established_date || null,
        employees_count: formData.employees_count || 0,
        awards: Array.isArray(formData.awards) ? formData.awards : [],
        partners: Array.isArray(formData.partners) ? formData.partners : [],
        design_companies: Array.isArray(formData.design_companies) ? formData.design_companies : [],
        facility_management: Array.isArray(formData.facility_management) ? formData.facility_management : [],
        board_members: Array.isArray(formData.board_members) ? formData.board_members : [],
        key_executives: Array.isArray(formData.key_executives) ? formData.key_executives : [],
        certifications: Array.isArray(formData.certifications) ? formData.certifications : [],
        gallery_images: Array.isArray(formData.gallery_images) ? formData.gallery_images : [],
        featured: formData.featured || false,
        promotional_video_url: formData.promotional_video_url || null,
        video_urls: formData.video_urls && formData.video_urls.length > 0 ? formData.video_urls : null,
        updated_at: new Date().toISOString(),
      };

      console.log('=== SAVING DEVELOPER DATA ===');
      console.log('Form data:', formData);
      console.log('Partners count:', formData.partners?.length || 0);
      console.log('Design companies count:', formData.design_companies?.length || 0);
      console.log('Facility management count:', formData.facility_management?.length || 0);
      console.log('Certifications count:', formData.certifications?.length || 0);
      console.log('Data to save:', JSON.stringify(dataToSave, null, 2));

      let result;
      if (developer) {
        console.log('Updating developer:', developer.id);
        result = await adminDataOperation('update', 'developers', dataToSave, developer.id);
        console.log('Update result:', result);
      } else {
        console.log('Creating new developer');
        result = await adminDataOperation('insert', 'developers', dataToSave);
        console.log('Insert result:', result);
      }

      console.log('=== SAVE SUCCESS ===');
      alert('Developer saved successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('=== ERROR SAVING DEVELOPER ===');
      console.error('Error details:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      alert(`Failed to save developer: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const addPartner = () => {
    console.log('🔵 addPartner called');
    console.log('🔵 newPartner value:', newPartner);
    console.log('🔵 current partners:', formData.partners);

    if (!newPartner || !newPartner.trim()) {
      console.log('❌ Partner text is empty');
      alert('Please enter a partner name');
      return;
    }

    const updatedPartners = [...formData.partners, { name: newPartner.trim() }];
    console.log('✅ Updated partners:', updatedPartners);

    setFormData({
      ...formData,
      partners: updatedPartners
    });

    setNewPartner('');
    console.log('✅ Partner added successfully');
  };

  const removePartner = (index: number) => {
    setFormData({
      ...formData,
      partners: formData.partners.filter((_, i) => i !== index)
    });
  };

  const addDesignCompany = () => {
    console.log('🔵 addDesignCompany called');
    console.log('🔵 newDesignCompany value:', newDesignCompany);
    console.log('🔵 current design_companies:', formData.design_companies);

    if (!newDesignCompany || !newDesignCompany.trim()) {
      console.log('❌ Design company text is empty');
      alert('Please enter a design company name');
      return;
    }

    const updatedCompanies = [...formData.design_companies, { name: newDesignCompany.trim() }];
    console.log('✅ Updated design companies:', updatedCompanies);

    setFormData({
      ...formData,
      design_companies: updatedCompanies
    });

    setNewDesignCompany('');
    console.log('✅ Design company added successfully');
  };

  const removeDesignCompany = (index: number) => {
    setFormData({
      ...formData,
      design_companies: formData.design_companies.filter((_, i) => i !== index)
    });
  };

  const addFacility = () => {
    console.log('🔵 addFacility called');
    console.log('🔵 newFacility value:', newFacility);
    console.log('🔵 current facility_management:', formData.facility_management);

    if (!newFacility || !newFacility.trim()) {
      console.log('❌ Facility text is empty');
      alert('Please enter a facility management company name');
      return;
    }

    const updatedFacilities = [...formData.facility_management, { name: newFacility.trim() }];
    console.log('✅ Updated facilities:', updatedFacilities);

    setFormData({
      ...formData,
      facility_management: updatedFacilities
    });

    setNewFacility('');
    console.log('✅ Facility added successfully');
  };

  const removeFacility = (index: number) => {
    setFormData({
      ...formData,
      facility_management: formData.facility_management.filter((_, i) => i !== index)
    });
  };

  const addCertification = () => {
    console.log('🔵 addCertification called');
    console.log('🔵 newCertification value:', newCertification);
    console.log('🔵 current certifications:', formData.certifications);

    if (!newCertification || !newCertification.trim()) {
      console.log('❌ Certification text is empty');
      alert('Please enter a certification or award');
      return;
    }

    const updatedCerts = [...formData.certifications, newCertification.trim()];
    console.log('✅ Updated certifications:', updatedCerts);

    setFormData({
      ...formData,
      certifications: updatedCerts
    });

    setNewCertification('');
    console.log('✅ Certification added successfully');
  };

  const removeCertification = (index: number) => {
    setFormData({
      ...formData,
      certifications: formData.certifications.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full my-8">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-2xl font-bold text-gray-900">
            {developer ? 'Edit Developer' : 'Add Developer'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8 max-h-[calc(100vh-200px)] overflow-y-auto">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Company Logo</h3>
            <ImageUpload
              label="Developer Logo"
              value={formData.logo_url}
              onChange={(url) => setFormData({ ...formData, logo_url: url })}
            />
          </div>

          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name (English) *</label>
                <input
                  type="text"
                  value={formData.name_en}
                  onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name (Arabic) *</label>
                <input
                  type="text"
                  value={formData.name_ar}
                  onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  required
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Description</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (English)</label>
                <textarea
                  value={formData.description_en}
                  onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (Arabic)</label>
                <textarea
                  value={formData.description_ar}
                  onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
                />
              </div>
            </div>
          </div>

          {/* About Company */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">About Company</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">About (English)</label>
                <textarea
                  value={formData.about_en}
                  onChange={(e) => setFormData({ ...formData, about_en: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-32"
                  placeholder="Detailed information about the company..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">About (Arabic)</label>
                <textarea
                  value={formData.about_ar}
                  onChange={(e) => setFormData({ ...formData, about_ar: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-32"
                  placeholder="معلومات تفصيلية عن الشركة..."
                />
              </div>
            </div>
          </div>

          {/* Vision & Mission */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Vision & Mission</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vision (English)</label>
                <textarea
                  value={formData.vision_en}
                  onChange={(e) => setFormData({ ...formData, vision_en: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vision (Arabic)</label>
                <textarea
                  value={formData.vision_ar}
                  onChange={(e) => setFormData({ ...formData, vision_ar: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mission (English)</label>
                <textarea
                  value={formData.mission_en}
                  onChange={(e) => setFormData({ ...formData, mission_en: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mission (Arabic)</label>
                <textarea
                  value={formData.mission_ar}
                  onChange={(e) => setFormData({ ...formData, mission_ar: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
                />
              </div>
            </div>
          </div>

          {/* Company Details */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Company Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Headquarters</label>
                <input
                  type="text"
                  value={formData.headquarters}
                  onChange={(e) => setFormData({ ...formData, headquarters: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">CEO Name</label>
                <input
                  type="text"
                  value={formData.ceo_name}
                  onChange={(e) => setFormData({ ...formData, ceo_name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Employees Count</label>
                <input
                  type="number"
                  value={formData.employees_count}
                  onChange={(e) => setFormData({ ...formData, employees_count: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Founded Year</label>
                <input
                  type="number"
                  value={formData.founded_year}
                  onChange={(e) => setFormData({ ...formData, founded_year: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="1900"
                  max={new Date().getFullYear()}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Years Experience</label>
                <input
                  type="number"
                  value={formData.years_experience}
                  onChange={(e) => setFormData({ ...formData, years_experience: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Project Statistics */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Project Statistics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Projects</label>
                <input
                  type="number"
                  value={formData.total_projects}
                  onChange={(e) => setFormData({ ...formData, total_projects: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Delivered Projects</label>
                <input
                  type="number"
                  value={formData.delivered_projects}
                  onChange={(e) => setFormData({ ...formData, delivered_projects: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ongoing Projects</label>
                <input
                  type="number"
                  value={formData.ongoing_projects}
                  onChange={(e) => setFormData({ ...formData, ongoing_projects: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Partners */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Partners</h3>
            <div className="flex gap-2 mb-3">
              <textarea
                value={newPartner}
                onChange={(e) => setNewPartner(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    addPartner();
                  }
                }}
                placeholder="Type partner name (Shift+Enter for new line, Enter to add)"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] min-h-[80px]"
              />
              <button
                type="button"
                onClick={addPartner}
                className="px-4 py-2 bg-[#1B75BB] text-white rounded-lg hover:bg-[#155a94] self-start"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="space-y-2">
              {formData.partners.map((partner, index) => (
                <div key={index} className="flex items-start gap-2 bg-blue-50 border border-blue-200 p-3 rounded-lg">
                  <span className="flex-1 text-sm text-gray-800 whitespace-pre-wrap">{partner.name}</span>
                  <button
                    type="button"
                    onClick={() => removePartner(index)}
                    className="text-red-500 hover:text-red-700 flex-shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Design Companies */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Design Companies</h3>
            <div className="flex gap-2 mb-3">
              <textarea
                value={newDesignCompany}
                onChange={(e) => setNewDesignCompany(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    addDesignCompany();
                  }
                }}
                placeholder="Type design company name (Shift+Enter for new line, Enter to add)"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] min-h-[80px]"
              />
              <button
                type="button"
                onClick={addDesignCompany}
                className="px-4 py-2 bg-[#1B75BB] text-white rounded-lg hover:bg-[#155a94] self-start"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="space-y-2">
              {formData.design_companies.map((company, index) => (
                <div key={index} className="flex items-start gap-2 bg-green-50 border border-green-200 p-3 rounded-lg">
                  <span className="flex-1 text-sm text-gray-800 whitespace-pre-wrap">{company.name}</span>
                  <button
                    type="button"
                    onClick={() => removeDesignCompany(index)}
                    className="text-red-500 hover:text-red-700 flex-shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Facility Management */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Facility Management</h3>
            <div className="flex gap-2 mb-3">
              <textarea
                value={newFacility}
                onChange={(e) => setNewFacility(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    addFacility();
                  }
                }}
                placeholder="Type facility name (Shift+Enter for new line, Enter to add)"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB] min-h-[80px]"
              />
              <button
                type="button"
                onClick={addFacility}
                className="px-4 py-2 bg-[#1B75BB] text-white rounded-lg hover:bg-[#155a94] self-start"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="space-y-2">
              {formData.facility_management.map((facility, index) => (
                <div key={index} className="flex items-start gap-2 bg-orange-50 border border-orange-200 p-3 rounded-lg">
                  <span className="flex-1 text-sm text-gray-800 whitespace-pre-wrap">{facility.name}</span>
                  <button
                    type="button"
                    onClick={() => removeFacility(index)}
                    className="text-red-500 hover:text-red-700 flex-shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Certifications & Awards</h3>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newCertification}
                onChange={(e) => setNewCertification(e.target.value)}
                placeholder="Add certification or award"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
              />
              <button
                type="button"
                onClick={addCertification}
                className="px-4 py-2 bg-[#1B75BB] text-white rounded-lg hover:bg-[#155a94]"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.certifications.map((cert, index) => (
                <div key={index} className="flex items-center gap-2 bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
                  <span className="text-sm">{cert}</span>
                  <button
                    type="button"
                    onClick={() => removeCertification(index)}
                    className="hover:text-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Social Media Links */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Social Media Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Facebook URL</label>
                <input
                  type="url"
                  value={formData.facebook_url}
                  onChange={(e) => setFormData({ ...formData, facebook_url: e.target.value })}
                  placeholder="https://facebook.com/yourpage"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Instagram URL</label>
                <input
                  type="url"
                  value={formData.instagram_url}
                  onChange={(e) => setFormData({ ...formData, instagram_url: e.target.value })}
                  placeholder="https://instagram.com/yourpage"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn URL</label>
                <input
                  type="url"
                  value={formData.linkedin_url}
                  onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                  placeholder="https://linkedin.com/company/yourcompany"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Twitter URL</label>
                <input
                  type="url"
                  value={formData.twitter_url}
                  onChange={(e) => setFormData({ ...formData, twitter_url: e.target.value })}
                  placeholder="https://twitter.com/yourpage"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">YouTube URL</label>
                <input
                  type="url"
                  value={formData.youtube_url}
                  onChange={(e) => setFormData({ ...formData, youtube_url: e.target.value })}
                  placeholder="https://youtube.com/@yourchannel"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
            </div>
          </div>

          {/* Gallery Images */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Gallery Images</h3>
            <MultiImageUpload
              value={formData.gallery_images}
              onChange={(images) => setFormData({ ...formData, gallery_images: images })}
              label="Upload Gallery Images"
              maxImages={10}
            />
          </div>

          {/* Promotional Video */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Media & Videos</h3>
            <VideoUpload
              value={formData.promotional_video_url}
              onChange={(url) => setFormData({ ...formData, promotional_video_url: url })}
              label="Promotional Video (Main Video)"
            />

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Videos (YouTube URLs)
              </label>
              {formData.video_urls.map((url, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => {
                      const newUrls = [...formData.video_urls];
                      newUrls[index] = e.target.value;
                      setFormData({ ...formData, video_urls: newUrls });
                    }}
                    placeholder="https://youtube.com/watch?v=..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newUrls = formData.video_urls.filter((_, i) => i !== index);
                      setFormData({ ...formData, video_urls: newUrls });
                    }}
                    className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setFormData({ ...formData, video_urls: [...formData.video_urls, ''] })}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2"
              >
                <Plus size={16} />
                Add Video URL
              </button>
            </div>
          </div>

          {/* Featured */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-5 h-5 text-[#1B75BB] rounded focus:ring-2 focus:ring-[#1B75BB]"
              />
              <span className="text-gray-700 font-medium">Featured Developer (Show on Homepage)</span>
            </label>
          </div>

          {/* Submit Buttons */}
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
                developer ? 'Update Developer' : 'Create Developer'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
