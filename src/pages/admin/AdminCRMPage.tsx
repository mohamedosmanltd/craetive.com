import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { formatEgyptDate, formatEgyptTime } from '../../utils/dateUtils';
import {
  Search,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Calendar,
  Eye,
  Filter,
  TrendingUp,
  Users,
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-react';

interface CRMLead {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  interested_in: string;
  property_type: string;
  budget_min: number;
  budget_max: number;
  preferred_location: string;
  bedrooms: number;
  message: string;
  source: string;
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  notes: string;
  follow_up_date: string;
  created_at: string;
}

export const AdminCRMPage = () => {
  const [leads, setLeads] = useState<CRMLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<CRMLead | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    try {
      const { data, error } = await supabase
        .from('crm_leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setLeads(data);
    } catch (error) {
      console.error('Error loading leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateLeadStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('crm_leads')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      loadLeads();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const updateLeadPriority = async (id: string, priority: string) => {
    try {
      const { error } = await supabase
        .from('crm_leads')
        .update({ priority, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      loadLeads();
    } catch (error) {
      console.error('Error updating priority:', error);
    }
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch =
      lead.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone.includes(searchQuery) ||
      lead.email?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || lead.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const stats = {
    total: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    contacted: leads.filter(l => l.status === 'contacted').length,
    qualified: leads.filter(l => l.status === 'qualified').length,
    converted: leads.filter(l => l.status === 'converted').length,
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-700';
      case 'contacted': return 'bg-yellow-100 text-yellow-700';
      case 'qualified': return 'bg-purple-100 text-purple-700';
      case 'converted': return 'bg-green-100 text-green-700';
      case 'lost': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-gray-500 text-white';
      default: return 'bg-gray-400 text-white';
    }
  };

  if (loading) {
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
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">CRM - Customer Leads</h1>
        <p className="text-gray-600 mt-2">Manage and track customer inquiries</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Leads</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
            </div>
            <Users className="text-[#1B75BB]" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">New</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.new}</p>
            </div>
            <Clock className="text-blue-600" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Contacted</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.contacted}</p>
            </div>
            <Phone className="text-yellow-600" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Qualified</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{stats.qualified}</p>
            </div>
            <TrendingUp className="text-purple-600" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Converted</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.converted}</p>
            </div>
            <CheckCircle className="text-green-600" size={32} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by name, phone, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="converted">Converted</option>
            <option value="lost">Lost</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">Customer</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">Contact</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">Interested In</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">Budget</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">Priority</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-900">{lead.full_name}</div>
                    <div className="text-sm text-gray-500">{lead.preferred_location || '—'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Phone size={14} className="text-gray-400" />
                      {lead.phone}
                    </div>
                    {lead.email && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                        <Mail size={14} className="text-gray-400" />
                        {lead.email}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{lead.interested_in}</div>
                    {lead.property_type && (
                      <div className="text-xs text-gray-500 mt-1">{lead.property_type}</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {lead.budget_min && lead.budget_max ? (
                      <div className="text-sm text-gray-900">
                        {lead.budget_min.toLocaleString()} - {lead.budget_max.toLocaleString()} EGP
                      </div>
                    ) : '—'}
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={lead.priority}
                      onChange={(e) => updateLeadPriority(lead.id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-bold ${getPriorityColor(lead.priority)}`}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={lead.status}
                      onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(lead.status)}`}
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="qualified">Qualified</option>
                      <option value="converted">Converted</option>
                      <option value="lost">Lost</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatEgyptDate(lead.created_at)}
                    <div className="text-xs text-gray-400">
                      {formatEgyptTime(lead.created_at)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        setSelectedLead(lead);
                        setShowDetails(true);
                      }}
                      className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLeads.length === 0 && (
          <div className="text-center py-12">
            <Users className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500 font-medium">No leads found</p>
          </div>
        )}
      </div>

      {showDetails && selectedLead && (
        <LeadDetailsModal
          lead={selectedLead}
          onClose={() => {
            setShowDetails(false);
            setSelectedLead(null);
          }}
          onUpdate={loadLeads}
        />
      )}
    </AdminLayout>
  );
};

function LeadDetailsModal({ lead, onClose, onUpdate }: {
  lead: CRMLead;
  onClose: () => void;
  onUpdate: () => void;
}) {
  const [notes, setNotes] = useState(lead.notes || '');
  const [followUpDate, setFollowUpDate] = useState(lead.follow_up_date || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('crm_leads')
        .update({
          notes,
          follow_up_date: followUpDate || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', lead.id);

      if (error) throw error;
      alert('Lead updated successfully!');
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating lead:', error);
      alert('Error updating lead');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">{lead.full_name}</h2>
            <p className="text-gray-500 mt-1">Lead Details</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XCircle size={28} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-2">Contact Information</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Phone size={16} className="text-gray-400" />
                <span className="text-gray-900">{lead.phone}</span>
              </div>
              {lead.email && (
                <div className="flex items-center gap-2">
                  <Mail size={16} className="text-gray-400" />
                  <span className="text-gray-900">{lead.email}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-2">Property Preferences</h3>
            <div className="space-y-2">
              <div><span className="font-semibold">Interested In:</span> {lead.interested_in}</div>
              {lead.property_type && <div><span className="font-semibold">Type:</span> {lead.property_type}</div>}
              {lead.bedrooms && <div><span className="font-semibold">Bedrooms:</span> {lead.bedrooms}</div>}
              {lead.preferred_location && <div><span className="font-semibold">Location:</span> {lead.preferred_location}</div>}
            </div>
          </div>
        </div>

        {lead.budget_min && lead.budget_max && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-2">Budget Range</h3>
            <div className="flex items-center gap-2">
              <DollarSign size={16} className="text-gray-400" />
              <span className="text-lg font-bold text-gray-900">
                {lead.budget_min.toLocaleString()} - {lead.budget_max.toLocaleString()} EGP
              </span>
            </div>
          </div>
        )}

        {lead.message && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-2">Message</h3>
            <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{lead.message}</p>
          </div>
        )}

        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Internal Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
            placeholder="Add notes about this lead..."
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Follow-up Date</label>
          <input
            type="datetime-local"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB]"
          />
        </div>

        <div className="flex gap-3 pt-6 border-t">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 px-6 py-3 bg-[#1B75BB] text-white rounded-xl font-semibold hover:bg-[#155a94] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
