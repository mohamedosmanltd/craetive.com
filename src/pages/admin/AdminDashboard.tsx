import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../LanguageContext';
import {
  Building2,
  FolderKanban,
  Key,
  TrendingUp,
  CheckCircle,
  Clock,
  XCircle,
  Activity,
} from 'lucide-react';

interface Stats {
  totalDevelopers: number;
  totalProjects: number;
  totalResale: number;
  pendingResale: number;
  approvedResale: number;
  rejectedResale: number;
}

export const AdminDashboard = () => {
  const { t } = useLanguage();
  const [stats, setStats] = useState<Stats>({
    totalDevelopers: 0,
    totalProjects: 0,
    totalResale: 0,
    pendingResale: 0,
    approvedResale: 0,
    rejectedResale: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [developers, projects, resale] = await Promise.all([
        supabase.from('developers').select('id', { count: 'exact', head: true }),
        supabase.from('projects').select('id', { count: 'exact', head: true }),
        supabase.from('resale_listings').select('status'),
      ]);

      const resaleData = resale.data || [];

      setStats({
        totalDevelopers: developers.count || 0,
        totalProjects: projects.count || 0,
        totalResale: resaleData.length,
        pendingResale: resaleData.filter((r) => r.status === 'pending').length,
        approvedResale: resaleData.filter((r) => r.status === 'approved').length,
        rejectedResale: resaleData.filter((r) => r.status === 'rejected').length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: t('totalDevelopers'),
      value: stats.totalDevelopers,
      icon: Building2,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      title: t('totalProjects'),
      value: stats.totalProjects,
      icon: FolderKanban,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
    {
      title: t('totalResale'),
      value: stats.totalResale,
      icon: Key,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      title: t('pendingApproval'),
      value: stats.pendingResale,
      icon: Clock,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
    },
    {
      title: t('approvedListings'),
      value: stats.approvedResale,
      icon: CheckCircle,
      color: 'from-teal-500 to-teal-600',
      bgColor: 'bg-teal-50',
      textColor: 'text-teal-600',
    },
    {
      title: t('rejectedListings'),
      value: stats.rejectedResale,
      icon: XCircle,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-50',
      textColor: 'text-red-600',
    },
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-[#1B75BB] border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Activity className="text-[#1B75BB]" size={36} />
              {t('dashboardOverview')}
            </h1>
            <p className="text-gray-600 mt-2">{t('welcomeAdmin')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`${card.bgColor} p-3 rounded-xl`}>
                    <Icon className={card.textColor} size={24} />
                  </div>
                  <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
                    <TrendingUp size={16} />
                  </div>
                </div>

                <h3 className="text-gray-600 text-sm font-medium mb-1">{card.title}</h3>
                <p className="text-4xl font-bold text-gray-900">{card.value}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('quickStats')}</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-gray-700 font-medium">{t('developers')}</span>
                <span className="text-2xl font-bold text-blue-600">{stats.totalDevelopers}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-gray-700 font-medium">{t('projects')}</span>
                <span className="text-2xl font-bold text-purple-600">{stats.totalProjects}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-gray-700 font-medium">{t('resaleListings')}</span>
                <span className="text-2xl font-bold text-green-600">{stats.totalResale}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('resaleStatus')}</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Clock className="text-orange-600" size={20} />
                  <span className="text-gray-700 font-medium">{t('pending')}</span>
                </div>
                <span className="text-2xl font-bold text-orange-600">{stats.pendingResale}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="text-teal-600" size={20} />
                  <span className="text-gray-700 font-medium">{t('approved')}</span>
                </div>
                <span className="text-2xl font-bold text-teal-600">{stats.approvedResale}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <XCircle className="text-red-600" size={20} />
                  <span className="text-gray-700 font-medium">{t('rejected')}</span>
                </div>
                <span className="text-2xl font-bold text-red-600">{stats.rejectedResale}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
