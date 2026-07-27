import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useAdmin } from '../../contexts/AdminContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Shield, Eye, EyeOff, Copy, Check, Key, AlertCircle } from 'lucide-react';
import { checkPasswordLeaked, validatePasswordStrength } from '../../utils/passwordValidation';

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: 'super_admin' | 'content_manager' | 'listings_manager' | 'viewer';
  is_active: boolean;
  permissions: {
    can_manage_admins: boolean;
    can_edit_settings: boolean;
    can_manage_developers: boolean;
    can_manage_projects: boolean;
    can_manage_listings: boolean;
  };
  created_at: string;
  last_login: string;
}

export const AdminUsersPage = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [showInviteLink, setShowInviteLink] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const { admin } = useAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (admin?.role !== 'super_admin') {
      navigate('/admin/dashboard');
      return;
    }
    loadUsers();
  }, [admin, navigate]);

  const loadUsers = async () => {
    try {
      const session = localStorage.getItem('admin_session');
      if (!session) {
        console.error('No session found');
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-admin-users`,
        {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to load users');
      }

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateInviteLink = () => {
    const link = `${window.location.origin}/admin/login`;
    setInviteLink(link);
    setShowInviteLink(true);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this admin user?')) return;

    try {
      const { error } = await supabase
        .from('admin_users')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadUsers();
      alert('User deleted successfully');
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Error deleting user');
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('admin_users')
        .update({ is_active: !currentStatus })
        .eq('id', userId);

      if (error) throw error;
      loadUsers();
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  const resetPassword = async (userId: string, email: string) => {
    const newPassword = prompt(`Enter new password for ${email}:`);
    if (!newPassword || newPassword.length < 8) {
      alert('Password must be at least 8 characters');
      return;
    }

    const strengthCheck = validatePasswordStrength(newPassword);
    if (!strengthCheck.isValid) {
      alert(strengthCheck.message || 'Password is too weak');
      return;
    }

    const leakCheck = await checkPasswordLeaked(newPassword);
    if (leakCheck.isLeaked) {
      alert(`This password has been compromised in ${leakCheck.occurrences?.toLocaleString()} data breaches. Please choose a different password.`);
      return;
    }

    const confirmPassword = prompt('Confirm new password:');
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/set-admin-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            email,
            password: newPassword,
            secret: 'creative-real-estate-2025'
          }),
        }
      );

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to update password');
      }

      alert(`Password updated successfully for ${email}`);
    } catch (error: any) {
      console.error('Error updating password:', error);
      alert('Failed to update password: ' + error.message);
    }
  };

  const getRoleBadge = (role: string) => {
    const badges = {
      super_admin: { color: 'bg-red-100 text-red-700 border-red-300', text: 'Super Admin', icon: Shield },
      content_manager: { color: 'bg-blue-100 text-blue-700 border-blue-300', text: 'Content Manager', icon: Edit2 },
      listings_manager: { color: 'bg-green-100 text-green-700 border-green-300', text: 'Listings Manager', icon: Shield },
      viewer: { color: 'bg-gray-100 text-gray-700 border-gray-300', text: 'Viewer', icon: Eye }
    };
    const badge = badges[role as keyof typeof badges] || badges.viewer;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${badge.color}`}>
        <Icon size={14} />
        {badge.text}
      </span>
    );
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Users</h1>
            <p className="text-gray-600 mt-2">Manage admin access and permissions</p>
          </div>
          <button
            onClick={() => {
              setEditingUser(null);
              setShowForm(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
          >
            <Plus size={20} />
            Add Admin User
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
          <h2 className="text-xl font-bold mb-2">🔐 Admin Login Link</h2>
          <p className="text-blue-100 mb-4">Share this link with new admins to access the admin panel</p>
          <div className="flex gap-3">
            <div className="flex-1 bg-white bg-opacity-20 rounded-lg px-4 py-3 font-mono text-sm">
              {window.location.origin}/admin/login
            </div>
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 px-6 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50"
            >
              {copied ? <Check size={20} /> : <Copy size={20} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {users.map((user) => (
          <div key={user.id} className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{user.full_name}</h3>
                  {getRoleBadge(user.role)}
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    user.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-gray-600 mb-4">{user.email}</p>

                <div className="flex flex-wrap gap-2">
                  <h4 className="w-full text-sm font-bold text-gray-700 mb-1">Permissions:</h4>
                  {user.permissions.can_manage_admins && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                      Manage Admins
                    </span>
                  )}
                  {user.permissions.can_edit_settings && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                      Edit Settings
                    </span>
                  )}
                  {user.permissions.can_manage_developers && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                      Manage Developers
                    </span>
                  )}
                  {user.permissions.can_manage_projects && (
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">
                      Manage Projects
                    </span>
                  )}
                  {user.permissions.can_manage_listings && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs font-medium">
                      Manage Listings
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => resetPassword(user.id, user.email)}
                  className="p-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200"
                  title="Reset Password"
                >
                  <Key size={20} />
                </button>
                <button
                  onClick={() => toggleUserStatus(user.id, user.is_active)}
                  className={`p-2 rounded-lg ${
                    user.is_active
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      : 'bg-green-100 text-green-700 hover:bg-green-200'
                  }`}
                  title={user.is_active ? 'Deactivate' : 'Activate'}
                >
                  {user.is_active ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
                <button
                  onClick={() => {
                    setEditingUser(user);
                    setShowForm(true);
                  }}
                  className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                >
                  <Edit2 size={20} />
                </button>
                {user.role !== 'super_admin' && (
                  <button
                    onClick={() => deleteUser(user.id)}
                    className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <UserForm
          user={editingUser}
          onSave={() => {
            loadUsers();
            setShowForm(false);
            setEditingUser(null);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingUser(null);
          }}
        />
      )}
    </AdminLayout>
  );
};

function UserForm({ user, onSave, onCancel }: {
  user: AdminUser | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    email: user?.email || '',
    full_name: user?.full_name || '',
    password: '',
    role: user?.role || 'viewer',
    permissions: user?.permissions || {
      can_manage_admins: false,
      can_edit_settings: false,
      can_manage_developers: false,
      can_manage_projects: false,
      can_manage_listings: false,
    }
  });

  const handleRoleChange = (role: string) => {
    setFormData({ ...formData, role });

    const rolePermissions = {
      super_admin: {
        can_manage_admins: true,
        can_edit_settings: true,
        can_manage_developers: true,
        can_manage_projects: true,
        can_manage_listings: true,
      },
      content_manager: {
        can_manage_admins: false,
        can_edit_settings: true,
        can_manage_developers: true,
        can_manage_projects: true,
        can_manage_listings: false,
      },
      listings_manager: {
        can_manage_admins: false,
        can_edit_settings: false,
        can_manage_developers: false,
        can_manage_projects: false,
        can_manage_listings: true,
      },
      viewer: {
        can_manage_admins: false,
        can_edit_settings: false,
        can_manage_developers: false,
        can_manage_projects: false,
        can_manage_listings: false,
      }
    };

    setFormData({
      ...formData,
      role,
      permissions: rolePermissions[role as keyof typeof rolePermissions]
    });
  };

  const handleSubmit = async () => {
    try {
      if (user) {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/admin_users?id=eq.${user.id}`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
              'Prefer': 'return=minimal'
            },
            body: JSON.stringify({
              full_name: formData.full_name,
              role: formData.role,
              permissions: formData.permissions,
            })
          }
        );

        if (!response.ok) {
          throw new Error('Failed to update user');
        }
      } else {
        if (!formData.email || !formData.password) {
          alert('Email and password are required');
          return;
        }

        if (formData.password.length < 8) {
          alert('Password must be at least 8 characters');
          return;
        }

        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-admin-user`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
              email: formData.email,
              password: formData.password,
              full_name: formData.full_name,
              role: formData.role,
              permissions: formData.permissions,
            }),
          }
        );

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.error || 'Failed to create user');
        }

        console.log('Admin user created successfully');
      }

      alert('User saved successfully!');
      onSave();
    } catch (error: any) {
      console.error('Error saving user:', error);
      alert(error.message || 'Error saving user');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {user ? 'Edit Admin User' : 'Add New Admin User'}
        </h2>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={!!user}
                required
              />
            </div>
          </div>

          {!user && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Role</label>
            <select
              value={formData.role}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="super_admin">Super Admin - Full Control</option>
              <option value="content_manager">Content Manager - Edit Content Only</option>
              <option value="listings_manager">Listings Manager - Approve Listings Only</option>
              <option value="viewer">Viewer - Read Only</option>
            </select>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-sm font-bold text-gray-700 mb-3">Custom Permissions</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.permissions.can_manage_admins}
                  onChange={(e) => setFormData({
                    ...formData,
                    permissions: {...formData.permissions, can_manage_admins: e.target.checked}
                  })}
                  className="w-5 h-5"
                />
                <span className="text-sm text-gray-700">Can manage admin users</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.permissions.can_edit_settings}
                  onChange={(e) => setFormData({
                    ...formData,
                    permissions: {...formData.permissions, can_edit_settings: e.target.checked}
                  })}
                  className="w-5 h-5"
                />
                <span className="text-sm text-gray-700">Can edit site settings</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.permissions.can_manage_developers}
                  onChange={(e) => setFormData({
                    ...formData,
                    permissions: {...formData.permissions, can_manage_developers: e.target.checked}
                  })}
                  className="w-5 h-5"
                />
                <span className="text-sm text-gray-700">Can manage developers</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.permissions.can_manage_projects}
                  onChange={(e) => setFormData({
                    ...formData,
                    permissions: {...formData.permissions, can_manage_projects: e.target.checked}
                  })}
                  className="w-5 h-5"
                />
                <span className="text-sm text-gray-700">Can manage projects</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.permissions.can_manage_listings}
                  onChange={(e) => setFormData({
                    ...formData,
                    permissions: {...formData.permissions, can_manage_listings: e.target.checked}
                  })}
                  className="w-5 h-5"
                />
                <span className="text-sm text-gray-700">Can manage resale listings</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSubmit}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
          >
            {user ? 'Update User' : 'Create User'}
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
