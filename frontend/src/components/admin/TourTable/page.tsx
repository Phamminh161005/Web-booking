"use client";

import { useState } from "react";
import { Pencil, Trash } from "react-bootstrap-icons";
import { Tour, TourStatus } from "@/services/tourApi";
import "./style.css";

interface TourTableProps {
  tours: Tour[];
  loading: boolean;
  onDelete: (id: number) => void;
  onEdit: (id: number) => void;
  /** Admin: thêm cột chọn trạng thái và gọi API */
  showStatusEditor?: boolean;
  onStatusChange?: (id: number, status: TourStatus) => Promise<void>;
}

function formatVND(price: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);
}

function getStatusLabel(status: Tour["status"]) {
  if (status === "PENDING") return "Chờ duyệt";
  if (status === "OPEN") return "Đang mở";
  if (status === "FULL") return "Đã đầy";
  if (status === "REJECTED") return "Từ chối";
  return "Đã đóng";
}

function getStatusClass(status: Tour["status"]) {
  if (status === "PENDING") return "bg-warning text-dark";
  if (status === "OPEN") return "bg-success";
  if (status === "FULL") return "bg-info text-dark";
  if (status === "REJECTED") return "bg-danger";
  return "bg-secondary";
}

const STATUS_OPTIONS: TourStatus[] = [
  "PENDING",
  "OPEN",
  "FULL",
  "CLOSED",
  "REJECTED",
];

export default function TourTable({
  tours,
  loading,
  onDelete,
  onEdit,
  showStatusEditor = false,
  onStatusChange,
}: TourTableProps) {
  const [savingId, setSavingId] = useState<number | null>(null);

  if (loading) {
    return <div className="tour-table">Đang tải danh sách tour...</div>;
  }

  const colCount = showStatusEditor ? 6 : 5;

  const handleSelectStatus = async (id: number, next: TourStatus) => {
    if (!onStatusChange) return;
    setSavingId(id);
    try {
      await onStatusChange(id, next);
    } catch {
      alert("Không cập nhật được trạng thái.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="tour-table">
      <table className="table">
        <thead>
          <tr>
            <th>Tên tour</th>
            <th>Trạng thái</th>
            {showStatusEditor && <th>Cập nhật trạng thái</th>}
            <th>Giá</th>
            <th>Điểm đến</th>
            <th>Thao tác</th>
          </tr>
        </thead>

        <tbody>
          {tours.map((tour) => (
            <tr key={tour.id}>
              <td>{tour.name}</td>

              <td>
                <span className={`badge ${getStatusClass(tour.status)}`}>
                  {getStatusLabel(tour.status)}
                </span>
              </td>

              {showStatusEditor && (
                <td style={{ minWidth: "160px" }}>
                  <select
                    className="form-select form-select-sm"
                    value={tour.status}
                    disabled={savingId === tour.id || !onStatusChange}
                    onChange={(e) => {
                      const v = e.target.value as TourStatus;
                      void handleSelectStatus(tour.id, v);
                    }}
                    aria-label={`Trạng thái tour ${tour.name}`}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {getStatusLabel(s)}
                      </option>
                    ))}
                  </select>
                </td>
              )}

              <td>{formatVND(tour.price)}</td>
              <td>{tour.destination?.name || "-"}</td>

              <td>
                <Pencil
                  size={18}
                  className="me-2"
                  style={{ cursor: "pointer" }}
                  onClick={() => onEdit(tour.id)}
                />
                <Trash
                  size={18}
                  style={{ cursor: "pointer" }}
                  onClick={() => onDelete(tour.id)}
                />
              </td>
            </tr>
          ))}
          {tours.length === 0 && (
            <tr>
              <td colSpan={colCount} className="text-center text-muted">
                Chưa có tour nào phù hợp bộ lọc.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
