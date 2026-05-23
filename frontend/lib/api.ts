import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("srot_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const login = (payload: any) => api.post(`/auth/login`, payload);
export const register = (payload: any) => api.post(`/auth/register`, payload);
export const fetchMenu = (branchId: string) => api.get(`/menu/branch/${branchId}/categories`);
export const createSession = (payload: any) => api.post(`/sessions/create`, payload);
export const createOrder = (payload: any) => api.post(`/orders/create`, payload);
export const fetchSession = (sessionId: string) => api.get(`/sessions/${sessionId}`);
export const fetchActiveSessions = (branchId: string) => api.get(`/sessions/branch/${branchId}/active`);
export const createInvoice = (payload: any) => api.post(`/invoices/create`, payload);
export const fetchInvoice = (sessionId: string) => api.get(`/invoices/session/${sessionId}`);
export const fetchTenants = () => api.get(`/tenants`);
export const createTenant = (payload: any) => api.post(`/tenants`, payload);
export const createCategory = (branchId: string, payload: any) => api.post(`/menu/branch/${branchId}/category`, payload);
export const createMenuItem = (branchId: string, payload: any) => api.post(`/menu/branch/${branchId}/item`, payload);
export const fetchTables = (branchId: string) => api.get(`/tables/branch/${branchId}`);
export const createTable = (branchId: string, payload: any) => api.post(`/tables/branch/${branchId}`, payload);
export const fetchDashboardOverview = (branchId: string) => api.get(`/dashboard/branch/${branchId}/overview`);
export const fetchOrdersByBranch = (branchId: string) => api.get(`/orders/branch/${branchId}`);
export const updateOrderStatus = (orderId: string, status: string) => api.patch(`/orders/${orderId}/status`, { status });
export const generateQrCode = (tenantId: string, branchId: string, tableNumber: string) =>
  api.get(`/qr/generate?tenantId=${tenantId}&branchId=${branchId}&tableNumber=${tableNumber}`);

export default api;
