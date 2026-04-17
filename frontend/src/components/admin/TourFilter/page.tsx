"use client";
import "./style.css";
import { TourStatus } from "@/services/tourApi";

interface TourFilterProps {
  search: string;
  status: "" | TourStatus;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "" | TourStatus) => void;
}

export default function TourFilter({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: TourFilterProps) {
  return (
    <div className="tour-filter">
      <h5>Lọc danh sách</h5>

      <div className="mb-3">
        <label>Tên tour</label>
        <input
          className="form-control"
          placeholder="Tìm tour..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="mb-3">
        <label>Trạng thái</label>
        <select
          className="form-select"
          value={status}
          onChange={(e) => onStatusChange(e.target.value as "" | TourStatus)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="PENDING">Chờ duyệt</option>
          <option value="OPEN">Đang mở</option>
          <option value="FULL">Đã đầy</option>
          <option value="CLOSED">Đã đóng</option>
          <option value="REJECTED">Từ chối</option>
        </select>
      </div>

      <div className="tour-performance mt-4">
        <p>Hiệu suất tháng này</p>
        <h3>+12.5%</h3>
        <small>Các tour cao cấp đang có tỷ lệ đặt chỗ cao nhất</small>
      </div>
    </div>
  );
}
