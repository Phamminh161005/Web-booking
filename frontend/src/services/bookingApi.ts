/* eslint-disable @typescript-eslint/no-explicit-any */
import http from "./http";

export interface Booking {
  id: number;
  bookingDate: string;
  orderCode?: string;
  user: { name: string; email: string };
  tour: { name: string; agent?: { name: string } };
  status: "PAID" | "PENDING" | "COMPLETED" | "CANCELLED";
  totalPrice: number;
  createdAt: string;
}

export const getBookings = async (params?: any) => {
  // Lấy data từ response của axios
  const response = await http.get("/booking/staff/all", { params });
  return response.data; // Đây chính là mảng Array(6) trong log của bạn
};

export const updateBookingStatus = async (id: number, status: string) => {
  // QUAN TRỌNG: Kiểm tra xem Backend dùng Enum "PAID" hay "Paid"
  // Gửi đúng Object { status }
  return await http.put(`/booking/staff/status/${id}`, { status });
};
