import { Globe, Home, Building2, Key, Menu, X, MessageCircle, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../LanguageContext';
import { useState } from 'react';

export const Header = () => {
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };


  return (
    <header className="bg-white shadow-md fixed top-0 left-0 right-0 z-50">
      <div className="container mx-auto px-4">
        <div className={`flex items-center justify-between h-16 md:h-20 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
          <Link to="/" onClick={closeMobileMenu} className={`flex items-center gap-2 md:gap-3 hover:opacity-80 transition-opacity ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
            <img
              src="/WhatsApp Image 2025-10-30 at 18.15.43_7fb68b3a.jpg"
              alt="Creative Real Estate Logo"
              className="h-12 w-12 md:h-16 md:w-16 object-contain"
            />
            <div className={`flex flex-col ${language === 'ar' ? 'items-end' : 'items-start'}`}>
              <span className="text-lg md:text-2xl font-bold text-[#1B75BB]">Creative</span>
              <span className="text-xs md:text-sm text-gray-700 font-medium">{language === 'en' ? 'real estate agents' : 'وكلاء عقارات'}</span>
            </div>
          </Link>

          <nav className={`hidden md:flex items-center gap-6 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
            <Link
              to="/"
              className={`flex items-center gap-2 text-gray-700 hover:text-[#1B75BB] transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <Home size={18} className="no-flip" />
              <span>{t('home')}</span>
            </Link>

            <Link
              to="/developers"
              className={`flex items-center gap-2 text-gray-700 hover:text-[#1B75BB] transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <Award size={18} className="no-flip" />
              <span>{language === 'en' ? 'Developers' : 'المطورين'}</span>
            </Link>

            <Link
              to="/primary"
              className={`flex items-center gap-2 text-gray-700 hover:text-[#1B75BB] transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <Building2 size={18} className="no-flip" />
              <span>{language === 'en' ? 'Primary' : 'برايمري'}</span>
            </Link>

            <Link
              to="/resale"
              className={`flex items-center gap-2 text-gray-700 hover:text-[#1B75BB] transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <Key size={18} className="no-flip" />
              <span>{language === 'en' ? 'Resale' : 'ريسيل'}</span>
            </Link>

            <Link
              to="/about"
              className={`flex items-center gap-2 text-gray-700 hover:text-[#1B75BB] transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <span>{t('about')}</span>
            </Link>

            <Link
              to="/contact"
              className={`flex items-center gap-2 bg-[#1B75BB] text-white px-4 py-2 rounded-lg hover:bg-[#155a94] transition-all font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <MessageCircle size={18} className="no-flip" />
              <span>{language === 'en' ? 'Contact Us' : 'استفسر الآن'}</span>
            </Link>
          </nav>

          <div className={`flex items-center gap-2 md:gap-3 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
            <button
              onClick={toggleLanguage}
              className={`flex items-center gap-1 md:gap-2 px-2 md:px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm md:text-base ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <Globe size={16} className="md:w-[18px] md:h-[18px] no-flip" />
              <span className="font-medium">{language === 'en' ? 'ع' : 'EN'}</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {mobileMenuOpen ? <X size={24} className="no-flip" /> : <Menu size={24} className="no-flip" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t shadow-lg">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-2">
            <Link
              to="/"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <Home size={20} className="no-flip" />
              <span>{t('home')}</span>
            </Link>

            <Link
              to="/developers"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <Award size={20} className="no-flip" />
              <span>{language === 'en' ? 'Developers' : 'المطورين'}</span>
            </Link>

            <Link
              to="/primary"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <Building2 size={20} className="no-flip" />
              <span>{language === 'en' ? 'Primary Market' : 'السوق الأساسي'}</span>
            </Link>

            <Link
              to="/resale"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <Key size={20} className="no-flip" />
              <span>{language === 'en' ? 'Resale Market' : 'سوق الريسيل'}</span>
            </Link>

            <Link
              to="/about"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <span>{t('about')}</span>
            </Link>

            <Link
              to="/contact"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 px-4 py-3 bg-[#1B75BB] text-white hover:bg-[#155a94] rounded-lg transition-colors font-medium ${language === 'ar' ? 'flex-row-reverse' : ''}`}
            >
              <MessageCircle size={20} className="no-flip" />
              <span>{language === 'en' ? 'Contact Us' : 'استفسر الآن'}</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
