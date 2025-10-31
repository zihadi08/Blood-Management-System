import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { bloodBankService } from '../services/bloodBankService'
import { ArrowLeft, Droplets, Calendar } from 'lucide-react'
import Layout from '../components/Layout/Layout'
import toast from 'react-hot-toast'

const CreateDonation = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [bloodBanks, setBloodBanks] = useState([])
  const [formData, setFormData] = useState({
    blood_bank: '',
    units_donated: 1,
    donation_date: new Date().toISOString().split('T')[0],
    notes: ''
  })
  const [loading, setLoading] = useState(false)


  const fetchDashboardData = async () => {
      try {
        const [statsResponse] = await Promise.all([
          bloodBankService.getDashboardStats(),
        ])
        setStats(statsResponse.data)
      } catch (error) {
        toast.error('Failed to fetch dashboard data')
        console.error(error)
      }
  }


  useEffect(() => {
    fetchBloodBanks()
    fetchDashboardData()
  }, [])

  const fetchBloodBanks = async () => {
    try {
      const response = await bloodBankService.getBloodBanks()
      setBloodBanks(response.data.results || response.data)
    } catch (error) {
      console.error('Failed to fetch blood banks:', error)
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
      await bloodBankService.createDonation(formData)
      toast.success('Donation request submitted successfully! It will be reviewed by an admin.')
      navigate('/donor')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit donation request')
    } finally {
      setLoading(false)
    }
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
            <h1 className="text-3xl font-bold text-gray-900">Register Blood Donation</h1>
            <p className="text-gray-600">Submit your blood donation details</p>
          </div>
        </div>

        <div className="card">
          {/* Donor Information */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-medium text-blue-900 mb-2">Donor Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-blue-700">Name:</span>
                <p className="text-blue-900">{user?.first_name} {user?.last_name}</p>
              </div>
              <div>
                <span className="font-medium text-blue-700">Blood Group:</span>
                <p className="text-blue-900">{stats?.donor_info?.blood_group}</p>
              </div>
              <div>
                <span className="font-medium text-blue-700">Phone:</span>
                <p className="text-blue-900">{user?.phone || 'Not provided'}</p>
              </div>
              <div>
                <span className="font-medium text-blue-700">Email:</span>
                <p className="text-blue-900">{user?.email}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Blood Bank Selection */}
            <div>
              <label htmlFor="blood_bank" className="label">
                Blood Bank *
              </label>
              <select
                id="blood_bank"
                name="blood_bank"
                value={formData.blood_bank}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="">Select Blood Bank</option>
                {bloodBanks.map((bank) => (
                  <option key={bank.id} value={bank.id}>
                    {bank.name} - {bank.city} {bank.phone && `(${bank.phone})`}
                  </option>
                ))}
              </select>
            </div>

            {/* Units Donated */}
            <div>
              <label htmlFor="units_donated" className="label">
                Units Donated *
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  id="units_donated"
                  name="units_donated"
                  value={formData.units_donated}
                  onChange={handleChange}
                  min="1"
                  max="2"
                  required
                  className="input-field w-24"
                />
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Droplets className="h-4 w-4" />
                  <span>1 unit = 450ml of blood</span>
                </div>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Maximum 2 units allowed per donation session. Please consult with medical staff.
              </p>
            </div>

            {/* Donation Date */}
            <div>
              <label htmlFor="donation_date" className="label">
                Donation Date *
              </label>
              <div className="relative">
                <input
                  type="date"
                  id="donation_date"
                  name="donation_date"
                  value={formData.donation_date}
                  onChange={handleChange}
                  required
                  max={new Date().toISOString().split('T')[0]}
                  className="input-field pl-10"
                />
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Select the date when you donated blood
              </p>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="label">
                Additional Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
                placeholder="Any additional information about your donation (e.g., health condition, medications, special circumstances)..."
                className="input-field resize-vertical"
              />
            </div>

            {/* Important Notice */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-amber-800 mb-2">Important Notice</h4>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• Your donation will be reviewed and approved by an administrator</li>
                <li>• Make sure all information provided is accurate</li>
                <li>• You will be notified once your donation is approved</li>
                <li>• Contact the blood bank if you have any questions</li>
              </ul>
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
                className="btn-success flex items-center space-x-2"
              >
                <Droplets className="h-4 w-4" />
                <span>{loading ? 'Submitting...' : 'Submit Donation'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Donation Guidelines */}
        <div className="card mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Blood Donation Guidelines</h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Before Donation</h4>
              <ul className="space-y-1">
                <li>• Get adequate sleep the night before</li>
                <li>• Eat a healthy meal before donating</li>
                <li>• Drink plenty of fluids</li>
                <li>• Avoid fatty foods</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">After Donation</h4>
              <ul className="space-y-1">
                <li>• Rest for 10-15 minutes</li>
                <li>• Drink extra fluids for 48 hours</li>
                <li>• Avoid strenuous exercise for 24 hours</li>
                <li>• Keep the bandage on for 4-6 hours</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default CreateDonation