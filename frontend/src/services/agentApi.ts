import http from "./http";

/**
 * Lấy các chỉ số thống kê tổng quan của Agent
 * Endpoint: GET /api/v1/dashboard/agent
 */

export const getAgentStats = async () => {
  const res = await http.get("/dashboard/agent");
  return res.data;
};

export type StaffBookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED";

export interface StaffBookingRow {
  id: number;
  bookingDate: string;
  tripDate: string;
  guestCount: number;
  totalPrice: number;
  status: StaffBookingStatus;
  user?: { fullName?: string; email?: string; name?: string };
  tour?: {
    name?: string;
    destination?: { name?: string };
  };
}

/**
 * Booking do admin/agent xử lý (agent chỉ thấy tour của mình)
 */
export const getStaffBookings = async (params?: {
  status?: StaffBookingStatus;
}) => {
  const res = await http.get<StaffBookingRow[]>("/booking/staff/all", {
    params,
  });
  return Array.isArray(res.data) ? res.data : [];
};

/**
 * @deprecated Dùng getMyTours từ tourApi cho bộ lọc/pagination đầy đủ
 */
export const getAgentTours = async () => {
  const res = await http.get("/tours/mine", { params: { page: 1, itemsPerPage: 100 } });
  const raw = res.data;
  if (Array.isArray(raw)) return raw;
  return raw?.data ?? [];
};

/**
 * Cập nhật trạng thái đơn đặt chỗ (Staff/Agent duyệt)
 * Endpoint: PUT /api/v1/booking/staff/status/:id
 */
export const updateBookingStatus = async (
  id: number,
  status: StaffBookingStatus,
) => {
  try {
    const res = await http.put(`/booking/staff/status/${id}`, {
      status,
    });
    return res.data;
  } catch (error) {
    console.error("Lỗi cập nhật trạng thái booking:", error);
    throw error; // Quăng lỗi để phía UI dùng try-catch catch được
  }
};

/**
 * Xóa tour
 * Endpoint: DELETE /api/v1/tours/:id
 */
export const deleteTour = async (id: number) => {
  try {
    const res = await http.delete(`/tours/${id}`);
    return res.data;
  } catch (error) {
    console.error("Lỗi khi xóa tour:", error);
    throw error;
  }
};
