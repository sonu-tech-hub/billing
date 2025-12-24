

// Backend API Configuration
export const API_BASE_URL = 'https://localhost:44371/api';

export const API_URLS = {
  // Authentication
  LOGIN: `${API_BASE_URL}/addUser`,
  
  // Orders
  ADD_ORDER: `${API_BASE_URL}/addOrder`,
  
  // Bills - Get bill details for printing
  GET_BILL: (orderId: string) => `${API_BASE_URL}/bills/${orderId}`
};