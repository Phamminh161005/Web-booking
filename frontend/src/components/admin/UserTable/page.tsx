import { useMemo, useState } from "react";
import { updateUserStatus } from "@/services/userApi"; // Đảm bảo bạn đã export hàm này
import "./style.css";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function UserTable({ users, loading, refresh }: any) {
  const [activeTab, setActiveTab] = useState("ALL");

  // Logic lọc dữ liệu theo Tab
  const filteredUsers = useMemo(() => {
    const data = Array.isArray(users) ? users : [];
    if (activeTab === "USER") return data.filter((u: any) => u.role === "USER");
    if (activeTab === "AGENT")
      return data.filter((u: any) => u.role === "AGENT");
    return data;
  }, [users, activeTab]);

  // Hàm xử lý đổi trạng thái gọi đến API Patch bạn vừa viết
  const handleToggleStatus = async (user: any) => {
    const newStatus = user.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";
    const actionName = newStatus === "BLOCKED" ? "KHÓA" : "MỞ KHÓA";

    if (
      !window.confirm(
        `Bạn có chắc chắn muốn ${actionName} tài khoản ${user.fullName}?`,
      )
    ) {
      return;
    }

    try {
      await updateUserStatus(user.id, newStatus);
      alert(`${actionName} thành công!`);
      refresh(); // Gọi hàm refresh từ props để load lại dữ liệu mới
    } catch (error: any) {
      alert(error.response?.data?.message || "Lỗi khi cập nhật trạng thái");
    }
  };

  return (
    <div className="user-table">
      {/* TABS */}
      <div className="tabs">
        <div
          className={`tab ${activeTab === "ALL" ? "active" : ""}`}
          onClick={() => setActiveTab("ALL")}
        >
          Tất cả
        </div>
        <div
          className={`tab ${activeTab === "USER" ? "active" : ""}`}
          onClick={() => setActiveTab("USER")}
        >
          Khách hàng
        </div>
        <div
          className={`tab ${activeTab === "AGENT" ? "active" : ""}`}
          onClick={() => setActiveTab("AGENT")}
        >
          Đại lý
        </div>
      </div>

      {/* HEADER - Thêm cột Thao tác */}
      <div className="table-header">
        <div>NGƯỜI DÙNG</div>
        <div>EMAIL</div>
        <div>VAI TRÒ</div>
        <div>TRẠNG THÁI</div>
        <div className="text-end">THAO TÁC</div>
      </div>

      {loading ? (
        <p className="p-4 text-center text-muted">Đang tải dữ liệu...</p>
      ) : filteredUsers.length === 0 ? (
        <p className="p-4 text-center text-muted">
          Không tìm thấy người dùng nào.
        </p>
      ) : (
        filteredUsers.map((user: any) => (
          <div className="table-row" key={user.id}>
            <div className="user">
              <img src={user.avatar || "/image_tour/ava.jpg"} alt="avatar" />
              <div>
                <strong>{user.fullName || "N/A"}</strong>
                <p>ID: #USR-{user.id}</p>
              </div>
            </div>

            <div className="text-truncate" title={user.email}>
              {user.email}
            </div>

            <div>
              <span className={`badge-role ${user.role?.toLowerCase()}`}>
                {user.role}
              </span>
            </div>

            <div
              className={`status ${user.status === "ACTIVE" ? "active" : "blocked"}`}
            >
              ● {user.status === "ACTIVE" ? "Hoạt động" : "Đã khóa"}
            </div>

            {/* CỘT THAO TÁC */}
            <div className="text-end">
              <button
                onClick={() => handleToggleStatus(user)}
                className={`btn-status ${user.status === "ACTIVE" ? "btn-lock" : "btn-unlock"}`}
                title={
                  user.status === "ACTIVE"
                    ? "Khóa tài khoản"
                    : "Mở khóa tài khoản"
                }
              >
                {user.status === "ACTIVE" ? (
                  <b className="bi bi-lock-fill"> Khóa</b>
                ) : (
                  <b className="bi bi-unlock-fill"> Mở</b>
                )}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
