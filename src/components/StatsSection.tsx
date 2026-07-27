import { Building2, Users, MapPin, Award } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useEffect, useState } from 'react';

export const StatsSection = () => {
  const { language } = useLanguage();
  const [counts, setCounts] = useState({
    projects: 0,
    units: 0,
    cities: 0,
    clients: 0,
  });

  const stats = [
    {
      icon: Building2,
      label: language === 'en' ? 'Projects' : 'المشاريع',
      value: 150,
      color: 'from-blue-500 to-blue-600',
    },
    {
      icon: Users,
      label: language === 'en' ? 'Happy Clients' : 'عملاء سعداء',
      value: 2500,
      color: 'from-green-500 to-green-600',
    },
    {
      icon: MapPin,
      label: language === 'en' ? 'Cities' : 'المدن',
      value: 15,
      color: 'from-purple-500 to-purple-600',
    },
    {
      icon: Award,
      label: language === 'en' ? 'Years Experience' : 'سنوات الخبرة',
      value: 12,
      color: 'from-orange-500 to-orange-600',
    },
  ];

  useEffect(() => {
    stats.forEach((stat, index) => {
      let current = 0;
      const increment = stat.value / 50;
      const timer = setInterval(() => {
        current += increment;
        if (current >= stat.value) {
          current = stat.value;
          clearInterval(timer);
        }
        setCounts((prev) => {
          const newCounts = { ...prev };
          const keys = ['projects', 'clients', 'cities', 'clients'];
          newCounts[keys[index] as keyof typeof counts] = Math.floor(current);
          return newCounts;
        });
      }, 30);
    });
  }, []);

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            {language === 'en' ? 'Why Choose Us?' : 'لماذا تختارنا؟'}
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {language === 'en'
              ? 'Leading the real estate market with exceptional service and results'
              : 'نقود سوق العقارات بخدمة استثنائية ونتائج مذهلة'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
            >
              <div className={`w-16 h-16 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-6 mx-auto`}>
                <stat.icon size={32} className="text-white" />
              </div>
              <p className="text-4xl md:text-5xl font-bold text-gray-800 mb-2 text-center">
                {index === 0 ? counts.projects :
                 index === 1 ? counts.clients :
                 index === 2 ? counts.cities :
                 counts.clients}+
              </p>
              <p className="text-gray-600 text-lg font-medium text-center">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
