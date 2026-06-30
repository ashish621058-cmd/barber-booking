// services/api.js
// Single axios instance for the whole app. Handles attaching the admin token
// and normalizing error messages so components don't repeat error-parsing logic.

import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token && config.url?.startsWith("/admin")) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message || err.message || "Something went wrong. Please try again.";
    const errors = err.response?.data?.errors || [];
    return Promise.reject({ message, errors, status: err.response?.status });
  }
);

// ---- Public endpoints ----
export const getShopInfo = () => api.get("/shop-info").then((r) => r.data.data);
export const getServices = () => api.get("/services").then((r) => r.data.data);
export const getAvailableSlots = (date, serviceId) =>
  api.get("/available-slots", { params: { date, serviceId } }).then((r) => r.data.data);
export const createBooking = (payload) => api.post("/book", payload).then((r) => r.data.data);
export const getBookingById = (id) => api.get(`/booking/${id}`).then((r) => r.data.data);

// ---- Admin endpoints ----
export const adminLogin = (username, password) =>
  api.post("/admin/login", { username, password }).then((r) => r.data.data);
export const adminChangePassword = (currentPassword, newPassword) =>
  api.post("/admin/change-password", { currentPassword, newPassword }).then((r) => r.data.data);
export const adminGetBookings = (params) =>
  api.get("/admin/bookings", { params }).then((r) => r.data.data);
export const adminGetAnalytics = () => api.get("/admin/analytics").then((r) => r.data.data);
export const adminUpdateBooking = (id, updates) =>
  api.put(`/admin/booking/${id}`, updates).then((r) => r.data.data);
export const adminDeleteBooking = (id) => api.delete(`/admin/booking/${id}`).then((r) => r.data.data);
export const adminBlockSlot = (payload) =>
  api.post("/admin/block-slot", payload).then((r) => r.data.data);
export const adminGetSettings = () => api.get("/admin/settings").then((r) => r.data.data);
export const adminUpdateSettings = (payload) =>
  api.put("/admin/settings", payload).then((r) => r.data.data);
export const adminUpdateServices = (services) =>
  api.put("/admin/services", { services }).then((r) => r.data.data);
export const adminExportCsvUrl = () => `${baseURL}/admin/export-csv`;

export default api;
