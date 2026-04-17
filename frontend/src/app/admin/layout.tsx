/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-require-imports */
"use client";
import Sidebar from "@/components/admin/Sidebar/page";
import Header from "@/components/admin/Header/page";
import "./admin.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // CHỈNH SỬA: Đưa useEffect vào bên trong Component
  useEffect(() => {
    // Kiểm tra window để chắc chắn code chỉ chạy ở Client side
    if (typeof window !== "undefined") {
      require("bootstrap/dist/js/bootstrap.bundle.min.js");
    }
  }, []);

  return (
    <div className="admin-layout">
      {/* Sidebar cố định bên trái */}
      <Sidebar />

      {/* Phần bên phải bao gồm Header và Content */}
      <div className="admin-main-content">
        <Header />
        <main className="admin-page-body p-4">{children}</main>
      </div>
    </div>
  );
}
