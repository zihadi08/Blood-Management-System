import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { bloodBankService } from '../services/bloodBankService'
import { Users, Droplets, Activity, Clock, CheckCircle, XCircle } from 'lucide-react'
import Layout from '../components/Layout/Layout'
import toast from 'react-hot-toast'

const AdminDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [bloodRequests, setBloodRequests] = useState([])
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [statsResponse, requestsResponse, donationsResponse] = await Promise.all([
        bloodBankService.getDashboardStats(),
        bloodBankService.getBloodRequests(),
        bloodBankService.getDonations()
      ])
      
      setStats(statsResponse.data)
      setBloodRequests(requestsResponse.data.results || requestsResponse.data)
      setDonations(donationsResponse.data.results || donationsResponse.data)
    } catch (error) {
      toast.error('Failed to fetch admin data')
      console.error('Admin dashboard error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApproveRejectRequest = async (requestId, action) => {
    try {
      await bloodBankService.approveRejectRequest(requestId, action)
      toast.success(`Request ${action}ed successfully`)
      fetchDashboardData()
    } catch (error) {
      toast.error(`Failed to ${action} request`)
    }
  }

  const handleApproveRejectDonation = async (donationId, action) => {
    try {
      await bloodBankService.approveRejectDonation(donationId, action)
      toast.success(`Donation ${action}ed successfully`)
      fetchDashboardData()
    } catch (error) {
      toast.error(`Failed to ${action} donation`)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      default: return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-green-100 text-green-800'
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">System overview and management</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', name: 'Overview', icon: Activity },
              { id: 'requests', name: 'Blood Requests', icon: Droplets },
              { id: 'donations', name: 'Donations', icon: Users },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${
                  activeTab === tab.id
                    ? 'border-red-500 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Donors</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total_donors}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Droplets className="h-8 w-8 text-red-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Blood Requests</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total_blood_requests}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Clock className="h-8 w-8 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.pending_requests}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Activity className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Donations</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total_donations}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Blood Inventory */}
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Blood Inventory</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                {Object.entries(stats.blood_group_stats).map(([group, units]) => (
                  <div
                    key={group}
                    className={`text-center p-4 rounded-lg ${
                      units === 0
                        ? 'bg-red-100 border border-red-200'
                        : units < 5
                        ? 'bg-yellow-100 border border-yellow-200'
                        : 'bg-green-100 border border-green-200'
                    }`}
                  >
                    <div className="text-xl font-bold text-gray-900">{group}</div>
                    <div className="text-sm text-gray-600">{units} units</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Blood Requests Tab */}
        {activeTab === 'requests' && (
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Blood Requests Management</h3>
            {bloodRequests.length === 0 ? (
              <div className="text-center py-8">
                <Droplets className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-gray-500">No blood requests found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bloodRequests.map((request) => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="text-lg font-medium text-gray-900">
                            {request.requester_name} - {request.blood_group}
                          </h4>
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getUrgencyColor(
                              request.urgency
                            )}`}
                          >
                            {request.urgency}
                          </span>
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                              request.status
                            )}`}
                          >
                            {request.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div>
                            <strong>Units Required:</strong> {request.units_required}
                          </div>
                          <div>
                            <strong>Hospital:</strong> {request.hospital_name || 'N/A'}
                          </div>
                          <div>
                            <strong>Requested:</strong> {new Date(request.request_date).toLocaleDateString()}
                          </div>
                          <div>
                            <strong>Needed By:</strong> {new Date(request.needed_by).toLocaleDateString()}
                          </div>
                        </div>
                        <p className="mt-2 text-sm text-gray-600">
                          <strong>Reason:</strong> {request.reason}
                        </p>
                      </div>
                      
                      {request.status === 'pending' && (
                        <div className="flex space-x-2 ml-4">
                          <button
                            onClick={() => handleApproveRejectRequest(request.id, 'approve')}
                            className="btn-success flex items-center space-x-1"
                          >
                            <CheckCircle className="h-4 w-4" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleApproveRejectRequest(request.id, 'reject')}
                            className="btn-danger flex items-center space-x-1"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Donations Tab */}
        {activeTab === 'donations' && (
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Donations Management</h3>
            {donations.length === 0 ? (
              <div className="text-center py-8">
                <Users className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-gray-500">No donations found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {donations.map((donation) => (
                  <div key={donation.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="text-lg font-medium text-gray-900">
                            {donation.donor_name} - {donation.blood_group}
                          </h4>
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                              donation.status
                            )}`}
                          >
                            {donation.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div>
                            <strong>Blood Bank:</strong> {donation.blood_bank_name}
                          </div>
                          <div>
                            <strong>Units Donated:</strong> {donation.units_donated}
                          </div>
                          <div>
                            <strong>Donation Date:</strong> {new Date(donation.donation_date).toLocaleDateString()}
                          </div>
                          <div>
                            <strong>Submitted:</strong> {new Date(donation.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      
                      {donation.status === 'pending' && (
                        <div className="flex space-x-2 ml-4">
                          <button
                            onClick={() => handleApproveRejectDonation(donation.id, 'approve')}
                            className="btn-success flex items-center space-x-1"
                          >
                            <CheckCircle className="h-4 w-4" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleApproveRejectDonation(donation.id, 'reject')}
                            className="btn-danger flex items-center space-x-1"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default AdminDashboard