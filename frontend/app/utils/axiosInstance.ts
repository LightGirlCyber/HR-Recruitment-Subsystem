import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:4000',
  withCredentials: true,
});

// Temporary hardcoded token for testing
const TEMP_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyaWQiOiI2OTNkZDZkYTY0MzJkMmM3YThmMjAyZjUiLCJyb2xlcyI6WyJkZXBhcnRtZW50IGVtcGxveWVlIl0sImVtcGxveWVlTnVtYmVyIjoiRU1QLTE4OTMiLCJlbWFpbCI6IkVNUDE4OTNAZ21haWwuY29tIiwic3RhdHVzIjoiQUNUSVZFIiwiaWF0IjoxNzY1OTE5MzkzLCJleHAiOjE3NjYwMDU3OTN9.RyPRfqxEeHFv1h-0ajLd9l2aetTKhjsoZhgqJawJ0TA';

axiosInstance.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${TEMP_TOKEN}`;
  return config;
});

export default axiosInstance;