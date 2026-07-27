import { useState, useEffect } from 'react';
import { X, MapPin, Calendar, Building2, TrendingUp, Bed, Bath, Maximize, Home, CreditCard, Image as ImageIcon, Video, CheckCircle2 } from 'lucide-react';
import { Project, Unit, PaymentPlan, ProjectMedia, supabase } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';

interface ProjectDetailsModalProps {
  project: Project;
  onClose: () => void;
}

type TabType = 'overview' | 'units' | 'payment' | 'media';

export const ProjectDetailsModal = ({ project, onClose }: ProjectDetailsModalProps) => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [units, setUnits] = useState<Unit[]>([]);
  const [paymentPlans, setPaymentPlans] = useState<PaymentPlan[]>([]);
  const [media, setMedia] = useState<ProjectMedia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjectDetails();
  }, [project.id]);

  const loadProjectDetails = async () => {
    setLoading(true);
    try {
      const [unitsRes, plansRes, mediaRes] = await Promise.all([
        supabase.from('units').select('*').eq('project_id', project.id),
        supabase.from('payment_plans').select('*').eq('project_id', project.id),
        supabase.from('project_media').select('*').eq('project_id', project.id).order('order_index'),
      ]);

      if (unitsRes.data) setUnits(unitsRes.data);
      if (plansRes.data) setPaymentPlans(plansRes.data);
      if (mediaRes.data) setMedia(mediaRes.data);
    } catch (error) {
      console.error('Error loading project details:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: language === 'en' ? 'Overview' : 'نظرة عامة', icon: Building2 },
    { id: 'units', label: language === 'en' ? `Units (${units.length})` : `الوحدات (${units.length})`, icon: Home },
    { id: 'payment', label: language === 'en' ? 'Payment Plans' : 'أنظمة الدفع', icon: CreditCard },
    { id: 'media', label: language === 'en' ? 'Media' : 'الوسائط', icon: ImageIcon },
  ];

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US').format(price) + ' EGP';
  };

  const unitTypeLabels = {
    apartment: language === 'en' ? 'Apartment' : 'شقة',
    villa: language === 'en' ? 'Villa' : 'فيلا',
    duplex: language === 'en' ? 'Duplex' : 'دوبلكس',
    penthouse: language === 'en' ? 'Penthouse' : 'بنتهاوس',
    studio: language === 'en' ? 'Studio' : 'استوديو',
    townhouse: language === 'en' ? 'Townhouse' : 'تاون هاوس',
  };

  const finishingLabels = {
    finished: language === 'en' ? 'Finished' : 'تشطيب كامل',
    semi_finished: language === 'en' ? 'Semi-Finished' : 'نصف تشطيب',
    unfinished: language === 'en' ? 'Unfinished' : 'بدون تشطيب',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-2xl animate-fade-in">
        <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
          <div className="flex items-center justify-between p-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-800">
                {language === 'en' ? project.name_en : project.name_ar}
              </h2>
              <div className="flex items-center gap-2 text-gray-600 mt-2">
                <MapPin size={18} className="text-[#1B75BB]" />
                <span>{language === 'en' ? project.location_en : project.location_ar}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={28} />
            </button>
          </div>

          <div className="flex gap-2 px-6 pb-4 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#1B75BB] text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <tab.icon size={20} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <Building2 className="text-[#1B75BB]" size={24} />
                    <p className="text-gray-600 font-medium">
                      {language === 'en' ? 'Total Units' : 'إجمالي الوحدات'}
                    </p>
                  </div>
                  <p className="text-3xl font-bold text-gray-800">{project.total_units}</p>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <TrendingUp className="text-green-600" size={24} />
                    <p className="text-gray-600 font-medium">
                      {language === 'en' ? 'Available' : 'متاح'}
                    </p>
                  </div>
                  <p className="text-3xl font-bold text-green-600">{project.available_units}</p>
                </div>

                {project.delivery_date && (
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="text-purple-600" size={24} />
                      <p className="text-gray-600 font-medium">
                        {language === 'en' ? 'Delivery' : 'التسليم'}
                      </p>
                    </div>
                    <p className="text-xl font-bold text-gray-800">
                      {new Date(project.delivery_date).toLocaleDateString(language === 'en' ? 'en-US' : 'ar-EG', {
                        year: 'numeric',
                        month: 'long'
                      })}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  {language === 'en' ? 'Description' : 'الوصف'}
                </h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  {language === 'en' ? project.description_en : project.description_ar}
                </p>
              </div>

              {project.master_plan_image && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-4">
                    {language === 'en' ? 'Master Plan' : 'المخطط العام'}
                  </h3>
                  <div className="rounded-xl overflow-hidden shadow-lg">
                    <img
                      src={project.master_plan_image}
                      alt={language === 'en' ? 'Master Plan' : 'المخطط العام'}
                      className="w-full h-auto object-contain bg-gray-100"
                    />
                  </div>
                </div>
              )}

              {(project.amenities_en?.length || project.amenities_ar?.length) && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-4">
                    {language === 'en' ? 'Amenities' : 'المرافق'}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {(language === 'en' ? project.amenities_en : project.amenities_ar)?.map((amenity, index) => (
                      <div key={index} className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
                        <CheckCircle2 size={20} className="text-[#1B75BB]" />
                        <span className="text-gray-700">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] p-6 rounded-xl text-white">
                <p className="text-lg mb-2">{language === 'en' ? 'Price Range' : 'نطاق الأسعار'}</p>
                <p className="text-3xl font-bold">
                  {formatPrice(project.min_price || 0)} - {formatPrice(project.max_price || 0)}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'units' && (
            <div className="space-y-4">
              {loading ? (
                <p className="text-center text-gray-500 py-8">
                  {language === 'en' ? 'Loading units...' : 'جاري تحميل الوحدات...'}
                </p>
              ) : units.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                  {language === 'en' ? 'No units available' : 'لا توجد وحدات متاحة'}
                </p>
              ) : (
                units.map((unit) => (
                  <div key={unit.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="text-xl font-bold text-gray-800 mb-2">
                          {unitTypeLabels[unit.unit_type]}
                        </h4>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          unit.status === 'available' ? 'bg-green-100 text-green-800' :
                          unit.status === 'reserved' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {unit.status === 'available' ? (language === 'en' ? 'Available' : 'متاح') :
                           unit.status === 'reserved' ? (language === 'en' ? 'Reserved' : 'محجوز') :
                           (language === 'en' ? 'Sold' : 'مباع')}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-[#1B75BB]">{formatPrice(unit.price)}</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center gap-2">
                        <Bed size={20} className="text-[#1B75BB]" />
                        <span className="text-gray-700">{unit.bedrooms} {language === 'en' ? 'Beds' : 'غرف'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Bath size={20} className="text-[#1B75BB]" />
                        <span className="text-gray-700">{unit.bathrooms} {language === 'en' ? 'Baths' : 'حمامات'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Maximize size={20} className="text-[#1B75BB]" />
                        <span className="text-gray-700">{unit.area} {language === 'en' ? 'm²' : 'م²'}</span>
                      </div>
                      {unit.finishing && (
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={20} className="text-[#1B75BB]" />
                          <span className="text-gray-700">{finishingLabels[unit.finishing]}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'payment' && (
            <div className="space-y-4">
              {loading ? (
                <p className="text-center text-gray-500 py-8">
                  {language === 'en' ? 'Loading payment plans...' : 'جاري تحميل أنظمة الدفع...'}
                </p>
              ) : paymentPlans.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                  {language === 'en' ? 'No payment plans available' : 'لا توجد أنظمة دفع متاحة'}
                </p>
              ) : (
                paymentPlans.map((plan) => (
                  <div key={plan.id} className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-[#1B75BB] rounded-xl p-6">
                    <h4 className="text-2xl font-bold text-gray-800 mb-4">
                      {language === 'en' ? plan.name_en : plan.name_ar}
                    </h4>
                    <p className="text-gray-600 mb-6">
                      {language === 'en' ? plan.description_en : plan.description_ar}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-white p-4 rounded-lg">
                        <p className="text-sm text-gray-500 mb-2">
                          {language === 'en' ? 'Down Payment' : 'المقدم'}
                        </p>
                        <p className="text-3xl font-bold text-[#1B75BB]">{plan.down_payment_percentage}%</p>
                      </div>
                      <div className="bg-white p-4 rounded-lg">
                        <p className="text-sm text-gray-500 mb-2">
                          {language === 'en' ? 'Installments' : 'التقسيط'}
                        </p>
                        <p className="text-3xl font-bold text-[#1B75BB]">
                          {plan.installment_years} {language === 'en' ? 'Years' : 'سنوات'}
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-lg">
                        <p className="text-sm text-gray-500 mb-2">
                          {language === 'en' ? 'On Delivery' : 'عند التسليم'}
                        </p>
                        <p className="text-3xl font-bold text-[#1B75BB]">{plan.delivery_percentage}%</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'media' && (
            <div className="space-y-6">
              {loading ? (
                <p className="text-center text-gray-500 py-8">
                  {language === 'en' ? 'Loading media...' : 'جاري تحميل الوسائط...'}
                </p>
              ) : media.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                  {language === 'en' ? 'No media available' : 'لا توجد وسائط متاحة'}
                </p>
              ) : (
                <>
                  {media.filter(m => m.type === 'image').length > 0 && (
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <ImageIcon className="text-[#1B75BB]" />
                        {language === 'en' ? 'Images' : 'الصور'}
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {media.filter(m => m.type === 'image').map((item) => (
                          <div key={item.id} className="rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                            <img src={item.url} alt={language === 'en' ? item.title_en : item.title_ar} className="w-full h-48 object-cover" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {media.filter(m => m.type === 'video').length > 0 && (
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Video className="text-[#1B75BB]" />
                        {language === 'en' ? 'Videos' : 'الفيديوهات'}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {media.filter(m => m.type === 'video').map((item) => (
                          <div key={item.id} className="rounded-lg overflow-hidden shadow-lg">
                            <video controls className="w-full" src={item.url}>
                              {language === 'en' ? 'Your browser does not support the video tag.' : 'متصفحك لا يدعم تشغيل الفيديو.'}
                            </video>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
