import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:4000',
  withCredentials: true,
});

// Temporary hardcoded token for testing
const TEMP_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyaWQiOiI2OTJkYjU1YmJmYzcwMmQwNjg0M2ZiOTAiLCJyb2xlcyI6WyJIUiBNYW5hZ2VyIl0sImVtcGxveWVlTnVtYmVyIjoiSFIwMDciLCJlbWFpbCI6ImhybWFuYWdlcjdAY29tcGFueS5jb20iLCJzdGF0dXMiOiJBQ1RJVkUiLCJpYXQiOjE3NjU2Njc1MjQsImV4cCI6MTc2NTc1MzkyNH0._G3mYw0meW2wiVdD6KrjFIgNYiXuID6Hmf08lKnRaxE';

axiosInstance.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${TEMP_TOKEN}`;
  return config;
});

export default axiosInstance;