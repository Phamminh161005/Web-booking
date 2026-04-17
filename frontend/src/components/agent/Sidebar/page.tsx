/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FaGrip,
  FaCompass,
  FaTicket,
  FaShieldHalved,
  FaRightFromBracket,
  FaUserGear,
} from "react-icons/fa6";
import "./style.css";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [agentName, setAgentName] = useState("Agent");

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (user.fullName) setAgentName(user.fullName);
    } catch (error) {
      console.error("Lỗi parse user:", error);
    }
  }, []);

  const handleLogout = () => {
    if (confirm("Bạn có chắc chắn muốn đăng xuất tài khoản đối tác?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/");
    }
  };

  return (
    <div className="admin-sidebar shadow-lg">
      {" "}
      {/* Dùng chung class admin-sidebar để nhận CSS */}
      {/* --- LOGO SECTION --- */}
      <div className="sidebar-header">
        <div className="logo-icon bg-primary text-white">A</div>
        <div className="logo-text">
          <span>AGENT</span>
          <small>PARTNER PANEL</small>
        </div>
      </div>
      {/* --- MENU NAVIGATION --- */}
      <nav className="sidebar-nav">
        <p className="menu-label">QUẢN LÝ</p>
        <ul className="menu-list">
          <li className={pathname === "/agent" ? "active" : ""}>
            <Link href="/agent">
              <FaGrip className="menu-icon" />
              <span>Bảng điều khiển</span>
            </Link>
          </li>

          <li className={pathname.startsWith("/agent/tours") ? "active" : ""}>
            <Link href="/agent/tours">
              <FaCompass className="menu-icon" />
              <span>Tour của tôi</span>
            </Link>
          </li>

          <li
            className={pathname.startsWith("/agent/bookings") ? "active" : ""}
          >
            <Link href="/agent/bookings">
              <FaTicket className="menu-icon" />
              <span>Đơn đặt chỗ</span>
            </Link>
          </li>
        </ul>

        <p className="menu-label mt-4">HỖ TRỢ</p>
        <ul className="menu-list">
          <li
            className={
              pathname.startsWith("/agent/requesttours") ? "active" : ""
            }
          >
            <Link href="/agent/requesttours">
              <FaShieldHalved className="menu-icon" />
              <span>Request được phân bổ</span>
            </Link>
          </li>
        </ul>
      </nav>
      {/* --- BOTTOM SECTION --- */}
      <div className="sidebar-footer">
        <div className="user-info mb-3">
          <div className="admin-avatar bg-info text-white">
            {agentName.charAt(0).toUpperCase()}
          </div>
          <div className="user-details overflow-hidden">
            <span className="user-name text-truncate">{agentName}</span>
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
