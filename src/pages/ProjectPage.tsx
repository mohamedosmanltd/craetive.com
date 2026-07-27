import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Project, Unit, PaymentPlan, ProjectMedia, supabase } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { SEOHead, generatePropertyStructuredData, generateBreadcrumbSchema } from '../components/SEOHead';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Building2,
  TrendingUp,
  Bed,
  Bath,
  Maximize,
  Home,
  CreditCard,
  CheckCircle2,
  Loader,
  DollarSign,
} from 'lucide-react';

export const ProjectPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [project, setProject] = useState<Project | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [paymentPlans, setPaymentPlans] = useState<PaymentPlan[]>([]);
  const [media, setMedia] = useState<ProjectMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'units' | 'payment' | 'media'>('overview');

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) {
      loadProjectData(id);
    }
  }, [id]);


  const loadProjectData = async (projectId: string) => {
    try {
      const [projectRes, unitsRes, plansRes, mediaRes] = await Promise.all([
        supabase.from('projects').select('*, developer:developers(*)').eq('id', projectId).maybeSingle(),
        supabase.from('units').select('*').eq('project_id', projectId),
        supabase.from('payment_plans').select('*').eq('project_id', projectId),
        supabase.from('project_media').select('*').eq('project_id', projectId).order('order_index'),
      ]);

      if (projectRes.data) setProject(projectRes.data);
      if (unitsRes.data) setUnits(unitsRes.data);
      if (plansRes.data) setPaymentPlans(plansRes.data);
      if (mediaRes.data) setMedia(mediaRes.data);
    } catch (error) {
      console.error('Error loading project:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const availableUnits = units.filter(u => u.status === 'available');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="animate-spin text-[#1B75BB]" size={48} />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            {language === 'en' ? 'Project Not Found' : 'المشروع غير موجود'}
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
      <div className="relative h-[500px] overflow-hidden">
        <img
          src={project.main_image || 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1200'}
          alt={language === 'en' ? project.name_en : project.name_ar}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

        <button
          onClick={() => project.developer ? navigate(`/developer/${project.developer.id}`) : navigate('/')}
          className="absolute top-8 left-8 bg-white hover:bg-gray-100 text-gray-800 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg"
        >
          <ArrowLeft size={20} />
          {language === 'en' ? 'Back' : 'رجوع'}
        </button>

        <div className="absolute bottom-0 left-0 right-0 container mx-auto px-4 pb-8">
          <div className="flex items-end gap-4 mb-4">
            {project.developer?.logo_url && (
              <img
                src={project.developer.logo_url}
                alt={language === 'en' ? project.developer.name_en : project.developer.name_ar}
                className="w-20 h-20 rounded-xl bg-white p-2 shadow-xl cursor-pointer hover:scale-105 transition-transform"
                onClick={() => navigate(`/developer/${project.developer?.id}`)}
              />
            )}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-[#1B75BB] text-white px-4 py-1 rounded-full text-sm font-bold">
                  {project.status === 'active' ? (language === 'en' ? 'Available' : 'متاح') : (language === 'en' ? 'Sold Out' : 'نفذت الكمية')}
                </span>
                {project.featured && (
                  <span className="bg-yellow-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                    {language === 'en' ? 'Featured' : 'مميز'}
                  </span>
                )}
              </div>
              <h1 className="text-5xl font-bold text-white mb-2 drop-shadow-lg">
                {language === 'en' ? project.name_en : project.name_ar}
              </h1>
              <div className="flex items-center gap-2 text-white/90 text-lg">
                <MapPin size={20} />
                <span>{language === 'en' ? project.location_en : project.location_ar}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'overview'
                ? 'bg-[#1B75BB] text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Building2 size={20} />
            {language === 'en' ? 'Overview' : 'نظرة عامة'}
          </button>
          <button
            onClick={() => setActiveTab('units')}
            className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'units'
                ? 'bg-[#1B75BB] text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Home size={20} />
            {language === 'en' ? `Units (${availableUnits.length})` : `الوحدات (${availableUnits.length})`}
          </button>
          <button
            onClick={() => setActiveTab('payment')}
            className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'payment'
                ? 'bg-[#1B75BB] text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <CreditCard size={20} />
            {language === 'en' ? 'Payment Plans' : 'أنظمة الدفع'}
          </button>
          <button
            onClick={() => setActiveTab('media')}
            className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'media'
                ? 'bg-[#1B75BB] text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Building2 size={20} />
            {language === 'en' ? 'Media' : 'الوسائط'}
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Building2 className="text-[#1B75BB]" size={28} />
                  <p className="text-gray-600 font-medium">{language === 'en' ? 'Total Units' : 'إجمالي الوحدات'}</p>
                </div>
                <p className="text-4xl font-bold text-gray-800">{project.total_units}</p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="text-green-600" size={28} />
                  <p className="text-gray-600 font-medium">{language === 'en' ? 'Available' : 'متاح'}</p>
                </div>
                <p className="text-4xl font-bold text-green-600">{project.available_units}</p>
              </div>

              {project.delivery_date && (
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="text-purple-600" size={28} />
                    <p className="text-gray-600 font-medium">{language === 'en' ? 'Delivery' : 'التسليم'}</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800">
                    {new Date(project.delivery_date).toLocaleDateString(language === 'en' ? 'en-US' : 'ar-EG', {
                      year: 'numeric',
                      month: 'long',
                    })}
                  </p>
                </div>
              )}
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">{language === 'en' ? 'Description' : 'الوصف'}</h2>
              <p className="text-gray-600 leading-relaxed text-lg">
                {language === 'en' ? project.description_en : project.description_ar}
              </p>
            </div>

            {(project.master_plan_images && project.master_plan_images.length > 0) ? (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h2 className="text-3xl font-bold text-gray-800 mb-6">{language === 'en' ? 'Master Plans' : 'المخططات العامة'}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {project.master_plan_images.map((image, index) => (
                    <div key={index} className="rounded-xl overflow-hidden border-2 border-gray-200 hover:border-[#1B75BB] transition-all">
                      <img
                        src={image}
                        alt={`${language === 'en' ? 'Master Plan' : 'المخطط العام'} ${index + 1}`}
                        className="w-full h-auto object-contain bg-gray-50"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : project.master_plan_image && (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">{language === 'en' ? 'Master Plan' : 'المخطط العام'}</h2>
                <div className="rounded-xl overflow-hidden">
                  <img
                    src={project.master_plan_image}
                    alt={language === 'en' ? 'Master Plan' : 'المخطط العام'}
                    className="w-full h-auto object-contain bg-gray-100"
                  />
                </div>
              </div>
            )}

            {(project.amenities_en?.length || project.amenities_ar?.length) && (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h2 className="text-3xl font-bold text-gray-800 mb-6">{language === 'en' ? 'Amenities' : 'المرافق'}</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {(language === 'en' ? project.amenities_en : project.amenities_ar)?.map((amenity, index) => (
                    <div key={index} className="flex items-center gap-3 bg-gray-50 p-4 rounded-xl">
                      <CheckCircle2 size={24} className="text-[#1B75BB] flex-shrink-0" />
                      <span className="text-gray-700 font-medium">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] p-8 rounded-2xl text-white shadow-lg">
              <p className="text-xl mb-3 flex items-center gap-2">
                <DollarSign size={24} />
                {language === 'en' ? 'Price Range' : 'نطاق الأسعار'}
              </p>
              <p className="text-4xl font-bold">
                {formatPrice(project.min_price || 0)} - {formatPrice(project.max_price || 0)}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'units' && (
          <div className="space-y-8">
            {/* Unit Types Overview */}
            {project.unit_types && project.unit_types.length > 0 && (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h3 className="text-3xl font-bold text-gray-800 mb-6">
                  {language === 'en' ? 'Available Unit Types' : 'أنواع الوحدات المتاحة'}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {project.unit_types.map((type, index) => (
                    <div key={index} className="bg-gradient-to-br from-[#1B75BB] to-[#155a94] p-6 rounded-xl text-white text-center hover:scale-105 transition-transform shadow-md">
                      <Home size={32} className="mx-auto mb-3" />
                      <p className="text-lg font-bold">{type}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Unit Images */}
            {project.unit_images && Object.keys(project.unit_images).length > 0 && (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h3 className="text-3xl font-bold text-gray-800 mb-6">
                  {language === 'en' ? 'Unit Images' : 'صور الوحدات'}
                </h3>
                <div className="space-y-8">
                  {Object.entries(project.unit_images).map(([unitType, images]: [string, any]) => (
                    <div key={unitType} className="space-y-4">
                      <h4 className="text-2xl font-bold text-[#1B75BB] flex items-center gap-2">
                        <Building2 size={24} />
                        {unitType}
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {Array.isArray(images) && images.map((image: string, idx: number) => (
                          <div key={idx} className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all transform hover:scale-105">
                            <img
                              src={image}
                              alt={`${unitType} ${idx + 1}`}
                              className="w-full h-48 object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Floor Plans */}
            {project.floor_plans && Object.keys(project.floor_plans).length > 0 && (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h3 className="text-3xl font-bold text-gray-800 mb-6">
                  {language === 'en' ? 'Floor Plans' : 'مخططات الأدوار'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.entries(project.floor_plans).map(([unitType, plan]: [string, any]) => (
                    <div key={unitType} className="space-y-3">
                      <h4 className="text-xl font-bold text-[#1B75BB] px-4 py-2 bg-blue-50 rounded-lg">
                        {unitType}
                      </h4>
                      <div className="rounded-xl overflow-hidden border-2 border-gray-200 hover:border-[#1B75BB] transition-all">
                        <img
                          src={typeof plan === 'string' ? plan : plan?.image || ''}
                          alt={`${unitType} Floor Plan`}
                          className="w-full h-auto object-contain bg-gray-50"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Available Units Details */}
            {project.available_units_details && Object.keys(project.available_units_details).length > 0 && (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h3 className="text-3xl font-bold text-gray-800 mb-6">
                  {language === 'en' ? 'Unit Details' : 'تفاصيل الوحدات'}
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {Object.entries(project.available_units_details).map(([unitType, details]: [string, any]) => (
                    <div key={unitType} className="bg-gradient-to-br from-gray-50 to-blue-50 p-6 rounded-xl border-2 border-gray-200 hover:border-[#1B75BB] transition-all">
                      <h4 className="text-2xl font-bold text-[#1B75BB] mb-4 flex items-center gap-2">
                        <Home size={24} />
                        {unitType}
                      </h4>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        {details?.bedrooms && (
                          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                            <Bed className="mx-auto mb-2 text-[#1B75BB]" size={28} />
                            <p className="text-2xl font-bold text-gray-800">{details.bedrooms}</p>
                            <p className="text-sm text-gray-600">{language === 'en' ? 'Bedrooms' : 'غرف'}</p>
                          </div>
                        )}
                        {details?.bathrooms && (
                          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                            <Bath className="mx-auto mb-2 text-[#1B75BB]" size={28} />
                            <p className="text-2xl font-bold text-gray-800">{details.bathrooms}</p>
                            <p className="text-sm text-gray-600">{language === 'en' ? 'Bathrooms' : 'حمام'}</p>
                          </div>
                        )}
                        {details?.area && (
                          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                            <Maximize className="mx-auto mb-2 text-[#1B75BB]" size={28} />
                            <p className="text-2xl font-bold text-gray-800">{details.area}</p>
                            <p className="text-sm text-gray-600">m²</p>
                          </div>
                        )}
                      </div>
                      {details?.price && (
                        <div className="border-t-2 border-gray-200 pt-4 mt-4">
                          <p className="text-gray-600 text-sm mb-1">{language === 'en' ? 'Starting Price' : 'السعر المبدئي'}</p>
                          <p className="text-3xl font-bold text-[#1B75BB]">{formatPrice(details.price)}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Database Units */}
            {availableUnits.length > 0 && (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h3 className="text-3xl font-bold text-gray-800 mb-6">
                  {language === 'en' ? 'Available Units' : 'الوحدات المتاحة'}
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {availableUnits.map((unit) => (
                    <div key={unit.id} className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-2xl shadow-md hover:shadow-xl transition-all border-2 border-gray-200 hover:border-[#1B75BB]">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-2xl font-bold text-gray-800 capitalize mb-1">{unit.unit_type}</h3>
                          <p className="text-gray-600">{language === 'en' ? `Floor ${unit.floor}` : `الطابق ${unit.floor}`}</p>
                        </div>
                        <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-bold">
                          {language === 'en' ? 'Available' : 'متاح'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="text-center p-3 bg-white rounded-xl shadow-sm">
                          <Bed className="mx-auto mb-1 text-[#1B75BB]" size={24} />
                          <p className="text-xl font-bold">{unit.bedrooms}</p>
                          <p className="text-xs text-gray-600">{language === 'en' ? 'Bedrooms' : 'غرف'}</p>
                        </div>
                        <div className="text-center p-3 bg-white rounded-xl shadow-sm">
                          <Bath className="mx-auto mb-1 text-[#1B75BB]" size={24} />
                          <p className="text-xl font-bold">{unit.bathrooms}</p>
                          <p className="text-xs text-gray-600">{language === 'en' ? 'Bathrooms' : 'حمام'}</p>
                        </div>
                        <div className="text-center p-3 bg-white rounded-xl shadow-sm">
                          <Maximize className="mx-auto mb-1 text-[#1B75BB]" size={24} />
                          <p className="text-xl font-bold">{unit.area}</p>
                          <p className="text-xs text-gray-600">m²</p>
                        </div>
                      </div>

                      <div className="border-t-2 pt-4">
                        <p className="text-3xl font-bold text-[#1B75BB]">{formatPrice(unit.price)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Units Message */}
            {!project.unit_types?.length &&
             !project.unit_images &&
             !project.floor_plans &&
             !project.available_units_details &&
             availableUnits.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
                <Building2 size={64} className="mx-auto mb-4 text-gray-300" />
                <p className="text-xl text-gray-500">
                  {language === 'en' ? 'No units available' : 'لا توجد وحدات متاحة'}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'payment' && (
          <div className="space-y-8">
            {/* Payment Info Summary */}
            {(project.down_payment_percentage || project.installment_years || project.maintenance_fees) && (
              <div className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] p-8 rounded-2xl text-white shadow-xl">
                <h3 className="text-3xl font-bold mb-6 flex items-center gap-3">
                  <CreditCard size={32} />
                  {language === 'en' ? 'Payment Information' : 'معلومات الدفع'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {project.down_payment_percentage > 0 && (
                    <div className="bg-white/20 backdrop-blur-sm p-6 rounded-xl">
                      <p className="text-white/80 mb-2 text-sm">{language === 'en' ? 'Down Payment' : 'المقدم'}</p>
                      <p className="text-5xl font-bold">{project.down_payment_percentage}%</p>
                    </div>
                  )}
                  {project.installment_years > 0 && (
                    <div className="bg-white/20 backdrop-blur-sm p-6 rounded-xl">
                      <p className="text-white/80 mb-2 text-sm">{language === 'en' ? 'Installment Period' : 'مدة التقسيط'}</p>
                      <p className="text-5xl font-bold">{project.installment_years}</p>
                      <p className="text-white/80 text-sm mt-1">{language === 'en' ? 'Years' : 'سنوات'}</p>
                    </div>
                  )}
                  {project.maintenance_fees > 0 && (
                    <div className="bg-white/20 backdrop-blur-sm p-6 rounded-xl">
                      <p className="text-white/80 mb-2 text-sm">{language === 'en' ? 'Maintenance Fees' : 'رسوم الصيانة'}</p>
                      <p className="text-3xl font-bold">{formatPrice(project.maintenance_fees)}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Payment Plans from JSON */}
            {project.payment_plans && Array.isArray(project.payment_plans) && project.payment_plans.length > 0 && (
              <div className="space-y-6">
                <h3 className="text-3xl font-bold text-gray-800">
                  {language === 'en' ? 'Available Payment Plans' : 'أنظمة الدفع المتاحة'}
                </h3>
                {project.payment_plans.map((plan: any, index: number) => (
                  <div key={index} className="bg-white p-8 rounded-2xl shadow-lg border-2 border-gray-200 hover:border-[#1B75BB] transition-all">
                    <h4 className="text-2xl font-bold text-[#1B75BB] mb-6">
                      {language === 'en' ? plan.name_en || `Plan ${index + 1}` : plan.name_ar || `النظام ${index + 1}`}
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      {plan.down_payment && (
                        <div className="text-center p-5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                          <TrendingUp className="mx-auto mb-2 text-[#1B75BB]" size={32} />
                          <p className="text-gray-600 mb-1 text-sm font-medium">{language === 'en' ? 'Down Payment' : 'المقدم'}</p>
                          <p className="text-4xl font-bold text-[#1B75BB]">{plan.down_payment}%</p>
                        </div>
                      )}
                      {plan.installment_years && (
                        <div className="text-center p-5 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                          <Calendar className="mx-auto mb-2 text-green-600" size={32} />
                          <p className="text-gray-600 mb-1 text-sm font-medium">{language === 'en' ? 'Duration' : 'المدة'}</p>
                          <p className="text-4xl font-bold text-green-600">{plan.installment_years}</p>
                          <p className="text-sm text-gray-600">{language === 'en' ? 'Years' : 'سنوات'}</p>
                        </div>
                      )}
                      {plan.on_delivery && (
                        <div className="text-center p-5 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl">
                          <CheckCircle2 className="mx-auto mb-2 text-orange-600" size={32} />
                          <p className="text-gray-600 mb-1 text-sm font-medium">{language === 'en' ? 'On Delivery' : 'عند التسليم'}</p>
                          <p className="text-4xl font-bold text-orange-600">{plan.on_delivery}%</p>
                        </div>
                      )}
                      {plan.monthly_installment && (
                        <div className="text-center p-5 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                          <DollarSign className="mx-auto mb-2 text-purple-600" size={32} />
                          <p className="text-gray-600 mb-1 text-sm font-medium">{language === 'en' ? 'Monthly' : 'شهرياً'}</p>
                          <p className="text-2xl font-bold text-purple-600">{formatPrice(plan.monthly_installment)}</p>
                        </div>
                      )}
                    </div>

                    {plan.description && (
                      <div className="bg-gray-50 p-4 rounded-xl">
                        <p className="text-gray-700 leading-relaxed">{plan.description}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Payment Plan Images */}
            {(project.payment_plan_images && project.payment_plan_images.length > 0) && (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h3 className="text-3xl font-bold text-gray-800 mb-6">
                  {language === 'en' ? 'Payment Plans Images' : 'صور أنظمة الدفع'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {project.payment_plan_images.map((image, index) => (
                    <div key={index} className="rounded-xl overflow-hidden border-2 border-gray-200 hover:border-[#1B75BB] transition-all shadow-md hover:shadow-xl transform hover:scale-[1.02]">
                      <img
                        src={image}
                        alt={`${language === 'en' ? 'Payment Plan' : 'نظام الدفع'} ${index + 1}`}
                        className="w-full h-auto object-contain bg-gray-50"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Database Payment Plans */}
            {paymentPlans.length > 0 && (
              <div className="space-y-6">
                <h3 className="text-3xl font-bold text-gray-800">
                  {language === 'en' ? 'Detailed Payment Plans' : 'تفاصيل أنظمة الدفع'}
                </h3>
                {paymentPlans.map((plan) => (
                  <div key={plan.id} className="bg-gradient-to-br from-white to-gray-50 p-8 rounded-2xl shadow-lg border-2 border-gray-200 hover:border-[#1B75BB] transition-all">
                    <h3 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                      <CreditCard size={28} className="text-[#1B75BB]" />
                      {language === 'en' ? plan.name_en : plan.name_ar}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                      <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-sm">
                        <p className="text-gray-700 mb-2 font-semibold">{language === 'en' ? 'Down Payment' : 'المقدم'}</p>
                        <p className="text-5xl font-bold text-[#1B75BB]">{plan.down_payment_percentage}%</p>
                      </div>
                      <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl shadow-sm">
                        <p className="text-gray-700 mb-2 font-semibold">{language === 'en' ? 'Installment Period' : 'فترة التقسيط'}</p>
                        <p className="text-5xl font-bold text-green-600">{plan.installment_years}</p>
                        <p className="text-sm text-gray-600 mt-1">{language === 'en' ? 'Years' : 'سنوات'}</p>
                      </div>
                      <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl shadow-sm">
                        <p className="text-gray-700 mb-2 font-semibold">{language === 'en' ? 'On Delivery' : 'عند التسليم'}</p>
                        <p className="text-5xl font-bold text-orange-600">{plan.delivery_percentage}%</p>
                      </div>
                    </div>

                    {(plan.description_en || plan.description_ar) && (
                      <div className="bg-white p-6 rounded-xl border border-gray-200">
                        <p className="text-gray-700 text-lg leading-relaxed">
                          {language === 'en' ? plan.description_en : plan.description_ar}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* No Payment Plans Message */}
            {!project.down_payment_percentage &&
             !project.payment_plans?.length &&
             !project.payment_plan_images?.length &&
             paymentPlans.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
                <CreditCard size={64} className="mx-auto mb-4 text-gray-300" />
                <p className="text-xl text-gray-500">
                  {language === 'en' ? 'No payment plans available' : 'لا توجد أنظمة دفع متاحة'}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'media' && (
          <div className="space-y-8">
            {(project as any)?.video_urls && (project as any).video_urls.length > 0 && (
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {language === 'en' ? 'Project Videos' : 'فيديوهات المشروع'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(project as any).video_urls.map((url: string, index: number) => (
                    <div key={index} className="rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow bg-black">
                      <video controls className="w-full h-64 object-contain" src={url} preload="metadata" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(project.gallery_images && project.gallery_images.length > 0) && (
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6">
                  {language === 'en' ? 'Photo Gallery' : 'معرض الصور'}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {project.gallery_images.map((image, index) => (
                    <div key={index} className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all transform hover:scale-105">
                      <img
                        src={image}
                        alt={`${language === 'en' ? project.name_en : project.name_ar} ${index + 1}`}
                        className="w-full h-64 object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(project.video_urls && project.video_urls.length > 0) && (
              <div className="mt-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">
                  {language === 'en' ? 'Video Gallery' : 'معرض الفيديو'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {project.video_urls.map((videoUrl, index) => (
                    <div key={index} className="rounded-xl overflow-hidden shadow-lg">
                      <video
                        controls
                        className="w-full h-auto"
                        src={videoUrl}
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {media.length > 0 && (
              <div className="mt-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">
                  {language === 'en' ? 'Additional Media' : 'وسائط إضافية'}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {media.map((item) => (
                    <div key={item.id} className="rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                      {item.type === 'image' ? (
                        <img src={item.url} alt={language === 'en' ? item.title_en : item.title_ar} className="w-full h-64 object-cover" />
                      ) : (
                        <video controls className="w-full h-64" src={item.url} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(!project.gallery_images || project.gallery_images.length === 0) &&
             (!project.video_urls || project.video_urls.length === 0) &&
             (!media || media.length === 0) && (
              <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
                <p className="text-xl text-gray-500">
                  {language === 'en' ? 'No media available' : 'لا توجد وسائط'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
