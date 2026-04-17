"use client";

import { useState } from "react";
import { Button } from "react-bootstrap";
import { register } from "../../../services/authApi";
import "./style.css";

interface Props {
  close: () => void;
}

export default function RegisterModal({ close }: Props) {
  const [role, setRole] = useState<"USER" | "AGENT">("USER");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const handleRegister = async () => {
    try {
      await register({
        email,
        password,
        fullName,
        phone,
        role,
      });

      alert("Đăng ký thành công");
      close();
    } catch (err) {
      alert("Lỗi đăng ký");
    }
  };

  return (
    <div className="overlay" onClick={close}>
      <div className="login-box" onClick={(e) => e.stopPropagation()}>
        <h3 className="title">Đăng ký</h3>

        {/* Full name */}
        <div className="input-group">
          <label>Họ và tên *</label>
          <input
            placeholder="Nhập họ và tên"
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        {/* Email */}
        <div className="input-group">
          <label>Email *</label>
          <input
            type="email"
            placeholder="Nhập email"
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Phone */}
        <div className="input-group">
          <label>Số điện thoại *</label>
          <input
            placeholder="Nhập số điện thoại"
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        {/* Password */}
        <div className="input-group">
          <label>Mật khẩu *</label>
          <input
            type="password"
            placeholder="Nhập mật khẩu"
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {/* Role */}
        <div className="role-select">
          <button
            className={role === "USER" ? "role-btn active" : "role-btn"}
            onClick={() => setRole("USER")}
          >
            Khách hàng
          </button>

          <button
            className={role === "AGENT" ? "role-btn active" : "role-btn"}
            onClick={() => setRole("AGENT")}
          >
            Đơn vị tổ chức
          </button>
        </div>

        <Button className="btn-login" onClick={handleRegister}>
          ĐĂNG KÝ
        </Button>
      </div>
    </div>
  );
}
