import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { bloodBankService } from '../services/bloodBankService'
import { Building, Package, Clock, CheckCircle } from 'lucide-react'
import Layout from '../components/Layout/Layout'

const HospitalDashboard = () => {
  const { user } = useAuth()
  const [bloodInventory, setBloodInventory] = useState([])
  const [myRequests, setMyRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHospitalData()
  }, [])

  const fetchHospitalData = async () => {
    try {
      setLoading(true)
      const [inventoryResponse, requestsResponse] = await Promise.all([
        bloodBankService.getInventory(),
        bloodBankService.getBloodRequests()
      ])
      
      setBloodInventory(inventoryResponse.data.results || inventoryResponse.data)
      setMyRequests(requestsResponse.data.results || requestsResponse.data)
    } catch (error) {
      console.error('Failed to fetch hospital data:', error)
    } finally {
      setLoading(false)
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
        <div className="flex items-center space-x-4">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
            <Building className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Hospital Dashboard</h1>
            <p className="text-gray-600">
              Welcome, {user?.hospital_name || user?.first_name || user?.username}
            </p>
          </div>
        </div>

        {/* Blood Inventory */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Available Blood Inventory</h2>
            <Package className="h-5 w-5 text-gray-400" />
          </div>
          
          {bloodInventory.length === 0 ? (
            <div className="text-center py-8">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-gray-500">No blood inventory available.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {bloodInventory.map((item) => (
                <div
                  key={item.id}
                  className={`text-center p-4 rounded-lg border ${
                    item.units_available === 0
                      ? 'bg-red-50 border-red-200'
                      : item.units_available < 5
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-green-50 border-green-200'
                  }`}
                >
                  <div className="text-lg font-bold text-gray-900">{item.blood_group}</div>
                  <div className="text-sm text-gray-600">{item.units_available} units</div>
                  <div className="text-xs text-gray-500 mt-1">{item.blood_bank_name}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Blood Requests */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">My Blood Requests</h2>
            <Clock className="h-5 w-5 text-gray-400" />
          </div>
          
          {myRequests.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-gray-500">No blood requests submitted yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myRequests.map((request) => (
                <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg font-semibold text-gray-900">
                        {request.blood_group}
                      </span>
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(request.request_date).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                    <div>
                      <strong>Units Required:</strong> {request.units_required}
                    </div>
                    <div>
                      <strong>Urgency:</strong> 
                      <span className="ml-1 capitalize">{request.urgency}</span>
                    </div>
                    <div>
                      <strong>Needed By:</strong> {new Date(request.needed_by).toLocaleDateString()}
                    </div>
                  </div>
                  
                  {request.reason && (
                    <div className="mt-2 text-sm text-gray-600">
                      <strong>Reason:</strong> {request.reason}
                    </div>
                  )}
                  
                  {request.status === 'approved' && (
                    <div className="mt-3 flex items-center space-x-2 text-sm text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Your request has been approved and will be processed soon.</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-600 mb-2">
              {bloodInventory.reduce((sum, item) => sum + item.units_available, 0)}
            </div>
            <div className="text-sm text-gray-600">Total Units Available</div>
          </div>
          
          <div className="card text-center">
            <div className="text-2xl font-bold text-green-600 mb-2">
              {myRequests.filter(req => req.status === 'approved').length}
            </div>
            <div className="text-sm text-gray-600">Approved Requests</div>
          </div>
          
          <div className="card text-center">
            <div className="text-2xl font-bold text-yellow-600 mb-2">
              {myRequests.filter(req => req.status === 'pending').length}
            </div>
            <div className="text-sm text-gray-600">Pending Requests</div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default HospitalDashboard