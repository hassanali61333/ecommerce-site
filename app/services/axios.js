import axios from "axios"

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://my-backend-vert-eight.vercel.app/api/users",
  headers: { "Content-Type": "application/json" },
  timeout: 20000
})

export default api;
