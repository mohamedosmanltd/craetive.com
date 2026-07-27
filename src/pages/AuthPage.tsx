import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../LanguageContext';
import { Loader, LogIn, UserPlus, AlertTriangle } from 'lucide-react';
import { checkPasswordLeaked, validatePasswordStrength } from '../utils/passwordValidation';

export const AuthPage = () => {
  const { language } = useLanguage();
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordWarning, setPasswordWarning] = useState('');

  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  const [registerData, setRegisterData] = useState({
    email: '',
    password: '',
    phone: '',
    fullName: '',
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await signIn(loginData.email, loginData.password);

    if (error) {
      setError(language === 'en' ? 'Invalid email or password' : 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
      setLoading(false);
    } else {
      navigate('/');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setPasswordWarning('');

    const strengthCheck = validatePasswordStrength(registerData.password);
    if (!strengthCheck.isValid) {
      setError(language === 'en' ? strengthCheck.message! : 'كلمة المرور ضعيفة جدًا');
      setLoading(false);
      return;
    }

    const leakCheck = await checkPasswordLeaked(registerData.password);
    if (leakCheck.isLeaked) {
      setError(
        language === 'en'
          ? `This password has been compromised in ${leakCheck.occurrences?.toLocaleString()} data breaches. Please choose a different password.`
          : `تم اختراق كلمة المرور هذه في ${leakCheck.occurrences?.toLocaleString()} عملية اختراق. يرجى اختيار كلمة مرور مختلفة.`
      );
      setLoading(false);
      return;
    }

    const { error } = await signUp(registerData.email, registerData.password, registerData.phone, registerData.fullName);

    if (error) {
      setError(language === 'en' ? 'Error creating account' : 'خطأ في إنشاء الحساب');
      setLoading(false);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1B75BB] to-[#155a94] flex items-center justify-center px-4 pt-20">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-3 rounded-xl font-bold transition-all ${
              mode === 'login'
                ? 'bg-[#1B75BB] text-white shadow-lg'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <LogIn className="inline mr-2" size={20} />
            {language === 'en' ? 'Login' : 'تسجيل الدخول'}
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-3 rounded-xl font-bold transition-all ${
              mode === 'register'
                ? 'bg-[#1B75BB] text-white shadow-lg'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <UserPlus className="inline mr-2" size={20} />
            {language === 'en' ? 'Register' : 'تسجيل جديد'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
              </label>
              <input
                type="email"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? 'Password' : 'كلمة المرور'}
              </label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1B75BB] text-white px-8 py-4 rounded-xl hover:bg-[#155a94] transition-colors font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={24} />
                  {language === 'en' ? 'Loading...' : 'جاري التحميل...'}
                </>
              ) : (
                <>
                  <LogIn size={24} />
                  {language === 'en' ? 'Login' : 'تسجيل الدخول'}
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? 'Full Name' : 'الاسم الكامل'}
              </label>
              <input
                type="text"
                value={registerData.fullName}
                onChange={(e) => setRegisterData({ ...registerData, fullName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
              </label>
              <input
                type="email"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? 'Phone' : 'الهاتف'}
              </label>
              <input
                type="tel"
                value={registerData.phone}
                onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? 'Password' : 'كلمة المرور'}
              </label>
              <input
                type="password"
                value={registerData.password}
                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
                required
                minLength={8}
              />
              <p className="mt-2 text-xs text-gray-600">
                {language === 'en'
                  ? 'Minimum 8 characters with uppercase, lowercase, numbers, and special characters'
                  : 'الحد الأدنى 8 أحرف مع أحرف كبيرة وصغيرة وأرقام ورموز خاصة'}
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1B75BB] text-white px-8 py-4 rounded-xl hover:bg-[#155a94] transition-colors font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={24} />
                  {language === 'en' ? 'Creating Account...' : 'جاري إنشاء الحساب...'}
                </>
              ) : (
                <>
                  <UserPlus size={24} />
                  {language === 'en' ? 'Create Account' : 'إنشاء حساب'}
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
