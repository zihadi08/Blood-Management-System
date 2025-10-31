import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { bloodBankService } from '../services/bloodBankService'
import { ArrowLeft, AlertTriangle } from 'lucide-react'
import Layout from '../components/Layout/Layout'
import toast from 'react-hot-toast'

const RequestBlood = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [bloodInventory, setBloodInventory] = useState([])
  const [formData, setFormData] = useState({
    blood_group: '',
    units_required: 1,
    urgency: 'medium',
    reason: '',
    hospital_name: '',
    needed_by: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchBloodInventory()
  }, [])

  const fetchBloodInventory = async () => {
    try {
      const response = await bloodBankService.getInventory()
      setBloodInventory(response.data.results || response.data)
    } catch (error) {
      console.error('Failed to fetch blood inventory:', error)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await bloodBankService.createBloodRequest(formData)
      toast.success('Blood request submitted successfully!')
      navigate(user?.user_type === 'admin' ? '/admin' : '/donor')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit blood request')
    } finally {
      setLoading(false)
    }
  }

  const getAvailableUnits = (bloodGroup) => {
    const inventory = bloodInventory.find(item => item.blood_group === bloodGroup)
    return inventory ? inventory.units_available : 0
  }

  const isBloodGroupAvailable = (bloodGroup) => {
    return getAvailableUnits(bloodGroup) > 0
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Request Blood</h1>
            <p className="text-gray-600">Submit a request for blood transfusion</p>
          </div>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Blood Group Selection */}
            <div>
              <label htmlFor="blood_group" className="label">
                Blood Group Required *
              </label>
              <select
                id="blood_group"
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="">Select Blood Group</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                  <option key={group} value={group}>
                    {group} {isBloodGroupAvailable(group) ? 
                      `(${getAvailableUnits(group)} units available)` : 
                      '(Out of stock)'}
                  </option>
                ))}
              </select>
              {formData.blood_group && !isBloodGroupAvailable(formData.blood_group) && (
                <div className="mt-2 flex items-center space-x-2 text-amber-600 text-sm">
                  <AlertTriangle className="h-4 w-4" />
                  <span>This blood group is currently out of stock. Your request will be put on waiting list.</span>
                </div>
              )}
            </div>

            {/* Units Required */}
            <div>
              <label htmlFor="units_required" className="label">
                Units Required *
              </label>
              <input
                type="number"
                id="units_required"
                name="units_required"
                value={formData.units_required}
                onChange={handleChange}
                min="1"
                max="10"
                required
                className="input-field"
              />
              <p className="mt-1 text-sm text-gray-500">Typically 1 unit = 450ml of blood</p>
            </div>

            {/* Urgency Level */}
            <div>
              <label htmlFor="urgency" className="label">
                Urgency Level *
              </label>
              <select
                id="urgency"
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="low">Low - Routine requirement</option>
                <option value="medium">Medium - Scheduled surgery</option>
                <option value="high">High - Emergency situation</option>
                <option value="critical">Critical - Life-threatening</option>
              </select>
            </div>

            {/* Hospital Name */}
            <div>
              <label htmlFor="hospital_name" className="label">
                Hospital Name
              </label>
              <input
                type="text"
                id="hospital_name"
                name="hospital_name"
                value={formData.hospital_name}
                onChange={handleChange}
                placeholder="Enter hospital name (optional)"
                className="input-field"
              />
            </div>

            {/* Needed By Date */}
            <div>
              <label htmlFor="needed_by" className="label">
                Needed By Date *
              </label>
              <input
                type="date"
                id="needed_by"
                name="needed_by"
                value={formData.needed_by}
                onChange={handleChange}
                required
                min={new Date().toISOString().split('T')[0]}
                className="input-field"
              />
            </div>

            {/* Reason */}
            <div>
              <label htmlFor="reason" className="label">
                Reason for Request *
              </label>
              <textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows="4"
                placeholder="Please provide details about why you need blood (e.g., surgery, accident, medical condition)..."
                required
                className="input-field resize-vertical"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>

        {/* Blood Availability Info */}
        <div className="card mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Current Blood Availability</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => {
              const available = isBloodGroupAvailable(group)
              const units = getAvailableUnits(group)
              return (
                <div
                  key={group}
                  className={`text-center p-3 rounded-lg border ${
                    available
                      ? units > 5
                        ? 'bg-green-50 border-green-200'
                        : 'bg-yellow-50 border-yellow-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="text-lg font-bold text-gray-900">{group}</div>
                  <div className={`text-sm ${
                    available
                      ? units > 5 ? 'text-green-600' : 'text-yellow-600'
                      : 'text-red-600'
                  }`}>
                    {available ? `${units} units` : 'Out of stock'}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default RequestBlood