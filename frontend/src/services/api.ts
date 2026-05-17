import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  register: (data: { name: string; email: string; password: string; business_name: string; business_type?: string }) => api.post("/auth/register", data),
};

export const businessAPI = {
  getMyBusinesses: () => api.get("/businesses/me"),
  createBusiness: (data: { business_name: string; business_type?: string }) =>
    api.post("/businesses", data),
  getAnalytics: (id: string) => api.get(`/businesses/${id}/analytics`),
};

export const productsAPI = {
  getByBusiness: (businessId: string) =>
    api.get(`/products/business/${businessId}`),
  getTopSelling: (businessId: string) =>
    api.get(`/products/business/${businessId}/top`),
  create: (data: { business_id: string; product_name: string; category?: string; stock: number; price: number }) => api.post("/products", data),
  update: (id: string, data: { product_name?: string; category?: string; stock?: number; price?: number }) => api.put(`/products/${id}`, data),
};

export const salesAPI = {
  getByBusiness: (businessId: string) =>
    api.get(`/sales/business/${businessId}`),
  getTrend: (businessId: string, days?: number) =>
    api.get(`/sales/business/${businessId}/trend?days=${days || 3650}`),
};

export const forecastAPI = {
  getByBusiness: (businessId: string) =>
    api.get(`/forecasts/business/${businessId}`),
  generate: (data: { business_id: string; product_id: string }) =>
    api.post("/forecasts/generate", data),
  deleteOne: (id: string) => api.delete(`/forecasts/${id}`),
  deleteAll: (businessId: string) =>
    api.delete(`/forecasts/business/${businessId}`),
};

export const aiAPI = {
  consult: async (data: { business_id: string; message: string; history?: {role: string, content: string}[] }) => {
    const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;
    if (webhookUrl) {
      return await axios.post(webhookUrl, data);
    }
    return api.post("/ai/consult", data);
  },
  getUsage: () => api.get("/ai/usage"),
};

export const uploadsAPI = {
  upload: (businessId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/uploads`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getUsers: () => api.get("/admin/users"),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getBusinesses: () => api.get("/admin/businesses"),
  deleteBusiness: (id: string) => api.delete(`/admin/businesses/${id}`),
  deleteProduct: (id: string) => api.delete(`/admin/products/${id}`),
  getFiles: () => api.get("/admin/files"),
  getAiLogs: () => api.get("/admin/ai-logs"),
};

export default api;
