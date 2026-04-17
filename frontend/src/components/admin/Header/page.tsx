/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { getSessionUser } from "@/services/session";
import { FaSearch, FaBell, FaRegEnvelope, FaCircle } from "react-icons/fa";
import "./style.css";

export default function Header() {
  const [fullName, setFullName] = useState("Quản trị viên");
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const user = getSessionUser();
    setFullName(user?.fullName || "Quản trị viên");

    // Hiển thị ngày tháng thực tế
    const now = new Date();
    const options: any = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    setCurrentTime(now.toLocaleDateString("vi-VN", options));
  }, []);

  return (
    <div className="admin-header shadow-sm">
      <div className="header-left">
        <h4 className="fw-bold text-navy mb-1">
          Chào buổi sáng, {fullName} 👋
        </h4>
        <p className="text-muted small mb-0">{currentTime}</p>
      </div>

      <div className="header-right">
        {/* THANH TÌM KIẾM NHANH */}
        <div className="header-search">
          <FaSearch className="search-icon" />
          <input type="text" placeholder="Tìm kiếm nhanh..." />
        </div>

        {/* CỤM ICON THÔNG BÁO */}
        <div className="header-actions">
          <div className="action-item">
            <FaRegEnvelope />
            <span className="dot-badge bg-primary"></span>
          </div>
          <div className="action-item">
            <FaBell />
            <span className="dot-badge bg-danger"></span>
          </div>

          <div className="divider"></div>

          {/* TRẠNG THÁI HỆ THỐNG */}
          <div className="system-status">
            <FaCircle className="text-success me-2" size={8} />
            <span className="small fw-medium text-muted">Hệ thống ổn định</span>
          </div>
        </div>
      </div>
    </div>
  );
}
