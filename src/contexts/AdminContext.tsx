import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: 'super_admin' | 'admin' | 'content_manager' | 'listings_manager' | 'viewer';
  is_active: boolean;
}

interface AdminSession {
  token: string;
  expires_at: string;
}

interface AdminContextType {
  admin: AdminUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => void;
  isAuthenticated: boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = () => {
      const storedUser = localStorage.getItem('admin_user');
      const storedSession = localStorage.getItem('admin_session');

      if (storedUser && storedSession) {
        try {
          const user: AdminUser = JSON.parse(storedUser);
          const session: AdminSession = JSON.parse(storedSession);

          if (new Date(session.expires_at) > new Date()) {
            setAdmin(user);
          } else {
            localStorage.removeItem('admin_user');
            localStorage.removeItem('admin_session');
          }
        } catch (error) {
          console.error('Session parse error:', error);
          localStorage.removeItem('admin_user');
          localStorage.removeItem('admin_session');
        }
      }

      setLoading(false);
    };

    checkSession();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/functions/v1/admin-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseAnonKey}`,
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        return { success: false, error: data.error || 'Login failed' };
      }

      const adminUser: AdminUser = data.user;
      const session: AdminSession = data.session;

      setAdmin(adminUser);
      localStorage.setItem('admin_user', JSON.stringify(adminUser));
      localStorage.setItem('admin_session', JSON.stringify(session));

      return { success: true };
    } catch (error) {
      console.error('Sign in error:', error);
      return { success: false, error: 'An error occurred' };
    }
  };

  const signOut = () => {
    setAdmin(null);
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_session');
  };

  return (
    <AdminContext.Provider
      value={{
        admin,
        loading,
        signIn,
        signOut,
        isAuthenticated: !!admin,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
