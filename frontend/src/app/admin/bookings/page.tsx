/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useState, useCallback } from "react";
import BookingStats from "@/components/admin/BookingStats/page";
import BookingFilter from "@/components/admin/BookingFilter/page";
import BookingTable from "@/components/admin/BookingTable/page";
import {
  getBookings,
  updateBookingStatus,
  Booking,
} from "@/services/bookingApi";
import "./style.css";

export default function BookingsPage() {
  const [data, setData] = useState<{ bookings: Booking[]; stats: any }>({
    bookings: [],
    stats: null,
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: "", date: "", search: "" });
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getBookings();
      const bookingsData = Array.isArray(res) ? res : [];

      // --- LOGIC TÍNH TOÁN DOANH THU & STATS ---

      // 1. Tổng doanh thu (Chỉ tính các đơn đã CONFIRMED)
      const totalRevenue = bookingsData.reduce((acc: number, curr: any) => {
        return curr.status === "CONFIRMED" ? acc + curr.totalPrice : acc;
      }, 0);

      // 2. Số đơn chờ xác nhận
      const pendingOrders = bookingsData.filter(
        (b: any) => b.status === "PENDING",
      ).length;

      // 3. Tỷ lệ hoàn thành (Số đơn CONFIRMED / Tổng số đơn)
      const confirmedCount = bookingsData.filter(
        (b: any) => b.status === "CONFIRMED",
      ).length;
      const completionRate =
        bookingsData.length > 0
          ? Math.round((confirmedCount / bookingsData.length) * 100)
          : 0;

      // 4. Giả lập tăng trưởng (Nếu bạn chưa có dữ liệu tháng trước ở Backend)
      // Tạm thời để 10% hoặc tính toán nếu có trường createdAt
      const revenueGrowth = 12.5;

      const stats = {
        totalRevenue,
        totalOrders: bookingsData.length,
        pendingOrders,
        completionRate,
        revenueGrowth,
      };

      setData({
        bookings: bookingsData,
        stats: stats,
      });
    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
      setData({ bookings: [], stats: null });
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    let result = [...data.bookings];
    if (filter.status)
      result = result.filter((b) => b.status === filter.status);
    if (filter.date) {
      result = result.filter((b) =>
        (b.bookingDate || b.createdAt)?.startsWith(filter.date),
      );
    }
    if (filter.search) {
      const s = filter.search.toLowerCase();
      result = result.filter(
        (b) =>
          b.id.toString().includes(s) ||
          b.user?.email?.toLowerCase().includes(s),
      );
    }
    setFilteredBookings(result);
  }, [filter, data.bookings]);

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    // Map lại giá trị từ nút bấm sang Enum của database
    let apiStatus = newStatus;
    if (newStatus === "PAID") apiStatus = "CONFIRMED"; // PAID ở giao diện = CONFIRMED ở DB
    if (newStatus === "COMPLETED") apiStatus = "CONFIRMED"; // Tạm thời dùng CONFIRMED nếu chưa có COMPLETED

    if (!window.confirm(`Đổi trạng thái sang ${newStatus}?`)) return;

    try {
      // Gửi apiStatus thay vì newStatus
      await updateBookingStatus(id, apiStatus);
      alert("Thành công!");
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || "Lỗi 400: Sai Enum database");
    }
  };

  return (
    <div className="container-fluid py-4 bg-light min-vh-100">
      <BookingStats stats={data.stats} />
      <div className="mt-4">
        <BookingFilter
          onFilter={(f) => setFilter({ ...filter, ...f })}
          dataToExport={filteredBookings}
        />
        <BookingTable
          bookings={filteredBookings}
          loading={loading}
          onUpdateStatus={handleUpdateStatus}
        />
      </div>
    </div>
  );
}
