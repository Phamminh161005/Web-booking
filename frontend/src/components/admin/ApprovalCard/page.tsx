/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { resolveUploadUrl, tourCoverPath } from "@/lib/mediaUrl";
import type { Tour } from "@/services/tourApi";
import "./style.css";

function coverSrc(tour: Tour) {
  const path = tourCoverPath(tour);
  const url = path ? resolveUploadUrl(path) : "";
  return url || "/images/default.jpg";
}

function agentLabel(tour: Tour) {
  const a = tour.agent;
  if (!a) return "—";
  return (
    a.fullName?.trim() ||
    a.email?.trim() ||
    `Đối tác #${a.id}`
  );
}

interface ApprovalCardProps {
  tour: Tour;
  onApprove: () => void;
  onReject: () => void;
}

export default function ApprovalCard({
  tour,
  onApprove,
  onReject,
}: ApprovalCardProps) {
  const start =
    tour.startDate != null
      ? new Date(tour.startDate).toLocaleDateString("vi-VN")
      : "—";

  return (
    <div className="approval-card shadow-sm border-0 rounded-4 p-4 mb-3 bg-white">
      <div className="d-flex gap-4 flex-column flex-md-row">
        <img
          src={coverSrc(tour)}
          alt=""
          className="rounded-3 shadow-sm flex-shrink-0"
          style={{ width: "200px", height: "130px", objectFit: "cover" }}
        />

        <div className="flex-grow-1">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
            <div>
              <h4 className="fw-bold text-dark mb-1">{tour.name}</h4>
              <p className="text-muted small mb-2">
                <i className="bi bi-geo-alt me-1"></i>
                {tour.destination?.name ?? "—"}
                <span className="ms-2">
                  <i className="bi bi-person me-1"></i>
                  Đối tác: {agentLabel(tour)}
                </span>
              </p>
            </div>
            <div className="text-end">
              <span className="fw-bold text-primary fs-5">
                {Number(tour.price).toLocaleString("vi-VN")}đ
              </span>
              <p className="text-muted extra-small mb-0">
                Ngày khởi hành: {start}
              </p>
            </div>
          </div>

          <div className="d-flex gap-2 mt-3 justify-content-end flex-wrap">
            <button type="button" className="btn-reject" onClick={onReject}>
              <i className="bi bi-x-lg me-2"></i> Từ chối
            </button>
            <button type="button" className="btn-approve" onClick={onApprove}>
              <i className="bi bi-check-lg me-2"></i> Duyệt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
