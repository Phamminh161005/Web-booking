/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Badge, Nav } from "react-bootstrap";
import {
  FaCalendarAlt,
  FaUsers,
  FaQrcode,
  FaCompass,
  FaAward,
  FaPlus,
  FaArrowRight,
} from "react-icons/fa";
import { useRouter } from "next/navigation";
import "./style.css";

export default function HistoryBookingPage() {
  const [userData, setUserData] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]); // Tour hệ thống
  const [customRequests, setCustomRequests] = useState<any[]>([]); // Tour yêu cầu
  const [loading, setLoading] = useState(true);

  // 🔥 Thêm state để quản lý Tab đang chọn
  const [activeTab, setActiveTab] = useState<string>("bookings");

  const router = useRouter();

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const headers = { Authorization: `Bearer ${token}` };

        const [profileRes, bookingRes, requestRes] = await Promise.all([
          fetch("http://localhost:5000/api/v1/users/profile", { headers }),
          fetch("http://localhost:5000/api/v1/booking/my", { headers }),
          fetch("http://localhost:5000/api/v1/tour-requests/my", { headers }),
        ]);

        setUserData(await profileRes.json());
        setBookings(await bookingRes.json());
        setCustomRequests(await requestRes.json());
      } catch (error) {
        console.error("Lỗi fetch dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const formatVND = (value: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value || 0);
  };

  if (loading)
    return <div className="text-center mt-5">Đang tải hành trình...</div>;

  return (
    <Container className="py-5 bg-white">
      {/* TIÊU ĐỀ */}
      <div className="mb-4">
        <h1 className="display-5 fw-bold text-navy">Hành trình của tôi</h1>
        <p className="text-muted">
          Quản lý các chuyến đi sắp tới và theo dõi trạng thái các yêu cầu thiết
          kế riêng.
        </p>
      </div>

      {/* TABS ĐIỀU HƯỚNG */}
      <Nav
        variant="pills"
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k || "bookings")}
        className="custom-pills mb-5"
      >
        <Nav.Item>
          <Nav.Link eventKey="bookings" className="px-4 py-2 border shadow-sm">
            Chuyến đi của tôi
          </Nav.Link>
        </Nav.Item>
        <Nav.Item className="ms-2">
          <Nav.Link eventKey="requests" className="px-4 py-2 border shadow-sm">
            Yêu cầu thiết kế riêng
          </Nav.Link>
        </Nav.Item>
      </Nav>

      <Row className="g-5">
        {/* CỘT TRÁI: HIỂN THỊ NỘI DUNG THEO TAB */}
        <Col lg={8}>
          {/* --- TRƯỜNG HỢP TAB CHUYẾN ĐI (BOOKINGS) --- */}
          {activeTab === "bookings" && (
            <>
              {bookings.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  Bạn chưa có chuyến đi nào.
                </div>
              ) : (
                bookings.map((item) => (
                  <Card
                    key={item.id}
                    className="border-0 shadow-sm mb-4 rounded-4 overflow-hidden booking-card-horizontal"
                  >
                    <Row className="g-0">
                      <Col md={4} className="position-relative">
                        <img
                          src={
                            item.tour?.image
                              ? `http://localhost:5000${item.tour.image}`
                              : "/images/default.jpg"
                          }
                          alt="tour"
                          className="h-100 w-100 object-fit-cover"
                        />
                        <Badge
                          bg={
                            item.status === "CONFIRMED" ? "primary" : "warning"
                          }
                          className="position-absolute top-0 start-0 m-3 text-uppercase"
                        >
                          {item.status === "CONFIRMED"
                            ? "Đã xác nhận"
                            : "Chờ xử lý"}
                        </Badge>
                      </Col>
                      <Col md={8}>
                        <Card.Body className="p-4">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <h4 className="fw-bold text-navy m-0">
                              {item.tour?.name}
                            </h4>
                            <h4 className="fw-bold text-navy m-0">
                              {formatVND(item.totalPrice)}
                            </h4>
                          </div>
                          <div className="text-muted small mb-3">
                            <FaCalendarAlt className="me-2" />{" "}
                            {new Date(item.tripDate).toLocaleDateString(
                              "vi-VN",
                            )}
                            <FaUsers className="ms-3 me-2" /> {item.guestCount}{" "}
                            Người lớn
                          </div>
                          <div className="d-flex justify-content-between align-items-center mt-4">
                            <div
                              className="text-primary small fw-bold"
                              style={{ cursor: "pointer" }}
                            >
                              <FaQrcode className="me-2" /> Vé điện tử
                            </div>
                            <Button
                              variant="dark"
                              className="rounded-pill px-4"
                              onClick={() =>
                                router.push(`/user/booking/${item.id}`)
                              }
                            >
                              Chi tiết
                            </Button>
                          </div>
                        </Card.Body>
                      </Col>
                    </Row>
                  </Card>
                ))
              )}
            </>
          )}

          {/* --- TRƯỜNG HỢP TAB YÊU CẦU THIẾT KẾ (REQUESTS) --- */}
          {activeTab === "requests" && (
            <Row className="g-4">
              {customRequests.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  Bạn chưa có yêu cầu thiết kế nào.
                </div>
              ) : (
                customRequests.map((req) => (
                  <Col md={12} key={req.id}>
                    <Card className="border-0 shadow-sm rounded-4 p-4 border-start border-4 border-warning">
                      <div className="d-flex justify-content-between mb-3">
                        <Badge
                          bg="warning"
                          text="dark"
                          className="px-3 py-2 rounded-pill small fw-bold"
                        >
                          {req.status === "PENDING"
                            ? "ĐANG CHỜ PHẢN HỒI"
                            : req.status}
                        </Badge>
                        <span className="text-muted x-small">
                          Ngày tạo:{" "}
                          {new Date(
                            req.createdAt || Date.now(),
                          ).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                      <h4 className="fw-bold text-navy">{req.destination}</h4>
                      <p className="text-muted small mb-3">
                        {req.note ||
                          "Đang tập trung vào các yêu cầu cao cấp và hoạt động trải nghiệm địa phương."}
                      </p>
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="fw-bold text-primary">
                          Ngân sách: {formatVND(req.budget)}
                        </div>
                        <Button
                          variant="outline-dark"
                          size="sm"
                          className="rounded-pill px-4"
                          onClick={() =>
                            router.push(`/user/tour-request/${req.id}`)
                          }
                        >
                          Xem chi tiết <FaArrowRight className="ms-2" />
                        </Button>
                      </div>
                    </Card>
                  </Col>
                ))
              )}
            </Row>
          )}
        </Col>

        {/* CỘT PHẢI: INSIGHTS & CTA (Giữ nguyên) */}
        <Col lg={4}>
          <Card
            className="border-0 rounded-4 p-4 mb-4"
            style={{ backgroundColor: "#E3F2FD" }}
          >
            <h6 className="text-primary fw-bold mb-4 italic">
              Quest tour - Hành trình khám phá thế giới theo cách của bạn
            </h6>
            <div className="d-flex align-items-center mb-4">
              <div className="bg-white p-3 rounded-circle me-3 shadow-sm text-primary">
                <FaCompass />
              </div>
              <div>
                <div className="x-small text-muted text-uppercase fw-bold">
                  Tổng chuyến đi
                </div>
                <div className="fw-bold h5 m-0">{bookings.length} Điểm đến</div>
              </div>
            </div>
            <div className="d-flex align-items-center">
              <div className="bg-white p-3 rounded-circle me-3 shadow-sm text-primary">
                <FaAward />
              </div>
              <div>
                <div className="x-small text-muted text-uppercase fw-bold">
                  Hạng thành viên
                </div>
                <div className="fw-bold h5 m-0 text-navy">
                  {userData?.membershipTier || "Gold Explorer"}
                </div>
              </div>
            </div>
          </Card>

          <Card
            className="border-2 border-dashed rounded-4 p-4 text-center bg-white shadow-sm"
            style={{ borderStyle: "dashed" }}
          >
            <div className="text-warning h2 mb-3">
              <FaPlus />
            </div>
            <h5 className="fw-bold">Bạn muốn chuyến đi riêng?</h5>
            <p className="text-muted small">
              Chuyên gia của chúng tôi sẽ thiết kế hành trình độc bản chỉ dành
              cho bạn.
            </p>
            <Button
              variant="warning"
              className="w-100 rounded-pill py-2 mt-2 fw-bold"
              onClick={() => router.push("/user/request-tour")}
            >
              Tạo yêu cầu ngay
            </Button>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
