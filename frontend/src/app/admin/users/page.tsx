/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useState, useMemo } from "react";
import UserTable from "@/components/admin/UserTable/page";
import Stats from "@/components/admin/UserStat/page";
import { getUsers } from "@/services/userApi";
import "./style.css";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      console.error("Lỗi lấy dữ liệu người dùng", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- LOGIC TÍNH TOÁN THỐNG KÊ ---
  const statsData = useMemo(() => {
    const total = users.length;
    const agents = users.filter((u) => u.role === "AGENT").length;
    const active = users.filter((u) => u.status === "ACTIVE").length; // Giả sử status là ACTIVE
    const blocked = users.filter((u) => u.status === "BLOCKED").length;

    return { total, agents, active, blocked };
  }, [users]);

  return (
    <div className="admin-page">
      {/* Truyền dữ liệu stats xuống */}
      <Stats stats={statsData} />

      {/* Truyền mảng users và hàm refresh xuống Table */}
      <UserTable users={users} loading={loading} refresh={fetchData} />
      {/* CHIA LẠI BỐ CỤC PHẦN DƯỚI */}
      <div className="bottom-container">
        {/* BÊN TRÁI: HOẠT ĐỘNG */}
        <div className="activity-card card-custom">
          <div className="card-header-custom">
            <i className="bi bi-lightning-charge-fill text-warning"></i>
            <h5 className="fw-bold m-0">Hoạt động gần đây</h5>
          </div>

          <ul className="activity-list">
            {users.length > 0 ? (
              users
                .sort(
                  (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime(),
                )
                .slice(0, 4)
                .map((u) => (
                  <li key={u.id} className="activity-item">
                    <div className="activity-icon bg-primary-subtle text-primary">
                      <i className="bi bi-person-plus-fill"></i>
                    </div>
                    <div className="activity-content">
                      <p className="user-name">
                        Thành viên mới: {u.fullName || u.email}
                      </p>
                      <span className="time-text">
                        Vừa đăng ký •{" "}
                        {new Date(u.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </li>
                ))
            ) : (
              <p className="text-muted small p-3">Chưa có hoạt động mới nào.</p>
            )}
          </ul>
        </div>

        {/* BÊN PHẢI: ĐỘ TIN CẬY */}
        <div className="security-card card-custom">
          <div className="card-header-custom text-center justify-content-center">
            <i className="bi bi-shield-check text-success me-2"></i>
            <h5 className="fw-bold m-0">Độ tin cậy hệ thống</h5>
          </div>

          <div className="reliability-container">
            <div className="reliability-circle">
              <span className="percentage">
                {users.length > 0
                  ? Math.round((statsData.active / statsData.total) * 100)
                  : 0}
                <small>%</small>
              </span>
            </div>
            <p className="reliability-desc">
              Hệ thống đang hoạt động ổn định với tỷ lệ người dùng thực cao.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
