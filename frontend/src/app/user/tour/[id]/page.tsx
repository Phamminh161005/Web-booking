/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  FaCalendarAlt,
  FaUsers,
  FaStar,
  FaCheck,
  FaTimes,
  FaInfoCircle,
  FaUserCheck,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { ProgressBar } from "react-bootstrap"; // Import thêm ProgressBar để đồng bộ giao diện
import http from "@/services/http";
import { resolveUploadUrl, tourCoverDisplayUrl } from "@/lib/mediaUrl";
import "./style.css";

export default function DetailTourPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [tour, setTour] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    http
      .get(`/tours/${id}`)
      .then((res) => {
        const data = res.data?.data ?? res.data;
        setTour(data);
      })
      .catch((err) => console.error("Lỗi fetch tour:", err));
  }, [id]);

  if (!tour)
    return <div className="loading-screen">Đang tải hành trình...</div>;

  // =========================================================
  // LOGIC TÍNH TOÁN ĐỒNG BỘ CHÍNH XÁC
  // =========================================================
  const totalBooked =
    tour.bookings?.reduce(
      (acc: number, b: any) => acc + (Number(b.guestCount) || 0),
      0,
    ) || 0;

  const totalSlots = Number(tour.slot) || 0;
  const remainingSlots = Math.max(0, totalSlots - totalBooked);
  const isFull = remainingSlots <= 0;

  // Tỷ lệ lấp đầy cho ProgressBar
  const occupancyRate = totalSlots > 0 ? (totalBooked / totalSlots) * 100 : 0;

  return (
    <div className="detail-wrapper">
      <div className="container py-4">
        {/* IMAGE GRID */}
        <div className="tour-image-section mb-5">
          <div className="main-image-wrapper">
            <Image
              src={tourCoverDisplayUrl(tour)}
              alt={tour.name}
              fill
              className="object-fit-cover rounded-start-4"
            />
          </div>
          <div className="sub-images-wrapper">
            {tour.images?.slice(0, 3).map((img: any, index: number) => (
              <div key={img.id ?? `${index}-${img.url}`} className="sub-image-item">
                <Image
                  src={resolveUploadUrl(img.url)}
                  alt={`${tour.name} ${index}`}
                  fill
                  className={`object-fit-cover ${index === 0 ? "rounded-top-end-4" : ""} ${index === 2 ? "rounded-bottom-end-4" : ""}`}
                />
                {index === 2 && tour.images?.length > 3 && (
                  <div className="view-all-overlay">
                    +{tour.images.length - 3} ảnh nữa
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="row g-4">
          {/* LEFT CONTENT */}
          <div className="col-lg-8">
            <div className="tags mb-3">
              {tour.categories?.map((cat: any) => (
                <Badge key={cat.categoryId} color="blue">
                  {cat.category?.name?.toUpperCase()}
                </Badge>
              ))}

              {isFull ? (
                <Badge color="red">HẾT CHỖ</Badge>
              ) : (
                remainingSlots <= 3 && <Badge color="orange">SẮP HẾT CHỖ</Badge>
              )}
            </div>

            <h1 className="tour-title fw-bold mb-4">{tour.name}</h1>

            {/* QUICK INFO BAR - ĐÃ ĐỒNG BỘ TRỰC QUAN */}
            <div className="info-bar p-3 rounded-4 mb-5 border d-flex justify-content-between text-center shadow-sm bg-white">
              <div className="flex-fill">
                <span className="d-block text-muted small uppercase mb-1">
                  THỜI GIAN
                </span>
                <b className="text-navy">{tour.duration}</b>
              </div>
              <div className="flex-fill border-start">
                <span className="d-block text-muted small uppercase mb-1">
                  ĐÃ ĐẶT
                </span>
                <b className="text-success">{totalBooked} khách</b>
              </div>
              <div className="flex-fill border-start">
                <span className="d-block text-muted small uppercase mb-1">
                  CÒN TRỐNG
                </span>
                <b
                  className={
                    remainingSlots <= 3 && !isFull ? "text-danger" : "text-navy"
                  }
                >
                  {isFull ? "0" : remainingSlots} / {totalSlots} chỗ
                </b>
              </div>
              <div className="flex-fill border-start">
                <span className="d-block text-muted small uppercase mb-1">
                  ĐIỂM ĐẾN
                </span>
                <b className="text-navy">{tour.destination?.name}</b>
              </div>
            </div>

            <div className="section mb-5">
              <h4 className="fw-bold section-title mb-3">Mô tả hành trình</h4>
              <p className="text-muted leading-relaxed">{tour.description}</p>
            </div>

            {/* ITINERARY */}
            <div className="section mb-5">
              <h4 className="fw-bold section-title mb-4">
                Lịch trình chi tiết
              </h4>
              <div className="itinerary-list">
                {tour.itineraries
                  ?.sort((a: any, b: any) => a.day - b.day)
                  .map((item: any) => (
                    <div
                      key={item.id}
                      className="itinerary-item mb-4 ps-4 position-relative border-start border-2 border-primary"
                    >
                      <div className="itinerary-dot"></div>
                      <h6 className="fw-bold text-navy">
                        Ngày {item.day}: {item.title}
                      </h6>
                      <p className="text-muted small mb-0">{item.content}</p>
                    </div>
                  ))}
              </div>
            </div>

            {/* INCLUSIONS / EXCLUSIONS */}
            <div className="row mb-5">
              <div className="col-md-6 mb-3 mb-md-0">
                <div className="box-inclusion p-4 rounded-4 h-100 shadow-sm">
                  <h6 className="fw-bold mb-3">
                    <FaCheck className="me-2" /> Bao gồm
                  </h6>
                  <ul className="list-unstyled text-muted small">
                    <li className="mb-2">✓ Xe đưa đón chất lượng cao</li>
                    <li className="mb-2">
                      ✓ Các bữa ăn theo thực đơn địa phương
                    </li>
                    <li className="mb-2">✓ Hướng dẫn viên suốt tuyến</li>
                    <li className="mb-2">✓ Bảo hiểm du lịch quốc tế</li>
                  </ul>
                </div>
              </div>
              <div className="col-md-6">
                <div className="box-exclusion p-4 rounded-4 h-100 shadow-sm">
                  <h6 className="fw-bold mb-3">
                    <FaTimes className="me-2" /> Không bao gồm
                  </h6>
                  <ul className="list-unstyled text-muted small">
                    <li className="mb-2">✕ Thuế VAT (10%)</li>
                    <li className="mb-2">✕ Chi phí mua sắm cá nhân</li>
                    <li className="mb-2">✕ Tiền Tip (không bắt buộc)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR - BOOKING CARD */}
          <div className="col-lg-4">
            <div className="sticky-top" style={{ top: "100px", zIndex: 10 }}>
              <div className="booking-card p-4 rounded-4 shadow-sm border mb-4 bg-white">
                <div className="mb-4">
                  <span className="text-muted small d-block">GIÁ TOUR</span>
                  <h3 className="fw-bold text-navy">
                    {tour.price?.toLocaleString()} VND{" "}
                    <span className="small text-muted fw-normal">/ khách</span>
                  </h3>
                </div>

                <div className="booking-field p-3 border rounded-3 mb-3 d-flex align-items-center bg-light">
                  <FaCalendarAlt className="text-muted me-3" />
                  <div className="small">
                    <span className="text-muted d-block uppercase">
                      KHỞI HÀNH
                    </span>
                    <b>
                      {new Date(tour.startDate).toLocaleDateString("vi-VN")}
                    </b>
                  </div>
                </div>

                {/* TÌNH TRẠNG VÀ PROGRESS BAR ĐỒNG BỘ LIST TOUR */}
                <div className="booking-field p-3 border rounded-3 mb-4 bg-light">
                  <div className="d-flex align-items-center mb-2">
                    <FaUserCheck className="text-muted me-3" />
                    <div className="small flex-grow-1">
                      <span
                        className="text-muted d-block uppercase"
                        style={{ fontSize: "10px" }}
                      >
                        TÌNH TRẠNG
                      </span>
                      <b className={isFull ? "text-danger" : "text-success"}>
                        {isFull
                          ? "Đã nhận đủ khách"
                          : `Còn trống ${remainingSlots} chỗ`}
                      </b>
                    </div>
                  </div>

                  <ProgressBar
                    now={occupancyRate}
                    variant={
                      isFull
                        ? "secondary"
                        : remainingSlots <= 3
                          ? "danger"
                          : "primary"
                    }
                    style={{ height: "8px" }}
                    className="mb-1"
                  />
                  <div
                    className="d-flex justify-content-between"
                    style={{ fontSize: "11px" }}
                  >
                    <span className="text-muted">Đã đặt: {totalBooked}</span>
                    <span className="text-muted">Tổng: {totalSlots}</span>
                  </div>
                </div>

                <Link
                  href={isFull ? "#" : `/user/booking?tourId=${tour.id}`}
                  onClick={(e) => {
                    if (isFull) {
                      e.preventDefault();
                      alert(
                        "Tour này đã đủ số lượng thành viên. Vui lòng chọn ngày khởi hành khác!",
                      );
                    }
                  }}
                >
                  <button
                    className={`btn w-100 py-3 rounded-3 fw-bold mb-3 shadow-sm ${isFull ? "btn-secondary" : "btn-navy"}`}
                  >
                    {isFull ? "HẾT CHỖ" : "ĐẶT TOUR NGAY"}
                  </button>
                </Link>

                <p className="text-center x-small text-muted mt-2 mb-0">
                  {isFull
                    ? "Liên hệ Hotline để được tư vấn thêm"
                    : "Hủy miễn phí trước 48h khởi hành"}
                </p>
              </div>

              {/* LƯU Ý */}
              <div className="p-4 rounded-4 bg-light border shadow-sm">
                <h6 className="fw-bold mb-3 d-flex align-items-center">
                  <FaInfoCircle className="me-2 text-primary" /> Lưu ý quan
                  trọng
                </h6>
                <ul className="text-muted small ps-3 mb-0">
                  <li className="mb-2">
                    Mang theo giấy tờ tùy thân (CCCD/Hộ chiếu).
                  </li>
                  <li className="mb-2">
                    Có mặt tại điểm hẹn trước ít nhất 15 phút.
                  </li>
                  <li className="mb-2">
                    Trang phục thoải mái, phù hợp thời tiết.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper Badge component
const Badge = ({ children, color }: any) => {
  const styles: any = {
    blue: { bg: "#e7f0ff", text: "#0d6efd" },
    orange: { bg: "#fff3e0", text: "#ef6c00" },
    red: { bg: "#ffebee", text: "#d32f2f" },
  };
  return (
    <span
      className="badge me-2 px-3 py-2 rounded-pill fw-bold"
      style={{ backgroundColor: styles[color].bg, color: styles[color].text }}
    >
      {children}
    </span>
  );
};
