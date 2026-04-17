/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import Link from "next/link";
import {
  FaHeart,
  FaCalendarAlt,
  FaClock,
  FaUsers,
  FaUserCheck, // Icon cho người đã đặt
} from "react-icons/fa";
import http from "@/services/http";
import { tourCoverDisplayUrl } from "@/lib/mediaUrl";

export default function FeaturedTours() {
  const [tours, setTours] = useState<any[]>([]);

  useEffect(() => {
    http
      .get("/tours", { params: { page: 1, itemsPerPage: 50 } })
      .then((res) => {
        const rows = res.data?.data ?? res.data;
        const list = Array.isArray(rows) ? rows : [];
        const featured = list
          .filter((tour: any) => tour.status === "OPEN")
          .slice(0, 3);
        setTours(featured);
      })
      .catch((err) => console.error(err));
  }, []);
  // Thêm hàm này bên trong FeaturedTours
  const handleBookingClick = (e: React.MouseEvent, remainingSlots: number) => {
    if (remainingSlots <= 0) {
      e.preventDefault(); // Chặn không cho Link chuyển trang
      alert(
        "Xin lỗi, tour này đã đủ số lượng thành viên. Vui lòng chọn tour khác nhé!",
      );
    }
  };

  return (
    <div
      style={{
        background: "#b9d4f3",
        marginTop: "60px",
        padding: "50px 0",
      }}
    >
      <Container>
        <h3 className="text-center mb-5 fw-bold">Tour nổi bật</h3>

        <Row>
          {tours.map((tour) => {
            // TÍNH TOÁN SỐ CHỖ
            // Giả sử tour.bookings là mảng các đơn đặt hàng, mỗi đơn có guestCount
            const totalBooked =
              tour.bookings?.reduce(
                (sum: number, b: any) => sum + b.guestCount,
                0,
              ) || 0;

            // Số chỗ còn lại = Tổng slot ban đầu - Đã đặt
            const remainingSlots = (tour.slot || 0) - totalBooked;

            return (
              <Col md={4} key={tour.id} className="mb-4">
                <Card
                  style={{
                    borderRadius: "20px",
                    overflow: "hidden",
                    border: "none",
                    boxShadow: "0 5px 20px rgba(0,0,0,0.1)",
                  }}
                >
                  <div style={{ position: "relative" }}>
                    <Card.Img
                      src={tourCoverDisplayUrl(tour)}
                      height={220}
                      style={{ objectFit: "cover" }}
                    />
                    <FaHeart
                      style={{
                        position: "absolute",
                        top: 15,
                        left: 15,
                        color: "white",
                        fontSize: "24px",
                        filter: "drop-shadow(0 0 2px rgba(0,0,0,0.5))",
                      }}
                    />
                  </div>

                  <Card.Body>
                    <Card.Title style={{ fontWeight: "bold" }}>
                      {tour.name}
                    </Card.Title>

                    <p className="small text-muted mb-2">
                      <FaCalendarAlt className="me-1" /> Khởi hành:{" "}
                      {new Date(tour.startDate).toLocaleDateString("vi-VN")}
                    </p>

                    <div className="d-flex justify-content-between mb-3 small">
                      <span>
                        <FaClock className="me-1" /> {tour.duration}
                      </span>
                      <span>
                        <FaUserCheck className="me-1 text-success" /> Đã đặt:{" "}
                        <b>{totalBooked}</b>
                      </span>
                    </div>

                    <div className="p-2 rounded-3 bg-light d-flex justify-content-between align-items-center mb-3">
                      <span className="small fw-bold text-secondary text-uppercase">
                        Số chỗ còn
                      </span>
                      <span
                        className={`fw-bold ${remainingSlots <= 5 ? "text-danger" : "text-primary"}`}
                      >
                        <FaUsers className="me-1" />{" "}
                        {remainingSlots > 0 ? remainingSlots : "Hết chỗ"}
                      </span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <div
                        style={{
                          color: "#d32f2f",
                          fontSize: "22px",
                          fontWeight: "bold",
                        }}
                      >
                        {tour.price?.toLocaleString()} đ
                      </div>

                      <Link
                        href={`/user/booking?tourId=${tour.id}`}
                        onClick={(e) => handleBookingClick(e, remainingSlots)} // Bắt sự kiện click tại đây
                      >
                        <Button
                          variant={remainingSlots > 0 ? "danger" : "secondary"}
                          style={{
                            borderRadius: "10px",
                            padding: "8px 18px",
                            fontWeight: "600",
                            opacity: remainingSlots > 0 ? 1 : 0.7, // Làm mờ nhẹ nếu hết chỗ
                          }}
                        >
                          {remainingSlots > 0 ? "Đặt ngay" : "Hết chỗ"}
                        </Button>
                      </Link>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Container>
    </div>
  );
}
