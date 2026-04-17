/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState } from "react";
// Sửa cách import này để tránh lỗi TypeScript và Build
import * as XLSX from "xlsx";
import "./style.css";

interface FilterProps {
  onFilter: (data: any) => void;
  dataToExport?: any[];
}

export default function BookingFilter({
  onFilter,
  dataToExport = [],
}: FilterProps) {
  const [filterValues, setFilterValues] = useState({
    status: "",
    date: "",
    search: "",
  });

  const handleChange = (key: string, value: string) => {
    const newFilters = { ...filterValues, [key]: value };
    setFilterValues(newFilters);
    onFilter(newFilters);
  };

  const handleExport = () => {
    if (!dataToExport || dataToExport.length === 0) {
      alert("Không có dữ liệu để xuất!");
      return;
    }

    try {
      // Định dạng lại dữ liệu để file Excel trông đẹp và dễ đọc hơn
      const worksheetData = dataToExport.map((b) => ({
        "MÃ ĐƠN": b.orderCode || `#${b.id.toString().slice(-6)}`,
        "KHÁCH HÀNG": b.user?.name || "N/A",
        EMAIL: b.user?.email || "N/A",
        TOUR: b.tour?.name || "N/A",
        "ĐẠI LÝ": b.tour?.agent?.name || "N/A",
        "TRẠNG THÁI":
          b.status === "PAID"
            ? "Đã thanh toán"
            : b.status === "PENDING"
              ? "Chờ xác nhận"
              : b.status === "COMPLETED"
                ? "Hoàn thành"
                : "Đã hủy",
        "TỔNG TIỀN": b.totalPrice,
        "NGÀY ĐẶT": b.createdAt
          ? new Date(b.createdAt).toLocaleDateString("vi-VN")
          : "N/A",
      }));

      // Tạo Worksheet từ JSON
      const worksheet = XLSX.utils.json_to_sheet(worksheetData);

      // Thiết lập độ rộng cột cơ bản (Optional)
      const wscols = [
        { wch: 15 }, // Mã đơn
        { wch: 25 }, // Khách hàng
        { wch: 25 }, // Email
        { wch: 30 }, // Tour
        { wch: 20 }, // Đại lý
        { wch: 15 }, // Trạng thái
        { wch: 15 }, // Tổng tiền
        { wch: 15 }, // Ngày đặt
      ];
      worksheet["!cols"] = wscols;

      // Tạo Workbook và thêm Worksheet vào
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "DonHang");

      // Xuất file
      const dateStr = new Date().toISOString().split("T")[0];
      XLSX.writeFile(workbook, `Bao_cao_don_hang_${dateStr}.xlsx`);
    } catch (error) {
      console.error("Lỗi khi xuất Excel:", error);
      alert("Có lỗi xảy ra khi xuất file!");
    }
  };

  return (
    <div className="booking-filter-wrapper d-flex flex-wrap justify-content-between align-items-end mb-4 gap-3">
      <div className="filter-controls d-flex gap-3 flex-grow-1">
        <div className="filter-item flex-grow-1" style={{ maxWidth: "300px" }}>
          <label className="x-small fw-bold text-muted text-uppercase d-block mb-1">
            Tìm kiếm
          </label>
          <div className="input-group shadow-sm rounded-pill overflow-hidden bg-white border">
            <span className="input-group-text border-0 bg-white">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              value={filterValues.search}
              className="form-control border-0 ps-0 small"
              placeholder="Mã đơn, tên khách..."
              onChange={(e) => handleChange("search", e.target.value)}
            />
          </div>
        </div>

        <div className="filter-item">
          <label className="x-small fw-bold text-muted text-uppercase d-block mb-1">
            Trạng thái
          </label>
          <select
            className="form-select border shadow-sm rounded-pill px-3 small border-light"
            style={{ height: "42px", minWidth: "160px" }}
            value={filterValues.status}
            onChange={(e) => handleChange("status", e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="PAID">Đã thanh toán</option>
            <option value="PENDING">Chờ xác nhận</option>
            <option value="CANCELLED">Đã hủy</option>
          </select>
        </div>

        <div className="filter-item">
          <label className="x-small fw-bold text-muted text-uppercase d-block mb-1">
            Ngày đặt
          </label>
          <input
            type="date"
            value={filterValues.date}
            className="form-control border shadow-sm rounded-pill px-3 small border-light"
            style={{ height: "42px" }}
            onChange={(e) => handleChange("date", e.target.value)}
          />
        </div>
      </div>

      <div className="filter-actions d-flex gap-2 h-100">
        <button
          className="btn btn-outline-dark border fw-bold small rounded-pill px-3 shadow-sm bg-white"
          onClick={() => {
            const resetValue = { status: "", date: "", search: "" };
            setFilterValues(resetValue);
            onFilter(resetValue);
          }}
        >
          <i className="bi bi-x-circle me-2"></i> Xóa lọc
        </button>

        <button
          className="btn btn-primary fw-bold small rounded-pill px-4 shadow-sm"
          onClick={handleExport}
        >
          <i className="bi bi-download me-2"></i> Xuất Excel
        </button>
      </div>
    </div>
  );
}
