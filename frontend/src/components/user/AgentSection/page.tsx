"use client";

import { Container, Button } from "react-bootstrap";
import { useRouter } from "next/navigation";
import { useState } from "react";
import "./style.css";
import RegisterModal from "../Auth/RegisterModal";

export default function BecomeAgentSection() {
  const router = useRouter();
  const [showRegister, setShowRegister] = useState(false);
  return (
    <div
      style={{
        padding: "60px 0",
        textAlign: "center",
        background: "#0a2968",
        color: "white",
      }}
    >
      <Container>
        <h2>Trở thành đối tác của Quest Tour!</h2>

        <p style={{ marginTop: "10px", marginBottom: "20px" }}>
          Tạo thu nhập từ việc giới thiệu tour du lịch và xây dựng cộng đồng du
          lịch của bạn.
        </p>

        <Button
          className="agent-btn"
          size="lg"
          onClick={() => setShowRegister(true)}
        >
          Bắt đầu ngay
        </Button>
      </Container>
      {showRegister && <RegisterModal close={() => setShowRegister(false)} />}
    </div>
  );
}
