import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, adminDataOperation } from '../lib/supabase';
import { useLanguage } from '../LanguageContext';
import { useAdmin } from '../contexts/AdminContext';
import { Upload, Loader, CheckCircle, X, Image as ImageIcon } from 'lucide-react';
import ImageUpload from '../components/ImageUpload';
import MultiImageUpload from '../components/MultiImageUpload';
import { MultiVideoUpload } from '../components/MultiVideoUpload';

export const AddListingPage = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { admin, isAuthenticated } = useAdmin();
  const [compounds, setCompounds] = useState<any[]>([]);
  const [areas, setAreas] = useState<any[]>([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!isAuthenticated) {
      navigate('/admin/login');
    }
    loadCompounds();
    loadAreas();
  }, [isAuthenticated, navigate]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    listing_type: 'sale_residential',
    title_en: '',
    title_ar: '',
    description_en: '',
    description_ar: '',
    city: 'New Cairo',
    area_en: '',
    area_ar: '',
    area_id: '',
    compound_id: '',
    compound_name_en: '',
    compound_name_ar: '',
    address_details_en: '',
    address_details_ar: '',
    property_type: 'apartment',
    bedrooms: 2,
    bathrooms: 2,
    area: 100,
    floor: 1,
    total_floors: 1,
    finishing: 'finished',
    furnished: false,
    price: 1000000,
    price_per_meter: 0,
    negotiable: false,
    payment_terms_en: '',
    payment_terms_ar: '',
    features_en: '',
    features_ar: '',
    view_en: '',
    view_ar: '',
    main_image: '',
    images: [] as string[],
    video_url: '',
    video_urls: [] as string[],
    virtual_tour_url: '',
    owner_name: '',
    owner_phone: '',
    owner_email: '',
    owner_whatsapp: '',
  });

  const loadCompounds = async () => {
    try {
      const { data, error } = await supabase
        .from('compounds')
        .select('*, areas(name_en, name_ar)')
        .eq('is_active', true)
        .order('name_en');

      if (error) throw error;
      if (data) setCompounds(data);
    } catch (error) {
      console.error('Error loading compounds:', error);
    }
  };

  const loadAreas = async () => {
    try {
      const { data, error } = await supabase
        .from('areas')
        .select('*')
        .eq('is_active', true)
        .order('name_en');

      if (error) throw error;
      if (data) setAreas(data);
    } catch (error) {
      console.error('Error loading areas:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.main_image) {
      alert(language === 'en' ? 'Please add a property image' : 'من فضلك أضف صورة للعقار');
      return;
    }

    setLoading(true);

    try {

      const features_en = formData.features_en.split(',').map((f) => f.trim()).filter(Boolean);
      const features_ar = formData.features_ar.split(',').map((f) => f.trim()).filter(Boolean);

      const price_per_meter = formData.area > 0 ? formData.price / formData.area : 0;

      await adminDataOperation('insert', 'resale_listings', {
        ...formData,
        main_image: formData.main_image,
        price_per_meter,
        features_en,
        features_ar,
        user_id: admin?.id || null,
        status: 'approved',
        approved_by_admin: admin?.id || null,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/resale');
      }, 2000);
    } catch (error) {
      console.error('Error creating listing:', error);
      alert(language === 'en' ? 'Error creating listing' : 'خطأ في إضافة العقار');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center bg-gray-50">
        <div className="text-center bg-white p-12 rounded-2xl shadow-xl max-w-md">
          <CheckCircle size={64} className="mx-auto mb-4 text-green-600" />
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            {language === 'en' ? 'Success!' : 'تم بنجاح!'}
          </h2>
          <p className="text-gray-600">
            {language === 'en'
              ? 'Your listing has been submitted and is pending approval'
              : 'تم إرسال عقارك وهو في انتظار الموافقة'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            {language === 'en' ? 'Add Your Property' : 'أضف عقارك'}
          </h1>
          <p className="text-gray-600 mb-8">
            {language === 'en'
              ? 'Fill in the details below to list your property'
              : 'املأ التفاصيل أدناه لإضافة عقارك'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? 'Listing Type' : 'نوع الإعلان'}
              </label>
              <select
                value={formData.listing_type}
                onChange={(e) => setFormData({ ...formData, listing_type: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              >
                <option value="sale_residential">{language === 'en' ? 'Residential For Sale' : 'سكني للبيع'}</option>
                <option value="sale_commercial">{language === 'en' ? 'Commercial For Sale' : 'تجاري للبيع'}</option>
                <option value="rent_residential">{language === 'en' ? 'Residential For Rent' : 'سكني للإيجار'}</option>
                <option value="rent_commercial">{language === 'en' ? 'Commercial For Rent' : 'تجاري للإيجار'}</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Title (English)' : 'العنوان (إنجليزي)'}
                </label>
                <input
                  type="text"
                  value={formData.title_en}
                  onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Title (Arabic)' : 'العنوان (عربي)'}
                </label>
                <input
                  type="text"
                  value={formData.title_ar}
                  onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Description (English)' : 'الوصف (إنجليزي)'}
                </label>
                <textarea
                  value={formData.description_en}
                  onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Description (Arabic)' : 'الوصف (عربي)'}
                </label>
                <textarea
                  value={formData.description_ar}
                  onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-24"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'City' : 'المدينة'}
                </label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  required
                >
                  <option value="New Cairo">New Cairo</option>
                  <option value="6th October">6th October</option>
                  <option value="Sheikh Zayed">Sheikh Zayed</option>
                  <option value="North Coast">North Coast</option>
                  <option value="Ain Sokhna">Ain Sokhna</option>
                  <option value="New Capital">New Capital</option>
                  <option value="Mostakbal City">Mostakbal City</option>
                  <option value="Heliopolis">Heliopolis</option>
                  <option value="Nasr City">Nasr City</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Area (English)' : 'المنطقة (إنجليزي)'}
                </label>
                <input
                  type="text"
                  value={formData.area_en}
                  onChange={(e) => setFormData({ ...formData, area_en: e.target.value })}
                  placeholder={language === 'en' ? 'e.g., Fifth Settlement' : 'مثال: التجمع الخامس'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Area (Arabic)' : 'المنطقة (عربي)'}
                </label>
                <input
                  type="text"
                  value={formData.area_ar}
                  onChange={(e) => setFormData({ ...formData, area_ar: e.target.value })}
                  placeholder={language === 'en' ? 'e.g., التجمع الخامس' : 'مثال: التجمع الخامس'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Compound' : 'الكمبوند'}
                </label>
                <select
                  value={formData.compound_id}
                  onChange={(e) => {
                    const selectedCompound = compounds.find(c => c.id === e.target.value);
                    setFormData({
                      ...formData,
                      compound_id: e.target.value,
                      compound_name_en: selectedCompound?.name_en || '',
                      compound_name_ar: selectedCompound?.name_ar || '',
                      area_id: selectedCompound?.area_id || formData.area_id,
                    });
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                >
                  <option value="">{language === 'en' ? 'Select Compound (Optional)' : 'اختر الكمبوند (اختياري)'}</option>
                  {compounds.map((compound: any) => (
                    <option key={compound.id} value={compound.id}>
                      {language === 'en' ? compound.name_en : compound.name_ar}
                      {compound.areas && ` - ${language === 'en' ? compound.areas.name_en : compound.areas.name_ar}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Property Type' : 'نوع العقار'}
                </label>
                <select
                  value={formData.property_type}
                  onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  required
                >
                  <option value="apartment">{language === 'en' ? 'Apartment' : 'شقة'}</option>
                  <option value="villa">{language === 'en' ? 'Villa' : 'فيلا'}</option>
                  <option value="townhouse">{language === 'en' ? 'Townhouse' : 'تاون هاوس'}</option>
                  <option value="penthouse">{language === 'en' ? 'Penthouse' : 'بنتهاوس'}</option>
                  <option value="duplex">{language === 'en' ? 'Duplex' : 'دوبلكس'}</option>
                  <option value="studio">{language === 'en' ? 'Studio' : 'استوديو'}</option>
                  <option value="office">{language === 'en' ? 'Office' : 'مكتب'}</option>
                  <option value="shop">{language === 'en' ? 'Shop' : 'محل'}</option>
                  <option value="warehouse">{language === 'en' ? 'Warehouse' : 'مخزن'}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Bedrooms' : 'غرف النوم'}
                </label>
                <input
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Bathrooms' : 'الحمامات'}
                </label>
                <input
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Area (m²)' : 'المساحة (م²)'}
                </label>
                <input
                  type="number"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Floor' : 'الطابق'}
                </label>
                <input
                  type="number"
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Total Floors' : 'إجمالي الطوابق'}
                </label>
                <input
                  type="number"
                  value={formData.total_floors}
                  onChange={(e) => setFormData({ ...formData, total_floors: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Finishing' : 'التشطيب'}
                </label>
                <select
                  value={formData.finishing}
                  onChange={(e) => setFormData({ ...formData, finishing: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                >
                  <option value="finished">{language === 'en' ? 'Finished' : 'تشطيب كامل'}</option>
                  <option value="semi_finished">{language === 'en' ? 'Semi-Finished' : 'نصف تشطيب'}</option>
                  <option value="unfinished">{language === 'en' ? 'Unfinished' : 'بدون تشطيب'}</option>
                  <option value="luxury">{language === 'en' ? 'Luxury' : 'تشطيب فاخر'}</option>
                  <option value="core_and_shell">{language === 'en' ? 'Core & Shell' : 'عظم'}</option>
                </select>
              </div>

              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer pb-3">
                  <input
                    type="checkbox"
                    checked={formData.furnished}
                    onChange={(e) => setFormData({ ...formData, furnished: e.target.checked })}
                    className="w-5 h-5 text-[#1B75BB] rounded focus:ring-2 focus:ring-[#1B75BB]"
                  />
                  <span className="text-gray-700 font-medium">{language === 'en' ? 'Furnished' : 'مفروش'}</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? 'Price (EGP)' : 'السعر (جنيه)'}
              </label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
                min="0"
              />
              {formData.area > 0 && formData.price > 0 && (
                <p className="mt-1 text-sm text-gray-600">
                  {language === 'en' ? 'Price per m²:' : 'سعر المتر:'} {Math.round(formData.price / formData.area).toLocaleString()} {language === 'en' ? 'EGP' : 'جنيه'}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'View (English)' : 'الإطلالة (إنجليزي)'}
                </label>
                <input
                  type="text"
                  value={formData.view_en}
                  onChange={(e) => setFormData({ ...formData, view_en: e.target.value })}
                  placeholder={language === 'en' ? 'e.g., Garden, Pool, Street' : 'مثال: حديقة، حمام سباحة، شارع'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'View (Arabic)' : 'الإطلالة (عربي)'}
                </label>
                <input
                  type="text"
                  value={formData.view_ar}
                  onChange={(e) => setFormData({ ...formData, view_ar: e.target.value })}
                  placeholder={language === 'en' ? 'e.g., حديقة، حمام سباحة' : 'مثال: حديقة، حمام سباحة'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Features (English)' : 'المميزات (إنجليزي)'}
                </label>
                <textarea
                  value={formData.features_en}
                  onChange={(e) => setFormData({ ...formData, features_en: e.target.value })}
                  placeholder={language === 'en' ? 'Separate with commas: AC, Balcony, Parking' : 'افصل بفواصل: تكييف، بلكونة، موقف سيارات'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Features (Arabic)' : 'المميزات (عربي)'}
                </label>
                <textarea
                  value={formData.features_ar}
                  onChange={(e) => setFormData({ ...formData, features_ar: e.target.value })}
                  placeholder={language === 'en' ? 'Separate with commas' : 'افصل بفواصل: تكييف، بلكونة، موقف سيارات'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Payment Terms (English)' : 'شروط الدفع (إنجليزي)'}
                </label>
                <textarea
                  value={formData.payment_terms_en}
                  onChange={(e) => setFormData({ ...formData, payment_terms_en: e.target.value })}
                  placeholder={language === 'en' ? 'e.g., Cash, Installments available' : 'مثال: كاش، أقساط متاحة'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Payment Terms (Arabic)' : 'شروط الدفع (عربي)'}
                </label>
                <textarea
                  value={formData.payment_terms_ar}
                  onChange={(e) => setFormData({ ...formData, payment_terms_ar: e.target.value })}
                  placeholder={language === 'en' ? 'e.g., كاش، أقساط' : 'مثال: كاش، أقساط متاحة'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] h-20"
                />
              </div>
            </div>

            <ImageUpload
              label={language === 'en' ? 'Main Property Image (JPEG/PNG only)' : 'الصورة الرئيسية للعقار (JPEG/PNG فقط)'}
              value={formData.main_image}
              onChange={(url) => setFormData({ ...formData, main_image: url })}
            />

            <div className="border-t pt-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                {language === 'en' ? 'Additional Property Images' : 'صور إضافية للعقار'}
              </h3>
              <MultiImageUpload
                value={formData.images}
                onChange={(images) => setFormData({ ...formData, images })}
                label={language === 'en' ? 'Upload More Images' : 'رفع المزيد من الصور'}
                maxImages={10}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Video URL (YouTube/Vimeo)' : 'رابط الفيديو (YouTube/Vimeo)'}
                </label>
                <input
                  type="url"
                  value={formData.video_url}
                  onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                  placeholder="https://youtube.com/watch?v=..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Virtual Tour URL' : 'رابط الجولة الافتراضية'}
                </label>
                <input
                  type="url"
                  value={formData.virtual_tour_url}
                  onChange={(e) => setFormData({ ...formData, virtual_tour_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>

              <div>
                <MultiVideoUpload
                  value={formData.video_urls}
                  onChange={(urls) => setFormData({ ...formData, video_urls: urls })}
                  label={language === 'en' ? 'Property Videos (Optional)' : 'فيديوهات العقار (اختياري)'}
                  maxVideos={3}
                />
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-gray-900">
                {language === 'en' ? 'Contact Information' : 'معلومات التواصل'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'en' ? 'Your Name' : 'اسمك'}
                  </label>
                  <input
                    type="text"
                    value={formData.owner_name}
                    onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'en' ? 'Phone Number' : 'رقم الهاتف'}
                  </label>
                  <input
                    type="tel"
                    value={formData.owner_phone}
                    onChange={(e) => setFormData({ ...formData, owner_phone: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
                  </label>
                  <input
                    type="email"
                    value={formData.owner_email}
                    onChange={(e) => setFormData({ ...formData, owner_email: e.target.value })}
                    placeholder={language === 'en' ? 'Optional' : 'اختياري'}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'en' ? 'WhatsApp Number' : 'رقم الواتساب'}
                  </label>
                  <input
                    type="tel"
                    value={formData.owner_whatsapp}
                    onChange={(e) => setFormData({ ...formData, owner_whatsapp: e.target.value })}
                    placeholder={language === 'en' ? 'Optional' : 'اختياري'}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.negotiable}
                  onChange={(e) => setFormData({ ...formData, negotiable: e.target.checked })}
                  className="w-5 h-5 text-[#1B75BB] rounded focus:ring-2 focus:ring-[#1B75BB]"
                />
                <span className="text-gray-700">{language === 'en' ? 'Price Negotiable' : 'السعر قابل للتفاوض'}</span>
              </label>
            </div>

            <div className="pt-6 border-t">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1B75BB] text-white px-8 py-4 rounded-xl hover:bg-[#155a94] transition-colors font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader className="animate-spin" size={24} />
                    {language === 'en' ? 'Submitting...' : 'جاري الإرسال...'}
                  </>
                ) : (
                  <>
                    <Upload size={24} />
                    {language === 'en' ? 'Submit Listing' : 'إرسال الإعلان'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
