import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter, Linkedin, Youtube } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { supabase } from '../lib/supabase';

interface CompanySettings {
  phone_primary: string;
  email_primary: string;
  address_en: string;
  address_ar: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  twitter_url: string;
  youtube_url: string;
  tiktok_url: string;
  show_facebook: boolean;
  show_instagram: boolean;
  show_linkedin: boolean;
  show_twitter: boolean;
  show_youtube: boolean;
  show_tiktok: boolean;
}

export const Footer = () => {
  const { t, language } = useLanguage();
  const currentYear = new Date().getFullYear();
  const [settings, setSettings] = useState<CompanySettings | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('company_settings')
        .select('*')
        .eq('id', '00000000-0000-0000-0000-000000000001')
        .maybeSingle();

      if (error) throw error;
      if (data) setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  return (
    <footer id="contact" className="bg-gray-900 text-white py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div>
            <div className={`flex items-center gap-3 mb-6 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
              <img
                src="/WhatsApp Image 2025-10-30 at 18.15.43_7fb68b3a.jpg"
                alt="Creative Real Estate Logo"
                className="h-16 w-16 object-contain bg-white rounded-full p-2"
              />
              <div className={`flex flex-col ${language === 'ar' ? 'items-end' : 'items-start'}`}>
                <span className="text-2xl font-bold text-[#1B75BB]">Creative</span>
                <span className="text-sm text-gray-300">{language === 'en' ? 'real estate agents' : 'وكلاء عقارات'}</span>
              </div>
            </div>
            <p className={`text-gray-400 leading-relaxed ${language === 'ar' ? 'text-right' : 'text-left'}`}>
              {t('footerText')}
            </p>
          </div>

          <div>
            <h3 className={`text-xl font-bold mb-6 text-[#1B75BB] ${language === 'ar' ? 'text-right' : 'text-left'}`}>{t('contact')}</h3>
            <div className="space-y-4">
              {settings?.phone_primary && (
                <div className={`flex items-center gap-3 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <Phone size={20} className="text-[#1B75BB] no-flip" />
                  <a href={`tel:${settings.phone_primary}`} className="text-gray-300 hover:text-white transition-colors">
                    {settings.phone_primary}
                  </a>
                </div>
              )}
              {settings?.email_primary && (
                <div className={`flex items-center gap-3 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <Mail size={20} className="text-[#1B75BB] no-flip" />
                  <a href={`mailto:${settings.email_primary}`} className="text-gray-300 hover:text-white transition-colors">
                    {settings.email_primary}
                  </a>
                </div>
              )}
              {settings && (
                <div className={`flex items-center gap-3 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <MapPin size={20} className="text-[#1B75BB] no-flip" />
                  <span className="text-gray-300">
                    {language === 'en' ? settings.address_en || 'Cairo, Egypt' : settings.address_ar || 'القاهرة، مصر'}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className={`text-xl font-bold mb-6 text-[#1B75BB] ${language === 'ar' ? 'text-right' : 'text-left'}`}>
              {language === 'en' ? 'Follow Us' : 'تابعنا'}
            </h3>
            <div className={`flex gap-4 flex-wrap ${language === 'ar' ? 'justify-end' : 'justify-start'}`}>
              {settings?.show_facebook && settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#1B75BB] p-3 rounded-full hover:bg-[#155a94] transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook size={24} />
                </a>
              )}
              {settings?.show_instagram && settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#1B75BB] p-3 rounded-full hover:bg-[#155a94] transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram size={24} />
                </a>
              )}
              {settings?.show_tiktok && settings.tiktok_url && (
                <a
                  href={settings.tiktok_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#1B75BB] p-3 rounded-full hover:bg-[#155a94] transition-colors"
                  aria-label="TikTok"
                >
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                </a>
              )}
              {settings?.show_linkedin && settings.linkedin_url && (
                <a
                  href={settings.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#1B75BB] p-3 rounded-full hover:bg-[#155a94] transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={24} />
                </a>
              )}
              {settings?.show_twitter && settings.twitter_url && (
                <a
                  href={settings.twitter_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#1B75BB] p-3 rounded-full hover:bg-[#155a94] transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter size={24} />
                </a>
              )}
              {settings?.show_youtube && settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#1B75BB] p-3 rounded-full hover:bg-[#155a94] transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube size={24} />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-8 text-center space-y-2">
          <p className="text-gray-400">
            © {currentYear} Creative Real Estate. {t('rights')}.
          </p>
          <p className="text-gray-500 text-sm">
            by <span className="text-[#1B75BB] font-semibold">Mohamed Osman</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
