/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Container, Card, Spinner, Button } from "react-bootstrap";
import { FaCheckCircle, FaTimesCircle, FaHome } from "react-icons/fa";
import axios from "axios";

function VnpayReturnContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resultData, setResultData] = useState<any>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        // 1. Lấy tất cả params từ URL do VNPAY trả về
        const params = Object.fromEntries(searchParams.entries());

        // 2. Gọi API Backend để xác thực (Hàm vnpayReturn trong PaymentService)
        const response = await axios.get(
          "http://localhost:5000/api/v1/payment/vnpay-return",
          {
            params,
          },
        );

        // Backend trả về code '00' nghĩa là giao dịch khớp chữ ký và thành công
        if (response.data.code === "00") {
          setIsSuccess(true);
        }
        setResultData(response.data);
      } catch (err) {
        console.error("Lỗi xác thực thanh toán:", err);
        setIsSuccess(false);
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [searchParams]);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 fw-bold">Đang xác thực giao dịch, vui lòng đợi...</p>
      </Container>
    );
  }

  return (
    <Container className="py-5 d-flex justify-content-center">
      <Card
        className="shadow-lg border-0 rounded-4 p-5 text-center"
        style={{ maxWidth: "600px" }}
      >
        {isSuccess ? (
          <div className="animate-fade-in">
            <FaCheckCircle className="text-success mb-4" size={80} />
            <h2 className="fw-bold text-navy">Thanh toán thành công!</h2>
            <p className="text-muted fs-5">
              Cảm ơn bạn! Đơn hàng đã được xác nhận. Chúng tôi sẽ liên hệ với
              bạn sớm nhất.
            </p>
            <div className="bg-light p-3 rounded-3 mb-4 text-start">
              <p className="mb-1 small">
                ● Mã giao dịch: <b>{searchParams.get("vnp_TransactionNo")}</b>
              </p>
              <p className="mb-0 small">
                ● Số tiền:{" "}
                <b>{Number(searchParams.get("vnp_Amount")) / 100} VND</b>
              </p>
            </div>
            <Button
              variant="primary"
              className="px-5 py-2 rounded-pill fw-bold"
              onClick={() => router.push("/")}
            >
              <FaHome className="me-2" /> Về trang chủ
            </Button>
          </div>
        ) : (
          <div className="animate-fade-in">
            <FaTimesCircle className="text-danger mb-4" size={80} />
            <h2 className="fw-bold text-danger">Thanh toán thất bại</h2>
            <p className="text-muted">
              Giao dịch không thành công hoặc bạn đã hủy yêu cầu. Nếu có trừ
              tiền, vui lòng liên hệ hỗ trợ.
            </p>
            <p className="small text-muted">
              Mã lỗi: {searchParams.get("vnp_ResponseCode")}
            </p>
            <div className="d-flex gap-2 justify-content-center">
              <Button
                variant="outline-secondary"
                className="px-4 rounded-pill"
                onClick={() => router.push("/")}
              >
                Về trang chủ
              </Button>
              <Button
                variant="danger"
                className="px-4 rounded-pill"
                onClick={() => router.back()}
              >
                Thử lại
              </Button>
            </div>
          </div>
        )}
      </Card>
    </Container>
  );
}

// Bọc trong Suspense là bắt buộc khi dùng useSearchParams trong Next.js App Router
export default function VnpayReturnPage() {
  return (
    <Suspense fallback={<div className="text-center p-5">Đang tải...</div>}>
      <VnpayReturnContent />
    </Suspense>
  );
}
