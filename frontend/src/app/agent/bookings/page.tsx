/* eslint-disable react/jsx-no-undef */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getStaffBookings,
  updateBookingStatus,
  type StaffBookingRow,
} from "@/services/agentApi";
import "./style.css";
import { Check, Eye, MoreVertical, X } from "lucide-react";

function formatVND(n: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("vi-VN");
  } catch {
    return iso;
  }
}

function customerLabel(b: StaffBookingRow) {
  const u = b.user;
  return (
    u?.fullName?.trim() ||
    u?.email?.trim() ||
    (u as { name?: string })?.name?.trim() ||
    "Khách"
  );
}

function statusBadgeClass(s: StaffBookingRow["status"]) {
  if (s === "PENDING") return "pending";
  if (s === "CONFIRMED") return "approved";
  return "reject";
}

function statusLabel(s: StaffBookingRow["status"]) {
  if (s === "PENDING") return "Chờ xác nhận";
  if (s === "CONFIRMED") return "Đã xác nhận";
  return "Đã hủy";
}

export default function AgentBookings() {
  const [bookings, setBookings] = useState<StaffBookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await getStaffBookings();
      setBookings(rows);
    } catch (e) {
      console.error(e);
      alert("Không tải được danh sách đặt tour.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const pending = bookings.filter((b) => b.status === "PENDING").length;
    const confirmedThisMonth = bookings.filter(
      (b) => b.status === "CONFIRMED" && new Date(b.bookingDate) >= monthStart,
    ).length;
    const cancelled = bookings.filter((b) => b.status === "CANCELLED").length;
    const denom = bookings.length || 1;
    const rejectPct = ((cancelled / denom) * 100).toFixed(1);
    return { pending, confirmedThisMonth, rejectPct };
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter((b) => {
      const c = customerLabel(b).toLowerCase();
      const tour = (b.tour?.name || "").toLowerCase();
      const dest = (b.tour?.destination?.name || "").toLowerCase();
      return (
        c.includes(q) ||
        tour.includes(q) ||
        dest.includes(q) ||
        String(b.id).includes(q)
      );
    });
  }, [bookings, search]);

  const setStatus = async (id: number, status: "CONFIRMED" | "CANCELLED") => {
    setBusyId(id);
    try {
      await updateBookingStatus(id, status);
      await load();
    } catch (e) {
      console.error(e);
      alert("Không cập nhật được trạng thái.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="agent-bookings">
      <h2 className="title">Quản lý đơn đặt tour</h2>

      <div className="booking-stats">
        <div className="stat">
          <div className="icon blue">📦</div>
          <div>
            <p>Chờ xác nhận</p>
            <h3>{stats.pending}</h3>
            <span>đơn hiện tại</span>
          </div>
        </div>

        <div className="stat">
          <div className="icon yellow">✔</div>
          <div>
            <p>Đã xác nhận</p>
            <h3>{stats.confirmedThisMonth}</h3>
            <span>tháng này</span>
          </div>
        </div>

        <div className="stat">
          <div className="icon red">✖</div>
          <div>
            <p>Tỷ lệ hủy / từ chối</p>
            <h3>{stats.rejectPct}%</h3>
            <span>trên tổng đơn đang hiển thị</span>
          </div>
        </div>
      </div>

      <div className="booking-table">
        <div className="table-header">
          <div>
            <h3>Danh sách đặt tour</h3>
          </div>

          <input
            className="search"
            placeholder="Tìm khách, tour, mã #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading && <p className="px-3 py-4 text-muted">Đang tải...</p>}

        {!loading &&
          filtered.map((b) => (
            <div key={b.id} className="booking-row">
              <div className="customer">
                <div className="avatar">👤</div>
                <div>
                  <b>{customerLabel(b)}</b>
                  <p>
                    #{b.id} · Đặt {formatDate(b.bookingDate)}
                  </p>
                </div>
              </div>

              <div className="tour">
                <b>{b.tour?.name || "—"}</b>
                <p>
                  Khởi hành: {formatDate(b.tripDate)}
                  {b.tour?.destination?.name
                    ? ` · ${b.tour.destination.name}`
                    : ""}
                </p>
              </div>

              <div>{b.guestCount}</div>

              <div className="price">{formatVND(b.totalPrice)}</div>

              <div>
                <span className={`status ${statusBadgeClass(b.status)}`}>
                  {statusLabel(b.status)}
                </span>
              </div>

              <div className="actions">
                {b.status === "PENDING" ? (
                  <div className="dropdown">
                    <button className="dropbtn">
                      <MoreVertical size={18} />
                    </button>
                    <div className="dropdown-content">
                      <button
                        onClick={() => void setStatus(b.id, "CONFIRMED")}
                        disabled={busyId === b.id}
                        className="btn-approve"
                      >
                        <Check size={14} /> Duyệt đơn
                      </button>
                      <button
                        onClick={() => void setStatus(b.id, "CANCELLED")}
                        disabled={busyId === b.id}
                        className="btn-cancel"
                      >
                        <X size={14} /> Hủy đơn
                      </button>
                    </div>
                  </div>
                ) : (
                  <button className="view-only" title="Xem chi tiết">
                    <Eye size={18} />
                  </button>
                )}
              </div>
            </div>
          ))}

        {!loading && filtered.length === 0 && (
          <p className="px-3 py-4 text-muted text-center">
            Không có đơn phù hợp.
          </p>
        )}
      </div>
    </div>
  );
}
