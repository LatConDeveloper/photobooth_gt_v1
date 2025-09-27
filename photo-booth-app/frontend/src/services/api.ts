import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000' // Adjust the base URL as needed

export const api = axios.create({ 
  baseURL: API_BASE_URL,
  timeout: 15000, // Increased timeout
  headers: {
    'Content-Type': 'application/json'
  }
})

// Response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log('API Error:', error.code, error.message)
    
    if (error.response?.status === 500) {
      console.error('Server error:', error.response.data)
    } else if (error.code === 'ECONNREFUSED' || error.code === 'NETWORK_ERROR') {
      console.error('Connection refused - Backend server is not running on localhost:3000')
      console.error('Please start the backend server with: npm run dev')
    } else if (error.code === 'TIMEOUT') {
      console.error('Request timeout - server is taking too long to respond')
    } else if (!error.response) {
      console.error('Network error - cannot reach the server')
    }
    return Promise.reject(error)
  }
)

export const fetchPhotos = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/photos`);
        return response.data;
    } catch (error) {
        console.error('Error fetching photos:', error);
        throw error;
    }
};

export const uploadPhoto = async (formData: FormData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/photos`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error uploading photo:', error);
        throw error;
    }
};