import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:4000',
  withCredentials: true,
});

// Temporary hardcoded token for testing
const TEMP_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTM5YzhiYzkyMTk1OGE1NTYwNWJhZDQiLCJ1c2VyVHlwZSI6ImNhbmRpZGF0ZSIsInJvbGVzIjpbImNhbmRpZGF0ZSJdLCJjYW5kaWRhdGVOdW1iZXIiOiJDQU4tMjAyNTEyMTAtMDAxIiwiZW1haWwiOiJjYW5kaWRhdGU5OTlAZXhhbXBsZS5jb20iLCJzdGF0dXMiOiJBUFBMSUVEIiwiaWF0IjoxNzY1OTMzMDE4LCJleHAiOjE3NjYwMTk0MTh9.KsZqJtOzPmHGvck41J_NsNO3BgfcwR3pMtjCqxhsbME';

axiosInstance.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${TEMP_TOKEN}`;
  return config;
});

export default axiosInstance;