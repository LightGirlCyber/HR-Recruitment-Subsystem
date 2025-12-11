import axios from "axios";
import { cookies } from "next/headers";

export async function apiServer() {
  // 👇 await cookies()
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value ?? "";

  return axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    withCredentials: true,
  });
}
