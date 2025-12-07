// lib/api/client.ts
const API_BASE_URL = 'http://localhost:4000';

export async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  // Temporarily hardcode your token from Thunderclient
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyaWQiOiI2OTJkYjU1YmJmYzcwMmQwNjg0M2ZiOTAiLCJyb2xlcyI6WyJIUiBNYW5hZ2VyIl0sImVtcGxveWVlTnVtYmVyIjoiSFIwMDciLCJlbWFpbCI6ImhybWFuYWdlcjdAY29tcGFueS5jb20iLCJzdGF0dXMiOiJBQ1RJVkUiLCJpYXQiOjE3NjUxMzc3MzAsImV4cCI6MTc2NTIyNDEzMH0.ypNDkv35HDvwCdFChuzl_pwokAb6ZdAoF2jqu4ySkBY'; // Replace with actual token
  
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  };

  const response = await fetch(url, config);
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  
  return response.json();
}
//