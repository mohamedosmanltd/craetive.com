import { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Phone, Save, Plus, Trash2, MapPin, Briefcase } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AdminPhone {
  number: string;
  label: string;
}

interface SalesPhone {
  number: string;
  whatsapp: boolean;
  call: boolean;
}

interface ContactSettings {
  id: string;
  admin_phones: AdminPhone[];
  sales_phones: SalesPhone[];
  hr_phone: string;
  hr_whatsapp_enabled: boolean;
  company_location: {
    lat: number;
    lng: number;
    address_en: string;
    address_ar: string;
  };
}

export function AdminContactPage() {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<ContactSettings | null>(null);
  const [locationPin, setLocationPin] = useState({ lat: 30.0444, lng: 31.2357 });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('contact_settings')
        .select('*')
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setSettings(data);
        if (data.company_location?.lat && data.company_location?.lng) {
          setLocationPin({
            lat: data.company_location.lat,
            lng: data.company_location.lng,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    setLoading(true);

    try {
      const { error } = await supabase
        .from('contact_settings')
        .update({
          ...settings,
          company_location: {
            ...settings.company_location,
            lat: locationPin.lat,
            lng: locationPin.lng,
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', settings.id);

      if (error) throw error;
      alert('Settings saved successfully!');
    } catch (error: any) {
      alert('Error saving settings: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const addAdminPhone = () => {
    if (!settings) return;
    setSettings({
      ...settings,
      admin_phones: [...settings.admin_phones, { number: '', label: '' }],
    });
  };

  const removeAdminPhone = (index: number) => {
    if (!settings) return;
    setSettings({
      ...settings,
      admin_phones: settings.admin_phones.filter((_, i) => i !== index),
    });
  };

  const updateAdminPhone = (index: number, field: keyof AdminPhone, value: string) => {
    if (!settings) return;
    const updated = [...settings.admin_phones];
    updated[index] = { ...updated[index], [field]: value };
    setSettings({ ...settings, admin_phones: updated });
  };

  const addSalesPhone = () => {
    if (!settings) return;
    setSettings({
      ...settings,
      sales_phones: [...settings.sales_phones, { number: '', whatsapp: true, call: true }],
    });
  };

  const removeSalesPhone = (index: number) => {
    if (!settings) return;
    setSettings({
      ...settings,
      sales_phones: settings.sales_phones.filter((_, i) => i !== index),
    });
  };

  const updateSalesPhone = (index: number, field: keyof SalesPhone, value: any) => {
    if (!settings) return;
    const updated = [...settings.sales_phones];
    updated[index] = { ...updated[index], [field]: value };
    setSettings({ ...settings, sales_phones: updated });
  };

  if (!settings) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-[#1B75BB] border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Contact Settings</h1>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-3 bg-[#1B75BB] text-white rounded-lg hover:bg-[#155a94] transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={20} />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Phone className="text-[#1B75BB]" size={24} />
                Administration Phones
              </h2>
              <button
                onClick={addAdminPhone}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
              >
                <Plus size={18} />
                Add Phone
              </button>
            </div>
            <div className="space-y-3">
              {settings.admin_phones.map((phone, index) => (
                <div key={index} className="flex gap-3">
                  <input
                    type="text"
                    value={phone.number}
                    onChange={(e) => updateAdminPhone(index, 'number', e.target.value)}
                    placeholder="Phone Number"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B75BB]"
                  />
                  <input
                    type="text"
                    value={phone.label}
                    onChange={(e) => updateAdminPhone(index, 'label', e.target.value)}
                    placeholder="Label (e.g., Office)"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B75BB]"
                  />
                  <button
                    onClick={() => removeAdminPhone(index)}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Phone className="text-green-600" size={24} />
                Sales Department Phones
              </h2>
              <button
                onClick={addSalesPhone}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
              >
                <Plus size={18} />
                Add Phone
              </button>
            </div>
            <div className="space-y-3">
              {settings.sales_phones.map((phone, index) => (
                <div key={index} className="flex gap-3 items-center">
                  <input
                    type="text"
                    value={phone.number}
                    onChange={(e) => updateSalesPhone(index, 'number', e.target.value)}
                    placeholder="Phone Number"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B75BB]"
                  />
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={phone.whatsapp}
                      onChange={(e) => updateSalesPhone(index, 'whatsapp', e.target.checked)}
                      className="w-5 h-5"
                    />
                    <span>WhatsApp</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={phone.call}
                      onChange={(e) => updateSalesPhone(index, 'call', e.target.checked)}
                      className="w-5 h-5"
                    />
                    <span>Call</span>
                  </label>
                  <button
                    onClick={() => removeSalesPhone(index)}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Briefcase className="text-orange-600" size={24} />
              HR Contact
            </h2>
            <div className="flex gap-3 items-center">
              <input
                type="text"
                value={settings.hr_phone}
                onChange={(e) => setSettings({ ...settings, hr_phone: e.target.value })}
                placeholder="HR Phone Number"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B75BB]"
              />
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.hr_whatsapp_enabled}
                  onChange={(e) =>
                    setSettings({ ...settings, hr_whatsapp_enabled: e.target.checked })
                  }
                  className="w-5 h-5"
                />
                <span>Enable WhatsApp</span>
              </label>
            </div>
          </div>

          <div className="border-t pt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="text-red-600" size={24} />
              Company Location
            </h2>
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={locationPin.lat}
                  onChange={(e) => setLocationPin({ ...locationPin, lat: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={locationPin.lng}
                  onChange={(e) => setLocationPin({ ...locationPin, lng: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Address (English)</label>
                <input
                  type="text"
                  value={settings.company_location.address_en || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      company_location: { ...settings.company_location, address_en: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Address (Arabic)</label>
                <input
                  type="text"
                  value={settings.company_location.address_ar || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      company_location: { ...settings.company_location, address_ar: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B75BB]"
                />
              </div>
            </div>
            <div className="bg-gray-100 rounded-lg p-4">
              <iframe
                src={`https://www.google.com/maps?q=${locationPin.lat},${locationPin.lng}&output=embed`}
                width="100%"
                height="400"
                style={{ border: 0 }}
                loading="lazy"
                className="rounded-lg"
              ></iframe>
              <p className="text-sm text-gray-600 mt-2">
                Click on the map and use Google Maps to find your exact location, then copy the coordinates above
              </p>
            </div>
          </div>
        </div>

        <CareerApplications />
      </div>
    </AdminLayout>
  );
}

function CareerApplications() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('career_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications(data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('career_applications')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      fetchApplications();
    } catch (error: any) {
      alert('Error updating status: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#1B75BB] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Briefcase className="text-[#1B75BB]" size={28} />
        Career Applications ({applications.length})
      </h2>
      <div className="space-y-4">
        {applications.map((app) => (
          <div key={app.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{app.full_name}</h3>
                <p className="text-gray-600">{app.position}</p>
              </div>
              <select
                value={app.status}
                onChange={(e) => updateStatus(app.id, e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1B75BB]"
              >
                <option value="new">New</option>
                <option value="reviewing">Reviewing</option>
                <option value="interviewed">Interviewed</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="grid md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="font-semibold">Email:</span> {app.email}
              </div>
              <div>
                <span className="font-semibold">Phone:</span> {app.phone}
              </div>
              <div>
                <span className="font-semibold">Experience:</span> {app.experience_years} years
              </div>
              <div>
                <span className="font-semibold">Applied:</span>{' '}
                {new Date(app.created_at).toLocaleDateString()}
              </div>
            </div>
            {app.cover_letter && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700">{app.cover_letter}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
