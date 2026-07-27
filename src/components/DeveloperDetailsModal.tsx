import { X, Building2, TrendingUp, Award, MapPin, Phone, Mail, Globe, Calendar, Home, Image as ImageIcon, Video, ChevronLeft, ChevronRight, Users, Target, Briefcase, Shield, Facebook, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Developer, Project, DeveloperMedia, supabase } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { ProjectCard } from './ProjectCard';

interface DeveloperDetailsModalProps {
  developer: Developer;
  onClose: () => void;
  onProjectClick: (project: Project) => void;
}

export const DeveloperDetailsModal = ({ developer, onClose, onProjectClick }: DeveloperDetailsModalProps) => {
  const { language } = useLanguage();
  const [projects, setProjects] = useState<Project[]>([]);
  const [media, setMedia] = useState<DeveloperMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'media'>('overview');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    loadDeveloperData();
  }, [developer.id]);

  const loadDeveloperData = async () => {
    try {
      const [projectsRes, mediaRes] = await Promise.all([
        supabase
          .from('projects')
          .select(`
            *,
            developer:developers(*)
          `)
          .eq('developer_id', developer.id)
          .order('featured', { ascending: false })
          .order('created_at', { ascending: false }),
        supabase
          .from('developer_media')
          .select('*')
          .eq('developer_id', developer.id)
          .order('order_index'),
      ]);

      if (projectsRes.error) throw projectsRes.error;
      if (projectsRes.data) setProjects(projectsRes.data);

      if (mediaRes.error) throw mediaRes.error;
      if (mediaRes.data) setMedia(mediaRes.data);
    } catch (error) {
      console.error('Error loading developer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const images = media.filter(m => m.type === 'image');
  const videos = media.filter(m => m.type === 'video');

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden shadow-2xl animate-fade-in">
        <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
          <div className="relative">
            <div className="h-48 bg-gradient-to-br from-[#1B75BB] to-[#155a94] relative overflow-hidden">
              {images.length > 0 && (
                <img
                  src={images[currentImageIndex]?.url}
                  alt={language === 'en' ? developer.name_en : developer.name_ar}
                  className="w-full h-full object-cover opacity-30"
                />
              )}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 bg-white hover:bg-gray-100 rounded-full transition-colors z-20"
              >
                <X size={28} />
              </button>
            </div>

            <div className="container mx-auto px-6 -mt-16 relative">
              <div className="bg-white rounded-2xl shadow-xl p-6 flex items-start gap-6">
                <div className="w-32 h-32 bg-white rounded-xl shadow-lg overflow-hidden flex-shrink-0 border-4 border-white">
                  <img
                    src={developer.logo_url || 'https://images.pexels.com/photos/280222/pexels-photo-280222.jpeg?auto=compress&cs=tinysrgb&w=200'}
                    alt={language === 'en' ? developer.name_en : developer.name_ar}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1">
                  <h2 className="text-4xl font-bold text-gray-800 mb-2">
                    {language === 'en' ? developer.name_en : developer.name_ar}
                  </h2>
                  <p className="text-gray-600 text-lg mb-4">
                    {language === 'en' ? developer.description_en : developer.description_ar}
                  </p>

                  <div className="flex flex-wrap gap-4">
                    {developer.headquarters && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin size={18} className="text-[#1B75BB]" />
                        <span>{developer.headquarters}</span>
                      </div>
                    )}
                    {developer.phone && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone size={18} className="text-[#1B75BB]" />
                        <span>{developer.phone}</span>
                      </div>
                    )}
                    {developer.email && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail size={18} className="text-[#1B75BB]" />
                        <span>{developer.email}</span>
                      </div>
                    )}
                    {developer.website && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Globe size={18} className="text-[#1B75BB]" />
                        <a href={developer.website} target="_blank" rel="noopener noreferrer" className="hover:text-[#1B75BB]">
                          {language === 'en' ? 'Website' : 'الموقع'}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2 px-6 pb-4 mt-4 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'bg-[#1B75BB] text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Building2 size={20} />
              {language === 'en' ? 'Overview' : 'نظرة عامة'}
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                activeTab === 'projects'
                  ? 'bg-[#1B75BB] text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Home size={20} />
              {language === 'en' ? `Projects (${projects.length})` : `المشاريع (${projects.length})`}
            </button>
            <button
              onClick={() => setActiveTab('media')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                activeTab === 'media'
                  ? 'bg-[#1B75BB] text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <ImageIcon size={20} />
              {language === 'en' ? 'Media' : 'الوسائط'}
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-350px)]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl text-center">
                  <Calendar className="mx-auto mb-3 text-[#1B75BB]" size={32} />
                  <p className="text-3xl font-bold text-gray-800 mb-1">
                    {developer.years_experience || 0}+
                  </p>
                  <p className="text-gray-600 font-medium">
                    {language === 'en' ? 'Years' : 'سنة'}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl text-center">
                  <Building2 className="mx-auto mb-3 text-green-600" size={32} />
                  <p className="text-3xl font-bold text-gray-800 mb-1">
                    {developer.total_projects || 0}+
                  </p>
                  <p className="text-gray-600 font-medium">
                    {language === 'en' ? 'Projects' : 'مشاريع'}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl text-center">
                  <Award className="mx-auto mb-3 text-purple-600" size={32} />
                  <p className="text-3xl font-bold text-gray-800 mb-1">
                    {developer.delivered_projects || 0}
                  </p>
                  <p className="text-gray-600 font-medium">
                    {language === 'en' ? 'Delivered' : 'تم التسليم'}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl text-center">
                  <Home className="mx-auto mb-3 text-orange-600" size={32} />
                  <p className="text-3xl font-bold text-gray-800 mb-1">
                    {developer.total_units_delivered?.toLocaleString() || 0}
                  </p>
                  <p className="text-gray-600 font-medium">
                    {language === 'en' ? 'Units' : 'وحدة'}
                  </p>
                </div>
              </div>

              {/* About Section */}
              {((developer as any).about_en || (developer as any).about_ar) && (
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Building2 className="text-[#1B75BB]" />
                    {language === 'en' ? 'About Company' : 'عن الشركة'}
                  </h3>
                  <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">
                    {language === 'en' ? (developer as any).about_en : (developer as any).about_ar}
                  </p>
                </div>
              )}

              {/* Vision & Mission */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {((developer as any).vision_en || (developer as any).vision_ar) && (
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl">
                    <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <Target className="text-[#1B75BB]" />
                      {language === 'en' ? 'Vision' : 'الرؤية'}
                    </h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {language === 'en' ? (developer as any).vision_en : (developer as any).vision_ar}
                    </p>
                  </div>
                )}

                {((developer as any).mission_en || (developer as any).mission_ar) && (
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl">
                    <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <Briefcase className="text-green-600" />
                      {language === 'en' ? 'Mission' : 'الرسالة'}
                    </h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {language === 'en' ? (developer as any).mission_en : (developer as any).mission_ar}
                    </p>
                  </div>
                )}
              </div>

              {/* Portfolio */}
              {((developer as any).portfolio_en || (developer as any).portfolio_ar) && (
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="text-[#1B75BB]" />
                    {language === 'en' ? 'Portfolio' : 'نبذة عن الأعمال'}
                  </h3>
                  <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">
                    {language === 'en' ? (developer as any).portfolio_en : (developer as any).portfolio_ar}
                  </p>
                </div>
              )}

              {/* Partners */}
              {(developer as any).partners && (developer as any).partners.length > 0 && (
                <div className="bg-white border border-gray-200 p-6 rounded-xl">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Users className="text-[#1B75BB]" />
                    {language === 'en' ? 'Partners' : 'الشركاء'}
                  </h3>
                  <div className="space-y-2">
                    {(developer as any).partners.map((partner: any, index: number) => (
                      <div key={index} className="bg-blue-50 border-l-4 border-[#1B75BB] p-3 rounded">
                        <p className="text-gray-800 whitespace-pre-wrap">{partner.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Design Companies */}
              {(developer as any).design_companies && (developer as any).design_companies.length > 0 && (
                <div className="bg-white border border-gray-200 p-6 rounded-xl">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Briefcase className="text-green-600" />
                    {language === 'en' ? 'Design Companies' : 'شركات التصميم'}
                  </h3>
                  <div className="space-y-2">
                    {(developer as any).design_companies.map((company: any, index: number) => (
                      <div key={index} className="bg-green-50 border-l-4 border-green-500 p-3 rounded">
                        <p className="text-gray-800 whitespace-pre-wrap">{company.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Facility Management */}
              {(developer as any).facility_management && (developer as any).facility_management.length > 0 && (
                <div className="bg-white border border-gray-200 p-6 rounded-xl">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Building2 className="text-orange-600" />
                    {language === 'en' ? 'Facility Management' : 'إدارة المرافق'}
                  </h3>
                  <div className="space-y-2">
                    {(developer as any).facility_management.map((facility: any, index: number) => (
                      <div key={index} className="bg-orange-50 border-l-4 border-orange-500 p-3 rounded">
                        <p className="text-gray-800 whitespace-pre-wrap">{facility.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Certifications & Awards */}
              {(developer as any).certifications && (developer as any).certifications.length > 0 && (
                <div className="bg-white border border-gray-200 p-6 rounded-xl">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Shield className="text-yellow-600" />
                    {language === 'en' ? 'Certifications & Awards' : 'الشهادات والجوائز'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(developer as any).certifications.map((cert: string, index: number) => (
                      <div key={index} className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg flex items-center gap-2">
                        <Award className="text-yellow-600 flex-shrink-0" size={20} />
                        <p className="text-gray-800">{cert}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Social Media Links */}
              {((developer as any).facebook_url || (developer as any).instagram_url || (developer as any).linkedin_url || (developer as any).twitter_url || (developer as any).youtube_url) && (
                <div className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] p-6 rounded-xl">
                  <h3 className="text-xl font-bold text-white mb-4">
                    {language === 'en' ? 'Connect With Us' : 'تواصل معنا'}
                  </h3>
                  <div className="flex flex-wrap gap-4">
                    {(developer as any).facebook_url && (
                      <a
                        href={(developer as any).facebook_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-white text-[#1877F2] px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <Facebook size={20} />
                        <span className="font-medium">Facebook</span>
                      </a>
                    )}
                    {(developer as any).instagram_url && (
                      <a
                        href={(developer as any).instagram_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-white text-[#E4405F] px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <Instagram size={20} />
                        <span className="font-medium">Instagram</span>
                      </a>
                    )}
                    {(developer as any).linkedin_url && (
                      <a
                        href={(developer as any).linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-white text-[#0A66C2] px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <Linkedin size={20} />
                        <span className="font-medium">LinkedIn</span>
                      </a>
                    )}
                    {(developer as any).twitter_url && (
                      <a
                        href={(developer as any).twitter_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-white text-[#1DA1F2] px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <Twitter size={20} />
                        <span className="font-medium">Twitter</span>
                      </a>
                    )}
                    {(developer as any).youtube_url && (
                      <a
                        href={(developer as any).youtube_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-white text-[#FF0000] px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <Youtube size={20} />
                        <span className="font-medium">YouTube</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {images.length > 0 && (
                <div className="bg-gray-900 rounded-xl overflow-hidden relative">
                  <img
                    src={images[currentImageIndex]?.url}
                    alt={language === 'en' ? images[currentImageIndex]?.title_en : images[currentImageIndex]?.title_ar}
                    className="w-full h-96 object-cover"
                  />
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-30 hover:bg-opacity-50 text-white p-3 rounded-full transition-all"
                      >
                        <ChevronLeft size={24} />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-30 hover:bg-opacity-50 text-white p-3 rounded-full transition-all"
                      >
                        <ChevronRight size={24} />
                      </button>
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                        {images.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`w-3 h-3 rounded-full transition-all ${
                              index === currentImageIndex ? 'bg-[#1B75BB] w-8' : 'bg-white bg-opacity-50'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'projects' && (
            <div>
              {loading ? (
                <div className="text-center py-20">
                  <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#1B75BB]"></div>
                </div>
              ) : projects.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-xl text-gray-500">
                    {language === 'en' ? 'No projects available' : 'لا توجد مشاريع'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onViewDetails={onProjectClick}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'media' && (
            <div className="space-y-8">
              {images.length > 0 && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <ImageIcon className="text-[#1B75BB]" />
                    {language === 'en' ? 'Images' : 'الصور'}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {images.map((item) => (
                      <div key={item.id} className="rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow group">
                        <img
                          src={item.url}
                          alt={language === 'en' ? item.title_en : item.title_ar}
                          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        {(item.title_en || item.title_ar) && (
                          <div className="p-2 bg-gray-800 bg-opacity-75 text-white text-sm text-center">
                            {language === 'en' ? item.title_en : item.title_ar}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {videos.length > 0 && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Video className="text-[#1B75BB]" />
                    {language === 'en' ? 'Videos' : 'الفيديوهات'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {videos.map((item) => (
                      <div key={item.id} className="rounded-lg overflow-hidden shadow-lg">
                        <video controls className="w-full" src={item.url}>
                          {language === 'en' ? 'Your browser does not support the video tag.' : 'متصفحك لا يدعم تشغيل الفيديو.'}
                        </video>
                        {(item.title_en || item.title_ar) && (
                          <div className="p-2 bg-gray-800 text-white text-sm text-center">
                            {language === 'en' ? item.title_en : item.title_ar}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {images.length === 0 && videos.length === 0 && (
                <div className="text-center py-20">
                  <p className="text-xl text-gray-500">
                    {language === 'en' ? 'No media available' : 'لا توجد وسائط'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
