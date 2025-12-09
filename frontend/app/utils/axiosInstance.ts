import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:4000',
  withCredentials: true,
});

// Temporary hardcoded token for testing
const TEMP_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyaWQiOiI2OTJkYjU1YmJmYzcwMmQwNjg0M2ZiOTAiLCJyb2xlcyI6WyJIUiBNYW5hZ2VyIl0sImVtcGxveWVlTnVtYmVyIjoiSFIwMDciLCJlbWFpbCI6ImhybWFuYWdlcjdAY29tcGFueS5jb20iLCJzdGF0dXMiOiJBQ1RJVkUiLCJpYXQiOjE3NjUyNzc3NTgsImV4cCI6MTc2NTM2NDE1OH0.wAfACCFhwp9IjM53HDgRQ_3bCUlxDxPdieP3mDhgvPQ';

axiosInstance.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${TEMP_TOKEN}`;
  return config;
});

export default axiosInstance;