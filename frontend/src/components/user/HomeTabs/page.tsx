"use client";

import { Container, Row, Col } from "react-bootstrap";
import { FaSearch, FaMagic, FaStar, FaFire, FaBoxOpen } from "react-icons/fa";
import { useState } from "react";
import { useRouter } from "next/navigation";
import "./style.css";

export default function HomeTabs() {
  const router = useRouter();

  // Quản lý Tab đang chọn: explore | private | new | combo | review
  const [activeTab, setActiveTab] = useState("explore");

  // State cho form tìm kiếm
  const [keyword, setKeyword] = useState("");
  const [date, setDate] = useState("");
  const [price, setPrice] = useState("");

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (keyword) params.append("keyword", keyword);
    if (date) params.append("date", date);
    if (price) params.append("price", price);

    // Chuyển hướng sang trang danh sách tour kèm filter
    router.push(`/user/tours?${params.toString()}`);
  };

  return (
    <div className="home-search-wrapper">
      <Container>
        <div className="home-search-box shadow-lg border-0 rounded-4">
          {/* --- TABS NAVIGATION --- */}
          <div className="tabs-header justify-content-center d-flex border-bottom bg-light">
            <div
              className={`tab-item ${activeTab === "explore" ? "active" : ""}`}
              onClick={() => setActiveTab("explore")}
            >
              Khám phá tour
            </div>
            <div
              className={`tab-item ${activeTab === "private" ? "active" : ""}`}
              onClick={() => setActiveTab("private")}
            >
              Thiết kế tour riêng
            </div>
            <div
              className={`tab-item ${activeTab === "new" ? "active" : ""}`}
              onClick={() => setActiveTab("new")}
            >
              Trải nghiệm mới <BadgeNew />
            </div>
            <div
              className={`tab-item ${activeTab === "combo" ? "active" : ""}`}
              onClick={() => setActiveTab("combo")}
            >
              Combo tiết kiệm
            </div>
            <div
              className={`tab-item ${activeTab === "review" ? "active" : ""}`}
              onClick={() => setActiveTab("review")}
            >
              Đánh giá
            </div>
          </div>

          {/* --- TABS CONTENT --- */}
          <div className="tabs-content p-4">
            {/* 1. TAB: KHÁM PHÁ TOUR (LOGIC LỌC) */}
            {activeTab === "explore" && (
              <div className="search-bar-ui d-flex align-items-center gap-3 animate-up">
                <div className="search-field flex-grow-1">
                  <label className="fw-bold x-small text-muted">
                    BẠN MUỐN ĐI ĐÂU?
                  </label>
                  <input
                    type="text"
                    placeholder="Địa điểm, tên tour..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </div>
                <div className="vr"></div>
                <div className="search-field" style={{ width: "180px" }}>
                  <label className="fw-bold x-small text-muted">NGÀY ĐI</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="vr"></div>
                <div className="search-field" style={{ width: "200px" }}>
                  <label className="fw-bold x-small text-muted">
                    NGÂN SÁCH
                  </label>
                  <select
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  >
                    <option value="">Chọn mức giá</option>
                    <option value="duoi5">Dưới 5 triệu</option>
                    <option value="5-10">5 - 10 triệu</option>
                    <option value="10-20">10 - 20 triệu</option>
                    <option value="tren20">Trên 20 triệu</option>
                  </select>
                </div>
                <button className="btn-search-main" onClick={handleSearch}>
                  <FaSearch className="me-2" /> Tìm kiếm
                </button>
              </div>
            )}

            {/* 2. TAB: TOUR RIÊNG */}
            {activeTab === "private" && (
              <div className="d-flex justify-content-between align-items-center animate-up py-2">
                <div>
                  <h4 className="fw-bold text-navy mb-1">
                    <FaMagic className="text-warning me-2" /> Tự thiết kế hành
                    trình
                  </h4>
                  <p className="text-muted m-0">
                    Gửi yêu cầu để nhận lịch trình cá nhân hóa từ chuyên gia
                    trong 24h.
                  </p>
                </div>
                <button
                  className="btn btn-primary rounded-pill px-4"
                  onClick={() => router.push("/user/request-tour")}
                >
                  Bắt đầu thiết kế
                </button>
              </div>
            )}

            {/* 3. TAB: TRẢI NGHIỆM MỚI */}
            {activeTab === "new" && (
              <div className="d-flex justify-content-between align-items-center animate-up py-2">
                <div>
                  <h4 className="fw-bold text-navy mb-1">
                    <FaFire className="text-danger me-2" /> Xu hướng du lịch
                    2026
                  </h4>
                  <p className="text-muted m-0">
                    Khám phá những điểm đến hoang sơ và trải nghiệm chưa từng
                    có.
                  </p>
                </div>
                <button
                  className="btn btn-outline-primary rounded-pill px-4"
                  onClick={() => router.push("/user/tours?status=NEW")}
                >
                  Xem danh sách
                </button>
              </div>
            )}

            {/* 4. TAB: COMBO */}
            {activeTab === "combo" && (
              <div className="d-flex justify-content-between align-items-center animate-up py-2">
                <div>
                  <h4 className="fw-bold text-navy mb-1">
                    <FaBoxOpen className="text-success me-2" /> Combo Vé máy bay
                    + Khách sạn
                  </h4>
                  <p className="text-muted m-0">
                    Tiết kiệm đến 25% khi đặt trọn gói dịch vụ.
                  </p>
                </div>
                <button className="btn btn-success rounded-pill px-4">
                  Tìm Combo
                </button>
              </div>
            )}

            {/* 5. TAB: ĐÁNH GIÁ */}
            {activeTab === "review" && (
              <div className="d-flex justify-content-between align-items-center animate-up py-2">
                <div>
                  <h4 className="fw-bold text-navy mb-1">
                    <FaStar className="text-warning me-2" /> Cộng đồng chia sẻ
                  </h4>
                  <p className="text-muted m-0">
                    Xem hơn 10,000+ đánh giá thực tế từ những người đi trước.
                  </p>
                </div>
                <button className="btn btn-dark rounded-pill px-4">
                  Xem Review
                </button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}

// Sub-components nhỏ
const BadgeNew = () => (
  <span
    className="badge bg-danger rounded-pill ms-1"
    style={{ fontSize: "9px" }}
  >
    NEW
  </span>
);
