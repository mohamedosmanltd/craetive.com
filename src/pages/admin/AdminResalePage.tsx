import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase, ResaleListing } from '../../lib/supabase';
import { useAdmin } from '../../contexts/AdminContext';
import {
  Key,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  DollarSign,
  Eye,
  Plus,
  Star,
} from 'lucide-react';

export const AdminResalePage = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState<ResaleListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [uploaderFilter, setUploaderFilter] = useState<string>('all');
  const [allAdmins, setAllAdmins] = useState<any[]>([]);
  const { admin } = useAdmin();

  useEffect(() => {
    loadListings();
  }, []);

  const loadListings = async () => {
    try {
      const { data: listingsData, error: listingsError } = await supabase
        .from('resale_listings')
        .select('*')
        .order('created_at', { ascending: false });

      if (listingsError) throw listingsError;

      if (listingsData) {
        const userIds = [...new Set(listingsData.map(l => l.user_id).filter(Boolean))];

        const { data: adminUsers } = await supabase
          .from('admin_users')
          .select('id, full_name, email')
          .in('id', userIds);

        const usersMap = new Map(adminUsers?.map(u => [u.id, u]) || []);

        const enrichedListings = listingsData.map(listing => ({
          ...listing,
          uploadedBy: listing.user_id ? usersMap.get(listing.user_id) : null
        }));

        setListings(enrichedListings as any);
        setAllAdmins(adminUsers || []);
      }
    } catch (error) {
      console.error('Error loading listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      const { error } = await supabase
        .from('resale_listings')
        .update({
          status: 'approved',
          approved_by_admin: admin?.id,
          rejected_reason: null,
        })
        .eq('id', id);

      if (error) throw error;
      loadListings();
    } catch (error) {
      console.error('Error approving listing:', error);
      alert('Failed to approve listing');
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;

    try {
      const { error } = await supabase
        .from('resale_listings')
        .update({
          status: 'rejected',
          rejected_reason: reason,
        })
        .eq('id', id);

      if (error) throw error;
      loadListings();
    } catch (error) {
      console.error('Error rejecting listing:', error);
      alert('Failed to reject listing');
    }
  };

  const toggleFeatured = async (id: string, currentValue: boolean) => {
    try {
      const { error } = await supabase
        .from('resale_listings')
        .update({ is_featured: !currentValue })
        .eq('id', id);

      if (error) throw error;
      loadListings();
    } catch (error) {
      console.error('Error toggling featured:', error);
      alert('Failed to update featured status');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const filteredListings = listings.filter((listing) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      listing.title_en.toLowerCase().includes(query) ||
      listing.title_ar.toLowerCase().includes(query) ||
      listing.city.toLowerCase().includes(query);

    const matchesStatus = statusFilter === 'all' || listing.status === statusFilter;

    const matchesUploader = uploaderFilter === 'all' || listing.user_id === uploaderFilter;

    return matchesSearch && matchesStatus && matchesUploader;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold">
            <Clock size={14} />
            Pending
          </span>
        );
      case 'approved':
        return (
          <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
            <CheckCircle size={14} />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-semibold">
            <XCircle size={14} />
            Rejected
          </span>
        );
      default:
        return null;
    }
  };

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
              <Key className="text-[#1B75BB]" size={36} />
              Resale Listings Management
            </h1>
            <p className="text-gray-600 mt-2">Review and manage resale listings</p>
          </div>
          <button
            onClick={() => navigate('/add-listing')}
            className="bg-gradient-to-r from-[#1B75BB] to-[#155a94] text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:shadow-lg transition-all"
          >
            <Plus size={20} />
            Add Listing
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search listings..."
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={uploaderFilter}
              onChange={(e) => setUploaderFilter(e.target.value)}
              className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B75BB] focus:border-transparent"
            >
              <option value="all">All Uploaders</option>
              {allAdmins.map((admin) => (
                <option key={admin.id} value={admin.id}>
                  {admin.full_name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {filteredListings.map((listing) => (
              <div
                key={listing.id}
                className="border-2 border-gray-200 rounded-xl p-4 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col md:flex-row gap-4">
                  <img
                    src={listing.main_image}
                    alt={listing.title_en}
                    className="w-full md:w-48 h-32 object-cover rounded-lg"
                  />

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-bold text-gray-900">{listing.title_en}</h3>
                          {listing.featured && (
                            <Star size={20} className="text-yellow-500 fill-yellow-500" />
                          )}
                        </div>
                        <p className="text-gray-600">{listing.title_ar}</p>
                      </div>
                      {getStatusBadge(listing.status)}
                    </div>

                    <div className="flex flex-wrap gap-4 mb-3">
                      <div className="flex items-center gap-2 text-gray-700">
                        <MapPin size={16} />
                        <span>{listing.city}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#1B75BB] font-bold">
                        <DollarSign size={16} />
                        {formatPrice(listing.price)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                      <span className="px-2 py-1 bg-gray-100 rounded">{listing.property_type}</span>
                      <span className="px-2 py-1 bg-gray-100 rounded">{listing.listing_type}</span>
                      <span className="px-2 py-1 bg-gray-100 rounded">{listing.area_sqm} m²</span>
                      {listing.bedrooms && (
                        <span className="px-2 py-1 bg-gray-100 rounded">{listing.bedrooms} beds</span>
                      )}
                      {(listing as any).uploadedBy && (
                        <span className="px-2 py-1 bg-[#1B75BB] text-white rounded font-semibold">
                          By: {(listing as any).uploadedBy.full_name}
                        </span>
                      )}
                    </div>

                    {listing.status === 'rejected' && listing.rejected_reason && (
                      <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-800">
                          <strong>Rejection Reason:</strong> {listing.rejected_reason}
                        </p>
                      </div>
                    )}

                    <div className="flex gap-2 flex-wrap">
                      {listing.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(listing.id)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-green-700 transition-colors"
                          >
                            <CheckCircle size={16} />
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(listing.id)}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-red-700 transition-colors"
                          >
                            <XCircle size={16} />
                            Reject
                          </button>
                        </>
                      )}
                      {listing.status === 'approved' && (
                        <button
                          onClick={() => toggleFeatured(listing.id, listing.featured || false)}
                          className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-colors ${
                            listing.featured
                              ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          <Star size={16} className={listing.featured ? 'fill-white' : ''} />
                          {listing.featured ? 'Featured' : 'Set Featured'}
                        </button>
                      )}
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-blue-700 transition-colors">
                        <Eye size={16} />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredListings.length === 0 && (
            <div className="text-center py-12">
              <Key size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">No listings found</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
