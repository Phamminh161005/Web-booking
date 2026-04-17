/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useState } from "react";

interface FilterProps {
  filters: any;
  setFilters: (filters: any) => void;
  onReset: () => void;
}

export default function TourSidebarFilter({
  filters,
  setFilters,
  onReset,
}: FilterProps) {
  const [categories, setCategories] = useState<any[]>([]);
  const [destinations, setDestinations] = useState<any[]>([]);

  useEffect(() => {
    // Fetch Categories an toàn
    fetch("http://localhost:5000/api/v1/categories")
      .then((res) => res.json())
      .then((data) =>
        setCategories(Array.isArray(data) ? data : data.data || []),
      )
      .catch(() => setCategories([]));

    // Fetch Destinations an toàn
    fetch("http://localhost:5000/api/v1/destinations")
      .then((res) => res.json())
      .then((data) =>
        setDestinations(Array.isArray(data) ? data : data.data || []),
      )
      .catch(() => setDestinations([]));
  }, []);

  return (
    <div
      style={{ background: "#f4f6f9", padding: "25px", borderRadius: "15px" }}
      className="shadow-sm"
    >
      <h4 className="fw-bold mb-4 text-primary">BỘ LỌC TÌM KIẾM</h4>

      <h6 className="fw-bold small text-uppercase">Ngân sách</h6>
      <div className="row g-2 mb-4">
        {[
          { id: "duoi5", label: "< 5tr" },
          { id: "5-10", label: "5-10tr" },
          { id: "10-20", label: "10-20tr" },
          { id: "tren20", label: "> 20tr" },
        ].map((p) => (
          <div className="col-6" key={p.id}>
            <button
              type="button"
              className={`btn btn-sm w-100 fw-medium ${filters.price === p.id ? "btn-primary" : "btn-light"}`}
              onClick={() => setFilters({ ...filters, price: p.id })}
            >
              {p.label}
            </button>
          </div>
        ))}
      </div>

      <h6 className="fw-bold small text-uppercase">Loại hình du lịch</h6>
      <select
        className="form-select mb-4 shadow-none"
        value={filters.categoryId}
        onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
      >
        <option value="">Tất cả loại hình</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </select>

      <h6 className="fw-bold small text-uppercase">Điểm đến</h6>
      <select
        className="form-select mb-4 shadow-none"
        value={filters.destination}
        onChange={(e) =>
          setFilters({ ...filters, destination: e.target.value })
        }
      >
        <option value="">Tất cả địa điểm</option>
        {destinations.map((dest) => (
          <option key={dest.id} value={dest.name}>
            {dest.name}
          </option>
        ))}
      </select>

      <h6 className="fw-bold small text-uppercase">Ngày khởi hành</h6>
      <input
        type="date"
        className="form-control mb-4 shadow-none"
        value={filters.date}
        onChange={(e) => setFilters({ ...filters, date: e.target.value })}
      />

      <button
        className="btn btn-primary w-100 fw-bold py-2 shadow-sm"
        onClick={() => {}}
      >
        ÁP DỤNG
      </button>

      <button
        className="btn btn-link w-100 mt-2 text-muted small text-decoration-none"
        onClick={onReset}
      >
        Xóa tất cả lọc
      </button>
    </div>
  );
}
