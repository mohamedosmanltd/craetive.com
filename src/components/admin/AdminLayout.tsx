import { ReactNode, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdmin } from '../../contexts/AdminContext';
import { useLanguage } from '../../LanguageContext';
import {
  LayoutDashboard,
  Building2,
  FolderKanban,
  Key,
  LogOut,
  Menu,
  X,
  Home,
  Settings,
  Users,
  MapPin,
  Phone,
  Search,
  Mail,
  Languages,
} from 'lucide-react';
import { useState } from 'react';

interface AdminLayoutProps {
  children: ReactNode;
}

export const AdminLayout = ({ children }: AdminLayoutProps) => {
  const { admin, signOut } = useAdmin();
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleSignOut = () => {
    signOut();
    navigate('/admin/login');
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  const menuItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: t('dashboard') },
    { path: '/admin/developers', icon: Building2, label: t('developers') },
    { path: '/admin/projects', icon: FolderKanban, label: t('projects') },
    { path: '/admin/resale', icon: Key, label: t('resaleListings') },
    { path: '/admin/areas', icon: MapPin, label: t('areasManagement') },
    { path: '/admin/featured-areas', icon: MapPin, label: t('featuredAreas') },
    { path: '/admin/crm', icon: Mail, label: t('crmLeads') },
    { path: '/admin/contact', icon: Phone, label: language === 'en' ? 'Contact Settings' : 'إعدادات التواصل' },
    { path: '/admin/company-settings', icon: Phone, label: t('companySettings') },
    { path: '/admin/seo', icon: Search, label: t('seoManagement') },
    { path: '/admin/settings', icon: Settings, label: t('siteSettings') },
  ];

  if (admin?.role === 'super_admin') {
    menuItems.push({ path: '/admin/users', icon: Users, label: t('adminUsers') });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-lg fixed top-0 left-0 right-0 z-50">
        <div className="px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>

              <Link to="/admin/dashboard" className={`flex items-center gap-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                <div className="w-10 h-10 bg-gradient-to-br from-[#1B75BB] to-[#155a94] rounded-lg flex items-center justify-center">
                  <Building2 className="text-white no-flip" size={24} />
                </div>
                <span className="text-xl font-bold text-gray-900">{t('adminPanel')}</span>
              </Link>
            </div>

            <div className={`flex items-center gap-4 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
              <button
                onClick={toggleLanguage}
                className={`flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors ${language === 'ar' ? 'flex-row-reverse' : ''}`}
                title={language === 'en' ? 'العربية' : 'English'}
              >
                <Languages size={18} className="no-flip" />
                <span className="hidden md:inline">{language === 'en' ? 'عربي' : 'EN'}</span>
              </button>

              <Link
                to="/"
                className={`hidden md:flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors ${language === 'ar' ? 'flex-row-reverse' : ''}`}
              >
                <Home size={18} className="no-flip" />
                <span>{t('viewSite')}</span>
              </Link>

              <div className={`flex items-center gap-3 px-4 py-2 bg-gray-100 rounded-lg ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                <div className="w-8 h-8 bg-gradient-to-br from-[#1B75BB] to-[#155a94] rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">
                    {admin?.full_name.charAt(0)}
                  </span>
                </div>
                <div className={`hidden md:block ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                  <p className="text-sm font-semibold text-gray-900">{admin?.full_name}</p>
                  <p className="text-xs text-gray-500">{admin?.role}</p>
                </div>
              </div>

              <button
                onClick={handleSignOut}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title={t('signOut')}
              >
                <LogOut size={20} className="no-flip" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className={`flex pt-16 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
        <aside
          className={`fixed lg:static inset-y-0 ${language === 'ar' ? 'right-0' : 'left-0'} z-40 w-64 bg-white shadow-lg transform transition-transform duration-300 lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full' : '-translate-x-full')
          } pt-16 lg:pt-0`}
        >
          <nav className="p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${language === 'ar' ? 'flex-row-reverse' : ''}`}
                >
                  <Icon size={20} className="no-flip" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-4 lg:p-8 min-h-screen">
          {children}
        </main>
      </div>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};
