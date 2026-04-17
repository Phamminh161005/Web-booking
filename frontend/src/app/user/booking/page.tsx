/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Form } from "react-bootstrap";
import {
  FaCheckCircle,
  FaCreditCard,
  FaUserAlt,
  FaArrowRight,
  FaInfoCircle,
} from "react-icons/fa";
import "./style.css";
import axios from "axios";
import { tourCoverDisplayUrl } from "@/lib/mediaUrl";

export default function BookingPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tourId = searchParams.get("tourId");

  // --- QUẢN LÝ BƯỚC (STEP) ---
  const [step, setStep] = useState(1);
  const [bookingResult, setBookingResult] = useState<any>(null);

  const [tour, setTour] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    adults: 1,
    children: 0,
    note: "",
  });

  // Fetch dữ liệu Tour (Backend đã include bookings bên trong hàm findOne)
  useEffect(() => {
    if (!tourId) return;

    fetch(`http://localhost:5000/api/v1/tours/${tourId}`)
      .then((res) => res.json())
      .then((data) => {
        // Lấy đúng object tour từ response
        setTour(data.data || data);
      })
      .catch((err) => console.error("Lỗi fetch tour:", err));
  }, [tourId]);

  if (!tour)
    return (
      <div className="p-5 text-center fw-bold">
        Đang tải dữ liệu hành trình...
      </div>
    );

  // --- LOGIC TÍNH TOÁN ĐỒNG BỘ ---
  const totalGuest = form.adults + form.children;

  // Tính tổng số khách đã đặt dựa trên mảng bookings có sẵn trong tour
  const totalBooked =
    tour.bookings?.reduce(
      (sum: number, b: any) => sum + (Number(b.guestCount) || 0),
      0,
    ) || 0;

  // Số chỗ còn trống thực tế
  const remainingSlot = Math.max(0, (Number(tour.slot) || 0) - totalBooked);

  // Giả định giá trẻ em bằng 70% giá người lớn
  const priceAdult = form.adults * tour.price;
  const priceChildren = form.children * tour.price * 0.7;
  const totalPrice = priceAdult + priceChildren;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN").format(Math.round(price)) + "đ";

  // --- BƯỚC 1: GỬI YÊU CẦU ĐẶT TOUR ---
  const goToPayment = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Vui lòng đăng nhập để tiếp tục đặt tour!");
      router.push("/login");
      return;
    }
    if (!form.fullName || !form.phone || !form.email) {
      alert("Vui lòng điền đầy đủ thông tin liên hệ!");
      return;
    }

    // Kiểm tra số khách đặt so với số chỗ còn lại
    if (totalGuest > remainingSlot) {
      alert(
        `Rất tiếc, tour chỉ còn ${remainingSlot} chỗ trống. Vui lòng điều chỉnh số lượng khách.`,
      );
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/v1/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tourId: tour.id,
          guestCount: totalGuest,
          adults: form.adults,
          children: form.children,
          totalPrice: totalPrice,
          tripDate: tour.startDate,
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          address: form.address,
          note: form.note,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setBookingResult(data);
        setStep(2);
      } else {
        alert(data.message || "Không thể khởi tạo đơn hàng.");
      }
    } catch (err) {
      alert("Lỗi kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const orderId = bookingResult?.id || bookingResult?.data?.id;

      if (!orderId) {
        alert("Không tìm thấy mã đơn hàng!");
        return;
      }

      const response = await axios.post(
        `http://localhost:5000/api/v1/payment/create-url`,
        { bookingId: Number(orderId) },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data?.paymentUrl) {
        window.location.href = response.data.paymentUrl;
      }
    } catch (err: any) {
      console.error("Payment Error:", err.response?.data);
      alert(err.response?.data?.message || "Thanh toán thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="booking-page py-5 bg-light min-vh-100">
      <Container>
        <div className="d-flex justify-content-center align-items-center mb-5">
          <div className={`step-dot ${step >= 1 ? "active" : ""}`}>1</div>
          <div className={`step-line ${step >= 2 ? "active" : ""}`}></div>
          <div className={`step-dot ${step >= 2 ? "active" : ""}`}>2</div>
          <div className={`step-line ${step >= 3 ? "active" : ""}`}></div>
          <div className={`step-dot ${step >= 3 ? "active" : ""}`}>3</div>
        </div>

        <Row>
          <Col md={8}>
            {step === 1 && (
              <div className="animate-fade-in">
                <h2 className="fw-bold text-navy mb-2">
                  Yêu cầu đặt hành trình
                </h2>
                <p className="text-muted mb-4">
                  Vui lòng kiểm tra kỹ thông tin trước khi tiếp tục.
                </p>

                <div className="card-box shadow-sm p-4 bg-white rounded-4 border-0">
                  <h5 className="section-title mb-4 border-start border-primary border-4 ps-3 fw-bold">
                    Thông tin liên hệ
                  </h5>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Label className="small fw-bold">
                        Họ và tên *
                      </Form.Label>
                      <Form.Control
                        className="input-custom"
                        placeholder="Nhập họ tên"
                        value={form.fullName}
                        onChange={(e) =>
                          setForm({ ...form, fullName: e.target.value })
                        }
                      />
                    </Col>
                    <Col md={6}>
                      <Form.Label className="small fw-bold">
                        Số điện thoại *
                      </Form.Label>
                      <Form.Control
                        className="input-custom"
                        placeholder="Nhập số điện thoại"
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                      />
                    </Col>
                    <Col md={12}>
                      <Form.Label className="small fw-bold">
                        Email nhận vé *
                      </Form.Label>
                      <Form.Control
                        className="input-custom"
                        placeholder="example@gmail.com"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                      />
                    </Col>
                  </Row>

                  <h5 className="section-title mt-5 mb-4 border-start border-primary border-4 ps-3 fw-bold">
                    Số lượng hành khách
                  </h5>
                  <div className="guest-selector border rounded-3 p-3 mb-3 d-flex justify-content-between align-items-center">
                    <div>
                      <b className="d-block">Người lớn</b>
                      <small className="text-muted">Từ 12 tuổi trở lên</small>
                    </div>
                    <div className="counter-ui d-flex align-items-center">
                      <button
                        className="btn-counter"
                        onClick={() =>
                          setForm({
                            ...form,
                            adults: Math.max(0, form.adults - 1),
                          })
                        }
                      >
                        -
                      </button>
                      <span className="mx-3 fw-bold fs-5">{form.adults}</span>
                      <button
                        className="btn-counter"
                        onClick={() =>
                          setForm({ ...form, adults: form.adults + 1 })
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="guest-selector border rounded-3 p-3 mb-4 d-flex justify-content-between align-items-center">
                    <div>
                      <b className="d-block">Trẻ em</b>
                      <small className="text-muted">
                        Từ 2 - 11 tuổi (70% giá)
                      </small>
                    </div>
                    <div className="counter-ui d-flex align-items-center">
                      <button
                        className="btn-counter"
                        onClick={() =>
                          setForm({
                            ...form,
                            children: Math.max(0, form.children - 1),
                          })
                        }
                      >
                        -
                      </button>
                      <span className="mx-3 fw-bold fs-5">{form.children}</span>
                      <button
                        className="btn-counter"
                        onClick={() =>
                          setForm({ ...form, children: form.children + 1 })
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <h5 className="section-title mt-5 mb-4 border-start border-primary border-4 ps-3 fw-bold">
                    Ghi chú
                  </h5>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Yêu cầu về ăn uống, chỗ ở..."
                    className="mb-4"
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                  />

                  <button
                    className="btn-submit-booking w-100 py-3 fw-bold rounded-pill shadow-sm"
                    onClick={goToPayment}
                    disabled={loading}
                  >
                    {loading ? "Đang xử lý..." : "Tiếp tục thanh toán"}{" "}
                    <FaArrowRight className="ms-2" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-fade-in text-center card-box shadow-sm p-5 bg-white rounded-4 border-0">
                <FaCreditCard className="text-primary mb-4" size={60} />
                <h2 className="fw-bold text-navy mb-4">
                  Phương thức thanh toán
                </h2>
                <div
                  className="payment-list mb-4 text-start mx-auto"
                  style={{ maxWidth: "400px" }}
                >
                  <div className="payment-item border p-3 rounded-4 mb-3 d-flex align-items-center active-pay">
                    <Form.Check
                      type="radio"
                      id="vnpay"
                      name="pay"
                      defaultChecked
                    />
                    <label htmlFor="vnpay" className="ms-3 fw-bold">
                      Thanh toán qua VNPay (ATM/QR)
                    </label>
                  </div>
                </div>
                <button
                  className="btn-submit-booking w-100 py-3 fw-bold rounded-pill mb-3"
                  onClick={handlePayment}
                  disabled={loading}
                >
                  {loading
                    ? "Đang kết nối..."
                    : `Thanh toán ${formatPrice(totalPrice)}`}
                </button>
                <button
                  className="btn btn-link text-decoration-none text-muted"
                  onClick={() => setStep(1)}
                >
                  Quay lại chỉnh sửa
                </button>
              </div>
            )}

            {step === 3 && (
              <div className="animate-fade-in text-center card-box shadow-sm p-5 bg-white rounded-4 border-0">
                <FaCheckCircle className="text-success mb-4" size={80} />
                <h2 className="fw-bold text-navy mb-2">Đặt tour thành công!</h2>
                <p className="text-muted fs-5">
                  Mã đơn hàng:{" "}
                  <span className="text-primary fw-bold">
                    #{bookingResult?.id}
                  </span>
                </p>
                <button
                  className="btn btn-navy px-5 py-2 rounded-pill fw-bold"
                  onClick={() => router.push("/")}
                >
                  Quay về trang chủ
                </button>
              </div>
            )}
          </Col>

          <Col md={4}>
            <div className="sticky-top" style={{ top: "100px" }}>
              <Card className="summary-card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="position-relative">
                  <Card.Img
                    variant="top"
                    src={tourCoverDisplayUrl(tour)}
                    style={{ height: "180px", objectFit: "cover" }}
                  />
                  <div className="img-overlay-text p-2">
                    <BadgeTour text={tour.duration} />
                  </div>
                </div>
                <Card.Body className="p-4">
                  <h5 className="fw-bold text-navy mb-3 line-clamp-2">
                    {tour.name}
                  </h5>
                  <div className="d-flex justify-content-between mb-2 small text-muted">
                    <span>
                      <FaInfoCircle className="me-1" /> Trạng thái chỗ
                    </span>
                    <span
                      className={
                        remainingSlot <= 3
                          ? "text-danger fw-bold"
                          : "text-success fw-bold"
                      }
                    >
                      {remainingSlot > 0
                        ? `Còn ${remainingSlot} chỗ`
                        : "Hết chỗ"}
                    </span>
                  </div>
                  <hr />
                  <div className="price-row d-flex justify-content-between mb-2 small">
                    <span>Người lớn (x{form.adults})</span>
                    <span className="fw-bold">{formatPrice(priceAdult)}</span>
                  </div>
                  {form.children > 0 && (
                    <div className="price-row d-flex justify-content-between mb-2 small">
                      <span>Trẻ em (x{form.children})</span>
                      <span className="fw-bold text-primary">
                        {formatPrice(priceChildren)}
                      </span>
                    </div>
                  )}
                  <div className="total-box d-flex justify-content-between align-items-center mt-4 p-3 bg-light rounded-3">
                    <span className="fw-bold">TỔNG TIỀN</span>
                    <h3 className="text-danger fw-bold mb-0 fs-4">
                      {formatPrice(totalPrice)}
                    </h3>
                  </div>
                </Card.Body>
              </Card>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

const BadgeTour = ({ text }: { text: string }) => (
  <span className="badge bg-warning text-dark px-3 py-2 rounded-pill fw-bold shadow-sm">
    {text}
  </span>
);
