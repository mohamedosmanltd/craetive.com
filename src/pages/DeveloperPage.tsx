import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Developer, Project, DeveloperMedia, supabase } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { SEOHead, generatePropertyStructuredData } from '../components/SEOHead';
import { Building2, Award, MapPin, Phone, Mail, Globe, Calendar, Home, TrendingUp, ChevronLeft, ChevronRight, ArrowLeft, Loader, Users, Facebook, Instagram, Linkedin, Twitter, Youtube, Target, Eye, Briefcase, Shield } from 'lucide-react';
import { ProjectCard } from '../components/ProjectCard';

export const DeveloperPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [developer, setDeveloper] = useState<Developer | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [media, setMedia] = useState<DeveloperMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) {
      loadDeveloperData(id);
    }
  }, [id]);


  const loadDeveloperData = async (developerId: string) => {
    try {
      const [devRes, projectsRes, mediaRes] = await Promise.all([
        supabase.from('developers').select('*').eq('id', developerId).maybeSingle(),
        supabase.from('projects').select('*, developer:developers(*)').eq('developer_id', developerId).order('featured', { ascending: false }),
        supabase.from('developer_media').select('*').eq('developer_id', developerId).order('order_index'),
      ]);

      if (devRes.data) setDeveloper(devRes.data);
      if (projectsRes.data) setProjects(projectsRes.data);
      if (mediaRes.data) setMedia(mediaRes.data);
    } catch (error) {
      console.error('Error loading developer:', error);
    } finally {
      setLoading(false);
    }
  };

  const images = media.filter(m => m.type === 'image');

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="animate-spin text-[#1B75BB]" size={48} />
      </div>
    );
  }

  if (!developer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            {language === 'en' ? 'Developer Not Found' : 'المطور غير موجود'}
          </h2>
          <button
            onClick={() => navigate('/')}
            className="bg-[#1B75BB] text-white px-6 py-3 rounded-lg hover:bg-[#155a94] transition-colors"
          >
            {language === 'en' ? 'Back to Home' : 'العودة للرئيسية'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-96 bg-gradient-to-br from-[#1B75BB] to-[#155a94] overflow-hidden">
        {images.length > 0 && (
          <img
            src={images[currentImageIndex]?.url}
            alt={language === 'en' ? developer.name_en : developer.name_ar}
            className="w-full h-full object-cover opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        <button
          onClick={() => navigate('/')}
          className="absolute top-8 left-8 bg-white hover:bg-gray-100 text-gray-800 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg"
        >
          <ArrowLeft size={20} />
          {language === 'en' ? 'Back' : 'رجوع'}
        </button>

        <div className="absolute bottom-0 left-0 right-0 container mx-auto px-4 pb-8">
          <div className="flex items-end gap-6">
            <div className="w-32 h-32 bg-white rounded-2xl shadow-2xl overflow-hidden flex-shrink-0 border-4 border-white">
              <img
                src={developer.logo_url || 'https://images.pexels.com/photos/280222/pexels-photo-280222.jpeg?auto=compress&cs=tinysrgb&w=200'}
                alt={language === 'en' ? developer.name_en : developer.name_ar}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 text-white pb-4">
              <h1 className="text-5xl font-bold mb-2 drop-shadow-lg">
                {language === 'en' ? developer.name_en : developer.name_ar}
              </h1>
              <p className="text-xl text-white/90 mb-4">
                {language === 'en' ? developer.description_en : developer.description_ar}
              </p>
              <div className="flex flex-wrap gap-4 text-sm">
                {developer.headquarters && (
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                    <MapPin size={16} />
                    <span>{developer.headquarters}</span>
                  </div>
                )}
                {developer.phone && (
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                    <Phone size={16} />
                    <span>{developer.phone}</span>
                  </div>
                )}
                {developer.email && (
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                    <Mail size={16} />
                    <span>{developer.email}</span>
                  </div>
                )}
                {developer.website && (
                  <a
                    href={developer.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full hover:bg-white/30 transition-colors"
                  >
                    <Globe size={16} />
                    <span>{language === 'en' ? 'Website' : 'الموقع'}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 text-white p-3 rounded-full transition-all backdrop-blur-sm"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 text-white p-3 rounded-full transition-all backdrop-blur-sm"
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <Calendar className="mx-auto mb-3 text-[#1B75BB]" size={36} />
            <p className="text-4xl font-bold text-gray-800 mb-1">{developer.years_experience || 0}+</p>
            <p className="text-gray-600 font-medium">{language === 'en' ? 'Years Experience' : 'سنوات خبرة'}</p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <Building2 className="mx-auto mb-3 text-green-600" size={36} />
            <p className="text-4xl font-bold text-gray-800 mb-1">{developer.total_projects || 0}</p>
            <p className="text-gray-600 font-medium">{language === 'en' ? 'Total Projects' : 'إجمالي المشاريع'}</p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <Award className="mx-auto mb-3 text-purple-600" size={36} />
            <p className="text-4xl font-bold text-gray-800 mb-1">{developer.delivered_projects || 0}</p>
            <p className="text-gray-600 font-medium">{language === 'en' ? 'Delivered' : 'تم التسليم'}</p>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <Home className="mx-auto mb-3 text-orange-600" size={36} />
            <p className="text-4xl font-bold text-gray-800 mb-1">{developer.total_units_delivered?.toLocaleString() || 0}</p>
            <p className="text-gray-600 font-medium">{language === 'en' ? 'Units Delivered' : 'وحدة مسلمة'}</p>
          </div>

          {developer.ongoing_projects !== null && developer.ongoing_projects !== undefined && (
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-2xl shadow-lg text-center hover:shadow-xl transition-shadow">
              <TrendingUp className="mx-auto mb-3 text-yellow-600" size={36} />
              <p className="text-4xl font-bold text-gray-800 mb-1">{developer.ongoing_projects}</p>
              <p className="text-gray-600 font-medium">{language === 'en' ? 'Ongoing Projects' : 'مشاريع جارية'}</p>
            </div>
          )}

          {developer.employees_count && (
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-6 rounded-2xl shadow-lg text-center hover:shadow-xl transition-shadow">
              <Users className="mx-auto mb-3 text-indigo-600" size={36} />
              <p className="text-4xl font-bold text-gray-800 mb-1">{developer.employees_count.toLocaleString()}</p>
              <p className="text-gray-600 font-medium">{language === 'en' ? 'Employees' : 'موظف'}</p>
            </div>
          )}

          {developer.founded_year && (
            <div className="bg-gradient-to-br from-teal-50 to-teal-100 p-6 rounded-2xl shadow-lg text-center hover:shadow-xl transition-shadow">
              <Calendar className="mx-auto mb-3 text-teal-600" size={36} />
              <p className="text-4xl font-bold text-gray-800 mb-1">{developer.founded_year}</p>
              <p className="text-gray-600 font-medium">{language === 'en' ? 'Founded' : 'تأسست'}</p>
            </div>
          )}

          {developer.category && (
            <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-6 rounded-2xl shadow-lg text-center hover:shadow-xl transition-shadow">
              <Briefcase className="mx-auto mb-3 text-pink-600" size={36} />
              <p className="text-2xl font-bold text-gray-800 mb-1 capitalize">{developer.category}</p>
              <p className="text-gray-600 font-medium">{language === 'en' ? 'Category' : 'الفئة'}</p>
            </div>
          )}
        </div>

        {(developer.facebook_url || developer.instagram_url || developer.linkedin_url || developer.twitter_url || developer.youtube_url) && (
          <div className="bg-white p-6 rounded-2xl shadow-lg mb-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {language === 'en' ? 'Follow Us' : 'تابعنا'}
            </h2>
            <div className="flex flex-wrap gap-4">
              {developer.facebook_url && (
                <a
                  href={developer.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors shadow-md"
                >
                  <Facebook size={20} />
                  <span>Facebook</span>
                </a>
              )}
              {developer.instagram_url && (
                <a
                  href={developer.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg transition-colors shadow-md"
                >
                  <Instagram size={20} />
                  <span>Instagram</span>
                </a>
              )}
              {developer.linkedin_url && (
                <a
                  href={developer.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg transition-colors shadow-md"
                >
                  <Linkedin size={20} />
                  <span>LinkedIn</span>
                </a>
              )}
              {developer.twitter_url && (
                <a
                  href={developer.twitter_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-6 py-3 rounded-lg transition-colors shadow-md"
                >
                  <Twitter size={20} />
                  <span>Twitter</span>
                </a>
              )}
              {developer.youtube_url && (
                <a
                  href={developer.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-colors shadow-md"
                >
                  <Youtube size={20} />
                  <span>YouTube</span>
                </a>
              )}
            </div>
          </div>
        )}

        {developer.ceo_name && (
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-2xl shadow-lg mb-12 border border-gray-200">
            <div className="flex items-center gap-4 mb-4">
              <Users className="text-gray-700" size={32} />
              <h2 className="text-3xl font-bold text-gray-800">
                {language === 'en' ? 'Leadership' : 'القيادة'}
              </h2>
            </div>
            <div className="bg-white p-6 rounded-xl">
              <p className="text-sm text-gray-600 mb-2">{language === 'en' ? 'CEO' : 'الرئيس التنفيذي'}</p>
              <p className="text-2xl font-bold text-gray-800">{developer.ceo_name}</p>
            </div>
          </div>
        )}

        {((developer as any).video_urls && (developer as any).video_urls.length > 0) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Youtube className="text-red-600" size={32} />
              <h2 className="text-3xl font-bold text-gray-800">
                {language === 'en' ? 'Videos' : 'الفيديوهات'}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(developer as any).video_urls.map((videoUrl: string, index: number) => (
                <div key={index} className="aspect-video w-full rounded-xl overflow-hidden bg-black shadow-lg">
                  <video
                    src={videoUrl}
                    controls
                    className="w-full h-full"
                    poster={developer.logo_url}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {(developer as any).promotional_video_url && !(developer as any).video_urls && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Youtube className="text-red-600" size={32} />
              <h2 className="text-3xl font-bold text-gray-800">
                {language === 'en' ? 'Promotional Video' : 'فيديو ترويجي'}
              </h2>
            </div>
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-black shadow-lg">
              <video
                src={(developer as any).promotional_video_url}
                controls
                className="w-full h-full"
                poster={developer.logo_url}
              />
            </div>
          </div>
        )}

        {((developer as any).about_en || (developer as any).about_ar) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4 flex items-center gap-3">
              <Building2 className="text-[#1B75BB]" size={32} />
              {language === 'en' ? 'About Us' : 'نبذة عنا'}
            </h2>
            <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line">
              {language === 'en' ? (developer as any).about_en : (developer as any).about_ar}
            </p>
          </div>
        )}

        {((developer as any).vision_en || (developer as any).vision_ar) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4 flex items-center gap-3">
              <Award className="text-purple-600" size={32} />
              {language === 'en' ? 'Our Vision' : 'رؤيتنا'}
            </h2>
            <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line">
              {language === 'en' ? (developer as any).vision_en : (developer as any).vision_ar}
            </p>
          </div>
        )}

        {((developer as any).mission_en || (developer as any).mission_ar) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4 flex items-center gap-3">
              <TrendingUp className="text-green-600" size={32} />
              {language === 'en' ? 'Our Mission' : 'مهمتنا'}
            </h2>
            <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line">
              {language === 'en' ? (developer as any).mission_en : (developer as any).mission_ar}
            </p>
          </div>
        )}

        {(developer.portfolio_en || developer.portfolio_ar) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4 flex items-center gap-3">
              <Home className="text-orange-600" size={32} />
              {language === 'en' ? 'Portfolio & Achievements' : 'نبذة عن الأعمال والإنجازات'}
            </h2>
            <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line">
              {language === 'en' ? developer.portfolio_en : developer.portfolio_ar}
            </p>
          </div>
        )}

        {((developer as any).board_members && (developer as any).board_members.length > 0) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Shield className="text-blue-600" size={32} />
              <h2 className="text-3xl font-bold text-gray-800">
                {language === 'en' ? 'Board Members' : 'أعضاء مجلس الإدارة'}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(developer as any).board_members.map((member: any, index: number) => (
                <div key={index} className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                  <p className="text-xl font-bold text-gray-800 mb-2">{member.name}</p>
                  <p className="text-gray-600">{member.position}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {((developer as any).key_executives && (developer as any).key_executives.length > 0) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Users className="text-purple-600" size={32} />
              <h2 className="text-3xl font-bold text-gray-800">
                {language === 'en' ? 'Key Executives' : 'المديرين التنفيذيين'}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(developer as any).key_executives.map((executive: any, index: number) => (
                <div key={index} className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
                  <p className="text-xl font-bold text-gray-800 mb-2">{executive.name}</p>
                  <p className="text-gray-600">{executive.position}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {((developer as any).partners && (developer as any).partners.length > 0) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Briefcase className="text-green-600" size={32} />
              <h2 className="text-3xl font-bold text-gray-800">
                {language === 'en' ? 'Partners' : 'الشركاء'}
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {(developer as any).partners.map((partner: any, index: number) => (
                <div key={index} className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg text-center border border-green-200 hover:shadow-md transition-shadow">
                  <p className="text-gray-800 font-medium">{partner.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {((developer as any).design_companies && (developer as any).design_companies.length > 0) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Target className="text-pink-600" size={32} />
              <h2 className="text-3xl font-bold text-gray-800">
                {language === 'en' ? 'Design Companies' : 'شركات التصميم'}
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {(developer as any).design_companies.map((company: any, index: number) => (
                <div key={index} className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-lg text-center border border-pink-200 hover:shadow-md transition-shadow">
                  <p className="text-gray-800 font-medium">{company.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {((developer as any).facility_management && (developer as any).facility_management.length > 0) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Home className="text-cyan-600" size={32} />
              <h2 className="text-3xl font-bold text-gray-800">
                {language === 'en' ? 'Facility Management' : 'إدارة المرافق'}
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {(developer as any).facility_management.map((facility: any, index: number) => (
                <div key={index} className="bg-gradient-to-br from-cyan-50 to-cyan-100 p-4 rounded-lg text-center border border-cyan-200 hover:shadow-md transition-shadow">
                  <p className="text-gray-800 font-medium">{facility.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {((developer as any).certifications && (developer as any).certifications.length > 0) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Award className="text-yellow-600" size={32} />
              {language === 'en' ? 'Certifications & Awards' : 'الشهادات والجوائز'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(developer as any).certifications.map((cert: string, index: number) => (
                <div key={index} className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg border border-yellow-200 flex items-center gap-3">
                  <Award className="text-yellow-600 flex-shrink-0" size={24} />
                  <p className="text-gray-800 font-medium">{cert}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {((developer as any).gallery_images && (developer as any).gallery_images.length > 0) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              {language === 'en' ? 'Gallery' : 'معرض الصور'}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {(developer as any).gallery_images.map((image: string, index: number) => (
                <div key={index} className="aspect-square rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow">
                  <img
                    src={image}
                    alt={`Gallery ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-800 mb-2">
            {language === 'en' ? 'Projects' : 'المشاريع'}
          </h2>
          <p className="text-xl text-gray-600 mb-6">
            {language === 'en'
              ? `Explore all ${projects.length} projects by ${developer.name_en}`
              : `استكشف جميع المشاريع الـ ${projects.length} من ${developer.name_ar}`}
          </p>
        </div>

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onViewDetails={(p) => navigate(`/project/${p.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
            <p className="text-xl text-gray-500">
              {language === 'en' ? 'No projects available' : 'لا توجد مشاريع'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
