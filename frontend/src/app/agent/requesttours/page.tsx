/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState, useCallback } from "react";
import {
  getTourRequests,
  respondTourRequestAsAgent,
  TourRequestItem,
  TourRequestStatus,
  tourRequestApiErrorMessage,
} from "@/services/tourRequestApi";
import "./style.css";
import { Button, Form, Modal } from "react-bootstrap";

function formatVND(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export default function RequestTours() {
  const [requests, setRequests] = useState<TourRequestItem[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | TourRequestStatus>("APPROVED");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [quoteTarget, setQuoteTarget] = useState<TourRequestItem | null>(null);
  const [quotePrice, setQuotePrice] = useState("");
  const [quoteItinerary, setQuoteItinerary] = useState("");
  const [rejectNote, setRejectNote] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTourRequests({
        search: search || undefined,
        status: status || undefined,
      });
      setRequests(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const featured = requests[0];
  const list = requests.slice(1);

  const submitQuote = async () => {
    if (!quoteTarget) return;
    if (!quotePrice || Number(quotePrice) < 0) {
      alert("Vui lòng nhập giá báo hợp lệ.");
      return;
    }
    if (!quoteItinerary.trim()) {
      alert("Vui lòng nhập lịch trình dự kiến.");
      return;
    }

    try {
      setProcessingId(quoteTarget.id);
      const result = await respondTourRequestAsAgent(quoteTarget.id, {
        action: "QUOTE",
        price: Number(quotePrice),
        itinerary: quoteItinerary.trim(),
      });
      alert(result.message || "Đã gửi báo giá cho khách.");
      setQuoteTarget(null);
      setQuotePrice("");
      setQuoteItinerary("");
      await loadRequests();
    } catch (error) {
      alert(tourRequestApiErrorMessage(error, "Gửi báo giá thất bại."));
    } finally {
      setProcessingId(null);
    }
  };

  const rejectRequest = async (requestId: number) => {
    try {
      setProcessingId(requestId);
      const result = await respondTourRequestAsAgent(requestId, {
        action: "REJECT",
        note: rejectNote.trim() || undefined,
      });
      alert(result.message || "Đã gửi email từ chối cho khách.");
      setRejectNote("");
      await loadRequests();
    } catch (error) {
      alert(tourRequestApiErrorMessage(error, "Từ chối yêu cầu thất bại."));
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="request-page container py-5">
      <div className="d-flex justify-content-between align-items-start mb-5">
        <div className="header-text">
          <h1 className="fw-bold display-5 mb-3">
            Yêu cầu đã được <span className="text-primary">phân bổ cho bạn.</span>
          </h1>
          <p className="text-muted lead">
            Agent chỉ xử lý các yêu cầu đã được admin duyệt. Backend sẽ chọn tối đa
            3 đại lý phù hợp nhất theo đánh giá, chuyên môn và phân khúc giá, đồng
            thời gửi email thông báo để bạn lên báo giá.
          </p>
        </div>
        <div className="d-flex flex-column gap-2" style={{ minWidth: 280 }}>
          <input
            className="form-control"
            placeholder="Tìm theo điểm đến hoặc ghi chú"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value as "" | TourRequestStatus)}
          >
            <option value="APPROVED">Đã duyệt</option>
            <option value="">Tất cả</option>
            <option value="PENDING">Chờ duyệt</option>
            <option value="REJECTED">Đã từ chối</option>
          </select>
        </div>
      </div>

      <div className="row g-5">
        <div className="col-lg-8">
          {featured ? (
            <div className="featured-card d-flex gap-4 p-0 border-0">
              <div className="featured-image-wrapper">
                <img
                  src="https://images.unsplash.com/photo-1528127269322-539801943592"
                  alt={featured.destination}
                  className="featured-img rounded-4"
                />
              </div>

              <div className="featured-content py-2">
                <div className="d-flex align-items-center mb-2">
                  <i className="bi bi-geo-alt text-primary me-2"></i>
                  <h2 className="fw-bold h3 mb-0">{featured.destination}</h2>
                  <span className="badge bg-orange-light text-orange ms-3 small">
                    {featured.status === "APPROVED"
                      ? "ĐÃ ĐƯỢC ADMIN DUYỆT"
                      : featured.status}
                  </span>
                </div>

                <div className="info-grid my-4">
                  <div className="info-item">
                    <small className="text-muted d-block text-uppercase small fw-bold">
                      Ngân sách dự kiến
                    </small>
                    <span className="h5 fw-bold">{formatVND(featured.budget)}</span>
                  </div>
                  <div className="info-item">
                    <small className="text-muted d-block text-uppercase small fw-bold">
                      Thời gian dự kiến
                    </small>
                    <span className="h5 fw-bold">
                      {new Date(featured.startDate).toLocaleDateString("vi-VN")} -{" "}
                      {new Date(featured.endDate).toLocaleDateString("vi-VN")}
                    </span>
                  </div>
                  <div className="info-item">
                    <small className="text-muted d-block text-uppercase small fw-bold">
                      Số khách
                    </small>
                    <span className="h5 fw-bold">{featured.people} người</span>
                  </div>
                  <div className="info-item">
                    <small className="text-muted d-block text-uppercase small fw-bold">
                      Người duyệt
                    </small>
                    <span className="h5 fw-bold">
                      {featured.approvedBy?.fullName || "Admin Quest Tour"}
                    </span>
                  </div>
                </div>

                <p className="request-note text-secondary mb-5 fs-5 italic">
                  "
                  {featured.note ||
                    "Chúng tôi muốn một trải nghiệm du thuyền riêng tư, không đi theo các tuyến đường đông đúc..."}
                  "
                </p>

                <div className="rounded-4 border p-3 bg-light">
                  <div className="fw-bold mb-2">Flow xử lý cho đại lý</div>
                  <div className="small text-muted">
                    Bạn có thể gửi báo giá + lịch trình để hệ thống mail xác nhận tới
                    khách ngay lập tức, hoặc gửi mail từ chối xử lý request này.
                  </div>
                </div>
                <div className="d-flex gap-2 mt-3">
                  <Button onClick={() => setQuoteTarget(featured)}>
                    Gửi báo giá & lịch trình
                  </Button>
                  <Button
                    variant="outline-secondary"
                    disabled={processingId === featured.id}
                    onClick={() => void rejectRequest(featured.id)}
                  >
                    Từ chối request
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-5">
              {loading
                ? "Đang tải danh sách yêu cầu..."
                : "Chưa có yêu cầu nào được phân bổ cho bạn."}
            </div>
          )}
        </div>

        <div className="col-lg-4">
          <div className="side-list d-flex flex-column gap-5">
            {list.map((item) => (
              <div key={item.id} className="side-item border-0">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="small fw-bold text-uppercase text-primary">
                    <i className="bi bi-envelope-check me-1"></i> REQUEST #{item.id}
                  </span>
                  <small className="text-muted">{item.status}</small>
                </div>

                <h4 className="fw-bold mb-3">{item.destination}</h4>

                <div className="side-details small mb-4">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Ngân sách:</span>
                    <span className="fw-bold">{formatVND(item.budget)}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Khách:</span>
                    <span className="fw-bold">{item.people} người</span>
                  </div>
                </div>

                <p className="text-muted small mb-4 line-clamp-2">
                  {item.note || "Khách chưa để lại ghi chú chi tiết."}
                </p>

                <button
                  className="btn btn-light-blue w-100 rounded-pill py-2 fw-bold border-0"
                  disabled={processingId === item.id}
                  onClick={() => setQuoteTarget(item)}
                >
                  Gửi báo giá & lịch trình
                </button>
                <button
                  className="btn btn-outline-secondary w-100 rounded-pill py-2 fw-bold mt-2"
                  disabled={processingId === item.id}
                  onClick={() => void rejectRequest(item.id)}
                >
                  Từ chối request
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal show={!!quoteTarget} onHide={() => setQuoteTarget(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            Báo giá yêu cầu #{quoteTarget?.id} - {quoteTarget?.destination}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Giá báo (VND)</Form.Label>
            <Form.Control
              type="number"
              min={0}
              value={quotePrice}
              onChange={(e) => setQuotePrice(e.target.value)}
              placeholder="Ví dụ: 25000000"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Lịch trình dự kiến</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              value={quoteItinerary}
              onChange={(e) => setQuoteItinerary(e.target.value)}
              placeholder="Ngày 1: ... Ngày 2: ..."
            />
          </Form.Group>
          <Form.Group>
            <Form.Label>Lý do từ chối (tuỳ chọn)</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="Điền nếu cần khi bấm Từ chối request"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setQuoteTarget(null)}>
            Hủy
          </Button>
          <Button
            variant="secondary"
            disabled={!quoteTarget || processingId === quoteTarget.id}
            onClick={() => quoteTarget && void rejectRequest(quoteTarget.id)}
          >
            Từ chối request
          </Button>
          <Button
            disabled={!quoteTarget || processingId === quoteTarget.id}
            onClick={() => void submitQuote()}
          >
            Gửi báo giá
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
