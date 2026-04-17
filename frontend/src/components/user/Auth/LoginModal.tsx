"use client";

import { useState } from "react";
import { Button } from "react-bootstrap";
import { useRouter } from "next/navigation";
import { login } from "../../../services/authApi";
import { setSession } from "@/services/session";
import "./style.css";

interface Props {
  close: () => void;
  loginSuccess: () => void;
  openRegister: () => void;
}

export default function LoginModal({
  close,
  loginSuccess,
  openRegister,
}: Props) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await login({ email, password });

      const token = res.data.accessToken;
      const user = res.data.user;

      setSession(token, user);

      alert("Đăng nhập thành công");

      loginSuccess();
      close();

      // redirect theo role
      if (user.role === "ADMIN") {
        router.push("/admin");
      } else if (user.role === "AGENT") {
        router.push("/agent");
      } else {
        router.push("/");
      }
    } catch (err) {
      console.error(err);
      alert("Email hoặc mật khẩu không đúng");
    }
  };

  return (
    <div className="overlay" onClick={close}>
      <div className="login-box" onClick={(e) => e.stopPropagation()}>
        <h3 className="title">Đăng nhập</h3>

        {/* Email */}
        <div className="input-group">
          <label>Email *</label>
          <input
            placeholder="Nhập email"
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Password */}
        <div className="input-group">
          <label>Mật khẩu *</label>
          <div className="password-wrapper">
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <p className="register">
          Chưa là thành viên?
          <span onClick={openRegister}> Đăng ký ngay</span>
        </p>

        <Button className="btn-login" onClick={handleLogin}>
          ĐĂNG NHẬP
        </Button>
      </div>
    </div>
  );
}
