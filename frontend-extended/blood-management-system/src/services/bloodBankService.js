import axiosInstance from '../utils/axiosInstances';

export const bloodBankService = {
  // Blood Banks
  getBloodBanks: () => axiosInstance.get('blood/blood-banks/'),
  createBloodBank: (data) => axiosInstance.post('blood/blood-banks/', data),
  
  // Blood Inventory
  getInventory: (bloodBankId = null) => {
    const params = bloodBankId ? { blood_bank_id: bloodBankId } : {};
    return axiosInstance.get('blood/inventory/', { params });
  },

  // Blood Requests
  getBloodRequests: () => axiosInstance.get('blood/blood-requests/'),
  createBloodRequest: (data) => axiosInstance.post('blood/blood-requests/', data),
  updateBloodRequest: (id, data) => axiosInstance.put(`blood/blood-requests/${id}/`, data),
  approveRejectRequest: (requestId, action) => 
    axiosInstance.post(`blood/blood-requests/${requestId}/approve-reject/`, { action }),

  // Donations
  getDonations: () => axiosInstance.get('blood/donations/'),
  createDonation: (data) => axiosInstance.post('blood/donations/', data),
  approveRejectDonation: (donationId, action) => 
    axiosInstance.post(`blood/donations/${donationId}/approve-reject/`, { action }),

  // Dashboard
  getDashboardStats: () => axiosInstance.get('blood/dashboard/stats/'),
};