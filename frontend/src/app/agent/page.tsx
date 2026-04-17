/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatCard from "@/components/agent/StatCard/page";
import { getAgentStats, getAgentTours, deleteTour } from "@/services/agentApi";
import {
  getTourRequests,
  TourRequestItem,
} from "@/services/tourRequestApi";
import { resolveUploadUrl, tourCoverPath } from "@/lib/mediaUrl";
import "./agent.css";

function tourThumbSrc(tour: {
  image?: string | null;
  images?: { url?: string }[];
}) {
  const path = tourCoverPath(tour);
  const abs = path ? resolveUploadUrl(path) : "";
  return abs || "/images/default.jpg";
}

export default function AgentDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [tours, setTours] = useState<any[]>([]);
  const [requests, setRequests] = useState<TourRequestItem[]>([]);

  const fetchData = async () => {
    try {
      const [statsData, toursData, requestsData] = await Promise.all([
        getAgentStats(),
        getAgentTours(),
        getTourRequests({ status: "APPROVED" }),
      ]);
      setStats(statsData);
      setTours(toursData);
      setRequests(requestsData);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteTour = async (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa tour này không?")) {
      try {
        await deleteTour(id);
        fetchData();
      } catch {
        alert("Không thể xóa tour. Vui lòng thử lại.");
      }
    }
  };

  // HÀM HELPER: Ngăn lỗi render Object
  const renderText = (value: any) => {
    if (!value) return "";
    if (typeof value === "object") {
      // Nếu là object, ưu tiên lấy trường name hoặc display, nếu không lấy key đầu tiên
      return (
        value.name ||
        value.title ||
        value.destination ||
        "Thông tin lỗi (Object)"
      );
    }
    return value;
  };

  const renderStatus = (status: string) => {
    const config: any = {
      OPEN: {
        text: "Đang nhận khách",
        class: "bg-warning-subtle text-warning",
      },
      FULL: { text: "Đã đủ chỗ", class: "bg-secondary-subtle text-secondary" },
      PENDING: { text: "Chờ duyệt", class: "bg-info-subtle text-info" },
    };
    const item = config[status] || { text: status, class: "bg-light" };
    return (
      <span className={`badge ${item.class}`}>{renderText(item.text)}</span>
    );
  };

  return (
    <div className="agent-dashboard container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="dashboard-title fw-bold text-dark">
          Bảng điều khiển Đối tác
        </h2>
        <Link
          href="/agent/tours/create"
          className="btn btn-primary px-4 shadow-sm fw-bold"
        >
          + Tạo Tour Mới
        </Link>
      </div>

      <div className="row g-3 mb-5">
        <div className="col-md-4">
          <StatCard
            icon="bi-journal-check"
            color="blue"
            label="Tổng đơn đặt chỗ"
            value={stats?.totalBookings || 0}
            trend="+12%"
          />
        </div>
        <div className="col-md-4">
          <StatCard
            icon="bi-compass"
            color="orange"
            label="Tour đang hoạt động"
            value={stats?.totalTours || 0}
            trend={`${stats?.activeTours || 0} Live`}
          />
        </div>
        <div className="col-md-4">
          <StatCard
            icon="bi-cash-stack"
            color="green"
            label="Doanh thu"
            value={
              stats?.totalRevenue
                ? `${stats.totalRevenue.toLocaleString()}đ`
                : "0đ"
            }
            trend="Tháng này"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm p-4 h-100">
            <h5 className="fw-bold mb-4">Tour / Điểm đến của bạn</h5>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead className="text-muted small">
                  <tr>
                    <th>ĐIỂM ĐẾN</th>
                    <th>KHỞI HÀNH</th>
                    <th>TRẠNG THÁI</th>
                    <th className="text-end">THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  {tours.map((tour) => (
                    <tr key={tour.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <img
                            src={tourThumbSrc(tour)}
                            alt=""
                            className="rounded me-3 object-fit-cover"
                            style={{ width: "45px", height: "45px" }}
                          />
                          <div>
                            <div className="fw-bold text-dark">
                              {renderText(tour.destination) || "Chưa xác định"}
                            </div>
                            <small className="text-muted">
                              {renderText(tour.name ?? tour.title)}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        {tour.startDate
                          ? new Date(tour.startDate).toLocaleDateString("vi-VN")
                          : "---"}
                      </td>
                      <td>{renderStatus(tour.status)}</td>
                      <td className="text-end">
                        <div className="d-flex justify-content-end gap-2">
                          <Link
                            href={`/agent/tours/edit/${tour.id}`}
                            className="btn btn-outline-primary btn-sm border-0"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </Link>
                          <button
                            onClick={() => handleDeleteTour(tour.id)}
                            className="btn btn-outline-danger btn-sm border-0"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm p-4 h-100 bg-light-subtle">
            <h5 className="fw-bold mb-2">Yêu cầu đã được phân bổ</h5>
            <p className="small text-muted mb-4">
              Admin là bên duyệt yêu cầu. Sau khi duyệt, backend chọn tối đa 3
              đại lý phù hợp và gửi email theo flow mới.
            </p>
            <div className="request-list">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="request-item border-0 shadow-sm rounded-4 p-3 mb-3 bg-white"
                >
                  <div className="d-flex justify-content-between mb-2">
                    <div className="d-flex align-items-center">
                      <div
                        className="avatar-circle me-2 bg-primary-subtle fw-bold text-primary"
                        style={{
                          width: "30px",
                          height: "30px",
                          borderRadius: "50%",
                          textAlign: "center",
                          lineHeight: "30px",
                        }}
                      >
                        {renderText(req.user?.fullName)?.charAt(0) || "K"}
                      </div>
                      <div>
                        <div className="fw-bold small">
                          {renderText(req.user?.fullName) || "Khách ẩn danh"}
                        </div>
                        <small
                          className="text-muted"
                          style={{ fontSize: "10px" }}
                        >
                          {req.startDate
                            ? new Date(req.startDate).toLocaleDateString(
                                "vi-VN",
                              )
                            : ""}
                        </small>
                      </div>
                    </div>
                    <div className="text-success fw-bold small">
                      {req.budget?.toLocaleString("vi-VN") || 0}đ
                    </div>
                  </div>
                  <div className="bg-light p-2 rounded-3 mb-3">
                    <div className="small fw-bold text-dark">
                      <i className="bi bi-geo-alt me-1"></i>
                      {renderText(req.destination)}
                    </div>
                    <p
                      className="small text-secondary mb-0 mt-1 italic"
                      style={{ fontSize: "12px" }}
                    >
                      "
                      {renderText(req.note) ||
                        "Khách hàng không để lại ghi chú..."}
                      "
                    </p>
                  </div>
                  <Link
                    href="/agent/requesttours"
                    className="btn btn-dark btn-sm w-100 fw-bold"
                  >
                    Xem chi tiết flow xử lý
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
