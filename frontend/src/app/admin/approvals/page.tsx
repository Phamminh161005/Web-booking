"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import "./style.css";
import {
  getTourRequests,
  TourRequestItem,
  TourRequestStatus,
  tourRequestApiErrorMessage,
  updateTourRequestStatus,
} from "@/services/tourRequestApi";

function formatVND(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

const statusText: Record<TourRequestStatus, string> = {
  PENDING: "Chờ admin duyệt",
  APPROVED: "Đã duyệt, đã kích hoạt flow mail",
  QUOTED: "Đại lý đã gửi báo giá",
  AGENT_REJECTED: "Đại lý đã từ chối",
  REJECTED: "Đã từ chối",
};

export default function ApprovalsPage() {
  const [requests, setRequests] = useState<TourRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | TourRequestStatus>("PENDING");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTourRequests({
        search: search || undefined,
        status: status || undefined,
      });
      setRequests(data);
    } catch (error) {
      console.error("Lỗi fetch yêu cầu tour:", error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleAction = async (id: number, action: "APPROVE" | "REJECT") => {
    const confirmMsg =
      action === "APPROVE"
        ? "Duyệt yêu cầu này? Backend sẽ chọn tối đa 3 đại lý phù hợp nhất và gửi email."
        : "Từ chối yêu cầu này?";

    if (!window.confirm(confirmMsg)) return;

    try {
      await updateTourRequestStatus(id, action === "APPROVE" ? "APPROVED" : "REJECTED");
      alert(
        action === "APPROVE"
          ? "Đã duyệt yêu cầu. Flow mail cho đại lý/khách đã được kích hoạt."
          : "Đã từ chối yêu cầu.",
      );
      void fetchData();
    } catch (error) {
      alert(tourRequestApiErrorMessage(error, "Không thể thực hiện thao tác."));
    }
  };

  const pendingCount = useMemo(
    () => requests.filter((item) => item.status === "PENDING").length,
    [requests],
  );

  return (
    <div className="approval-page">
      <div className="approval-header">
        <div>
          <span className="approval-badge">PHÊ DUYỆT YÊU CẦU TOUR</span>
          <h1>Yêu cầu thiết kế tour từ khách hàng</h1>
          <p>
            {loading
              ? "Đang tải…"
              : requests.length > 0
                ? `Có ${pendingCount} yêu cầu đang chờ admin duyệt và phân bổ tối đa 3 đại lý phù hợp.`
                : "Không có yêu cầu nào phù hợp với bộ lọc hiện tại."}
          </p>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 p-lg-4 mb-4">
        <div className="row g-3">
          <div className="col-lg-8">
            <label className="form-label small fw-bold">TÌM KIẾM</label>
            <input
              className="form-control"
              placeholder="Điểm đến, tên khách, email, ghi chú..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-lg-4">
            <label className="form-label small fw-bold">TRẠNG THÁI</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as "" | TourRequestStatus)}
            >
              <option value="">Tất cả</option>
              <option value="PENDING">Chờ duyệt</option>
              <option value="APPROVED">Đã duyệt</option>
              <option value="QUOTED">Đã gửi báo giá</option>
              <option value="AGENT_REJECTED">Đại lý từ chối</option>
              <option value="REJECTED">Đã từ chối</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <p className="text-muted px-1">Đang tải dữ liệu...</p>
      ) : requests.length > 0 ? (
        <div className="row g-4">
          {requests.map((request) => (
            <div key={request.id} className="col-12">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4">
                  <div className="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-3">
                    <div>
                      <div className="small text-uppercase text-primary fw-bold mb-2">
                        Yêu cầu #{request.id}
                      </div>
                      <h4 className="fw-bold mb-2">{request.destination}</h4>
                      <div className="text-muted small">
                        Khách: {request.user?.fullName || "Chưa cập nhật"} •{" "}
                        {request.user?.email || "Không có email"}
                      </div>
                    </div>
                    <div className="text-lg-end">
                      <span
                        className={`badge rounded-pill ${
                          request.status === "PENDING"
                            ? "text-bg-warning"
                            : request.status === "APPROVED"
                              ? "text-bg-success"
                              : request.status === "QUOTED"
                                ? "text-bg-primary"
                                : request.status === "AGENT_REJECTED"
                                  ? "text-bg-secondary"
                              : "text-bg-danger"
                        }`}
                      >
                        {statusText[request.status]}
                      </span>
                      <div className="small text-muted mt-2">
                        {new Date(request.startDate).toLocaleDateString("vi-VN")} -{" "}
                        {new Date(request.endDate).toLocaleDateString("vi-VN")}
                      </div>
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-4">
                      <div className="rounded-3 bg-light p-3 h-100">
                        <div className="small text-muted">Số lượng khách</div>
                        <div className="fw-bold">{request.people} người</div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="rounded-3 bg-light p-3 h-100">
                        <div className="small text-muted">Ngân sách dự kiến</div>
                        <div className="fw-bold">{formatVND(request.budget)}</div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="rounded-3 bg-light p-3 h-100">
                        <div className="small text-muted">Người duyệt</div>
                        <div className="fw-bold">
                          {request.approvedBy?.fullName || "Chưa duyệt"}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3 border p-3 mb-3">
                    <div className="small text-muted mb-2">Ghi chú từ khách</div>
                    <div>{request.note || "Khách chưa để lại ghi chú."}</div>
                  </div>

                  <div className="small text-muted mb-3">
                    Khi admin duyệt, backend sẽ chọn tối đa 3 đại lý phù hợp nhất dựa
                    trên đánh giá, chuyên môn tuyến điểm và phân khúc giá; sau đó gửi
                    mail cho đại lý và mail xác nhận cho khách.
                  </div>

                  {request.status === "PENDING" && (
                    <div className="d-flex flex-wrap gap-2">
                      <button
                        className="btn btn-success px-4"
                        onClick={() => void handleAction(request.id, "APPROVE")}
                      >
                        Duyệt và phân bổ đại lý
                      </button>
                      <button
                        className="btn btn-outline-danger px-4"
                        onClick={() => void handleAction(request.id, "REJECT")}
                      >
                        Từ chối
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">Không có yêu cầu tour nào.</div>
      )}
    </div>
  );
}
