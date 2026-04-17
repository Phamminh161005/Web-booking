/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FaGrip,
  FaCompass,
  FaTicket,
  FaUsers,
  FaShieldHalved,
  FaRightFromBracket,
  FaUserGear,
} from "react-icons/fa6";
import "./style.css";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [adminName, setAdminName] = useState("Admin");

  useEffect(() => {
    // Lấy thông tin user từ localStorage
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (user.fullName) setAdminName(user.fullName);
    } catch (error) {
      console.error("Lỗi parse user:", error);
    }
  }, []);

  const handleLogout = () => {
    if (confirm("Bạn có chắc chắn muốn đăng xuất tài khoản quản trị?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/");
    }
  };

  return (
    <div className="admin-sidebar shadow-lg">
      {/* --- LOGO SECTION --- */}
      <div className="sidebar-header">
        <div className="logo-icon">T</div>
        <div className="logo-text">
          <span>TRAVEL</span>
          <small>ADMIN PANEL</small>
        </div>
      </div>

      {/* --- MENU NAVIGATION --- */}
      <nav className="sidebar-nav">
        <p className="menu-label">CHÍNH</p>
        <ul className="menu-list">
          <li className={pathname === "/admin" ? "active" : ""}>
            <Link href="/admin">
              <FaGrip className="menu-icon" />
              <span>Bảng điều khiển</span>
            </Link>
          </li>

          <li className={pathname.startsWith("/admin/tours") ? "active" : ""}>
            <Link href="/admin/tours">
              <FaCompass className="menu-icon" />
              <span>Quản lý tour</span>
            </Link>
          </li>

          <li
            className={pathname.startsWith("/admin/bookings") ? "active" : ""}
          >
            <Link href="/admin/bookings">
              <FaTicket className="menu-icon" />
              <span>Quản lý booking</span>
            </Link>
          </li>
        </ul>

        <p className="menu-label mt-4">HỆ THỐNG</p>
        <ul className="menu-list">
          <li className={pathname.startsWith("/admin/users") ? "active" : ""}>
            <Link href="/admin/users">
              <FaUsers className="menu-icon" />
              <span>Người dùng</span>
            </Link>
          </li>

          <li
            className={pathname.startsWith("/admin/approvals") ? "active" : ""}
          >
            <Link href="/admin/approvals">
              <FaShieldHalved className="menu-icon" />
              <span>Phê duyệt</span>
            </Link>
          </li>
        </ul>
      </nav>

      {/* --- BOTTOM SECTION: USER & LOGOUT --- */}
      <div className="sidebar-footer">
        <div className="user-info mb-3">
          <div className="admin-avatar">
            {adminName.charAt(0).toUpperCase()}
          </div>
          <div className="user-details overflow-hidden">
            <span className="user-name text-truncate">{adminName}</span>
            <Link
              href="#"
              className="user-link d-flex align-items-center gap-1"
            >
              <FaUserGear size={10} /> Cài đặt
            </Link>
          </div>
        </div>

        <button className="logout-btn w-100" onClick={handleLogout}>
          <FaRightFromBracket />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );
}
