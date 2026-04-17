"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearSession, getSessionUser } from "@/services/session";
import "./style.css";

export default function Header() {
  const router = useRouter();
  const [fullName, setFullName] = useState("Đại lý");

  useEffect(() => {
    const user = getSessionUser();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFullName(user?.fullName || "Đại lý");
  }, []);

  const handleLogout = () => {
    clearSession();
    router.replace("/");
  };

  return (
    <div className="admin-header">
      <div className="header-left">
        <h3>Chào buổi sáng, {fullName} 👋</h3>
        <p>Chúc bạn một ngày làm việc hiệu quả</p>
      </div>

      <div className="header-right">
        <div className="search-box">
          <i className="bi bi-search"></i>
          <input type="text" placeholder="Tìm kiếm tour, user, booking..." />
        </div>
      </div>
    </div>
  );
}
