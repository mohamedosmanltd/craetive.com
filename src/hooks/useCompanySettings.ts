import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface CompanySettings {
  phone_primary: string;
  phone_secondary: string;
  whatsapp_primary: string;
  whatsapp_secondary: string;
}

export const useCompanySettings = () => {
  const [settings, setSettings] = useState<CompanySettings>({
    phone_primary: '',
    phone_secondary: '',
    whatsapp_primary: '',
    whatsapp_secondary: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data } = await supabase
          .from('company_settings')
          .select('phone_primary, phone_secondary, whatsapp_primary, whatsapp_secondary')
          .eq('id', '00000000-0000-0000-0000-000000000001')
          .maybeSingle();

        if (data) {
          setSettings(data);
        }
      } catch (error) {
        console.error('Error loading company settings:', error);
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  return { settings, loading };
};
