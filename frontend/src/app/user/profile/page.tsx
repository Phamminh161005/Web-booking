/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  ListGroup,
} from "react-bootstrap";
import {
  FaUser,
  FaLock,
  FaShieldAlt,
  FaCalendarAlt,
  FaChevronRight,
  FaUsers,
} from "react-icons/fa";
import { useRouter } from "next/navigation";
import "./style.css";

export default function ProfilePage() {
  const [userData, setUserData] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const headers = { Authorization: `Bearer ${token}` };

        // Gọi đồng thời 3 API: Thông tin cá nhân, Tour hệ thống, và Tour thiết kế riêng
        const [profileRes, bookingRes, requestRes] = await Promise.all([
          fetch("http://localhost:5000/api/v1/users/profile", { headers }),
          fetch("http://localhost:5000/api/v1/booking/my", { headers }),
          fetch("http://localhost:5000/api/v1/tour-requests/my", { headers }),
        ]);

        const profileData = await profileRes.json();
        const bookingData = await bookingRes.json();
        const requestData = await requestRes.json();

        setUserData(profileData);

        // Gộp dữ liệu và đánh dấu loại hình để xử lý hiển thị
        const combined = [
          ...(Array.isArray(bookingData) ? bookingData : []).map((b: any) => ({
            ...b,
            isRequest: false,
          })),
          ...(Array.isArray(requestData) ? requestData : []).map((r: any) => ({
            ...r,
            isRequest: true,
          })),
        ];

        // Sắp xếp theo ngày tạo mới nhất (createdAt)
        combined.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );

        setBookings(combined);
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu:", error);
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
    return <div className="text-center mt-5">Đang tải thông tin...</div>;
  if (!userData)
    return (
      <div className="text-center mt-5">Vui lòng đăng nhập để xem hồ sơ.</div>
    );

  return (
    <div className="profile-wrapper bg-light min-vh-100 pb-5">
      {/* 1. HEADER SECTION */}
      <div className="profile-header position-relative mb-5">
        <div className="cover-photo"></div>
        <Container>
          <div className="d-flex align-items-end profile-info-bar">
            <div className="avatar-wrapper position-relative">
              <img
                src={
                  userData.avatar
                    ? `http://localhost:5000${userData.avatar}`
                    : "/image_tour/ava.jpg"
                }
                alt="avatar"
                className="profile-avatar border border-4 border-white rounded-circle shadow-sm"
              />
              <button className="btn-edit-avatar shadow">
                <i className="bi bi-pencil-fill"></i>
              </button>
            </div>
            <div className="ms-4 mb-2 flex-grow-1">
              <h2 className="fw-bold m-0 text-dark">{userData.fullName}</h2>
              <p className="text-muted m-0 small fw-medium">
                Khám phá viên hạng {userData.membershipTier || "Thành viên"} •
                Gia nhập {new Date(userData.createdAt).getFullYear()}
              </p>
            </div>
            <div className="mb-3">
              <Button variant="primary" className="rounded-pill px-4 fw-bold">
                Chỉnh sửa hồ sơ
              </Button>
            </div>
          </div>
        </Container>
      </div>

      <Container>
        <Row className="g-4">
          {/* 2. SIDEBAR */}
          <Col lg={4}>
            <Card className="border-0 shadow-sm rounded-4 p-3 mb-4">
              <h5 className="fw-bold mb-4 d-flex align-items-center text-primary">
                <FaUser className="me-2 small" /> Thông tin cơ bản
              </h5>
              <div className="mb-3">
                <label className="text-muted x-small text-uppercase fw-bold">
                  Họ và tên
                </label>
                <div className="fw-bold border-bottom pb-2">
                  {userData.fullName}
                </div>
              </div>
              <div className="mb-3">
                <label className="text-muted x-small text-uppercase fw-bold">
                  Email
                </label>
                <div className="fw-bold border-bottom pb-2">
                  {userData.email}
                </div>
              </div>
              <div className="mb-3">
                <label className="text-muted x-small text-uppercase fw-bold">
                  Số điện thoại
                </label>
                <div className="fw-bold border-bottom pb-2">
                  {userData.phone || "Chưa cập nhật"}
                </div>
              </div>
            </Card>

            <Card className="border-0 shadow-sm rounded-4 p-3">
              <h5 className="fw-bold mb-4 d-flex align-items-center text-primary">
                <FaShieldAlt className="me-2 small" /> Bảo mật
              </h5>
              <ListGroup variant="flush">
                <ListGroup.Item
                  action
                  className="d-flex justify-content-between align-items-center px-0 py-3 border-bottom"
                >
                  <div className="d-flex align-items-center text-dark">
                    <FaLock className="me-3 text-muted" />
                    <span>Thay đổi mật khẩu</span>
                  </div>
                  <FaChevronRight className="text-muted small" />
                </ListGroup.Item>
                <ListGroup.Item
                  action
                  className="d-flex justify-content-between align-items-center px-0 py-3 border-0"
                >
                  <div className="d-flex align-items-center text-dark">
                    <FaShieldAlt className="me-3 text-muted" />
                    <span>Xác thực 2 yếu tố</span>
                  </div>
                  <Badge bg="light" text="dark" className="border">
                    BẬT
                  </Badge>
                </ListGroup.Item>
              </ListGroup>
            </Card>
          </Col>

          {/* 3. CONTENT AREA */}
          <Col lg={8}>
            <Card className="border-0 shadow-sm rounded-4 p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h4 className="fw-bold m-0 text-dark">Hành trình của bạn</h4>
                  <p className="text-muted small m-0">
                    Lịch sử đặt tour và yêu cầu thiết kế
                  </p>
                </div>
                <Button
                  variant="link"
                  className="text-decoration-none fw-bold small text-primary"
                >
                  Xem tất cả
                </Button>
              </div>

              {bookings.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  Bạn chưa có chuyến đi nào.
                </div>
              ) : (
                bookings.map((item) => (
                  <div
                    key={`${item.isRequest ? "req" : "book"}-${item.id}`}
                    className="booking-item d-flex align-items-center p-3 mb-3 rounded-4 bg-white border"
                  >
                    <img
                      src={
                        !item.isRequest && item.tour?.image
                          ? `http://localhost:5000${item.tour.image}`
                          : "/image_tour/design.jpg"
                      }
                      alt="tour"
                      className="booking-img rounded-3 me-3"
                      style={{
                        width: "85px",
                        height: "85px",
                        objectFit: "cover",
                      }}
                    />

                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start">
                        <h6
                          className="fw-bold m-0 text-truncate text-dark"
                          style={{ maxWidth: "250px" }}
                        >
                          {item.isRequest
                            ? `Yêu cầu đi: ${item.destination}`
                            : item.tour?.name || "Tour thiết kế riêng"}
                        </h6>
                        <Badge
                          bg={
                            item.status === "CONFIRMED" ||
                            item.status === "APPROVED"
                              ? "success"
                              : "warning"
                          }
                          text="white"
                          className="small border-0 shadow-sm"
                        >
                          {item.status === "PENDING" ? "ĐANG CHỜ" : item.status}
                        </Badge>
                      </div>

                      <div className="d-flex align-items-center mt-1">
                        <Badge
                          bg={item.isRequest ? "info" : "secondary"}
                          className="me-2 fw-normal"
                          style={{ fontSize: "10px" }}
                        >
                          {item.isRequest ? "Thiết kế riêng" : "Tour hệ thống"}
                        </Badge>
                        <p className="text-muted small m-0">
                          <FaCalendarAlt className="me-1" />
                          {new Date(
                            item.tripDate || item.startDate,
                          ).toLocaleDateString("vi-VN")}
                        </p>
                      </div>

                      <p className="text-muted x-small m-0 mt-1">
                        <FaUsers className="me-1" /> Số lượng:{" "}
                        <strong>{item.guestCount || item.people} người</strong>
                      </p>

                      <div className="d-flex justify-content-between align-items-center mt-2">
                        <span className="fw-bold text-primary fs-5">
                          {formatVND(item.totalPrice || item.budget)}
                        </span>
                        <Button
                          variant="link"
                          className="text-decoration-none p-0 fw-bold small text-muted"
                          onClick={() =>
                            router.push(
                              item.isRequest
                                ? `/user/request/${item.id}`
                                : `/user/booking/${item.id}`,
                            )
                          }
                        >
                          {item.isRequest ? "CHI TIẾT YÊU CẦU →" : "XEM VÉ →"}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
