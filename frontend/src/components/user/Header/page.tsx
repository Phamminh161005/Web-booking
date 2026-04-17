/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Container, Navbar, Button } from "react-bootstrap";
import LoginModal from "../Auth/LoginModal";
import RegisterModal from "../Auth/RegisterModal";
import { useRouter } from "next/navigation";
import { clearSession } from "@/services/session";
// @ts-ignore
import "bootstrap-icons/font/bootstrap-icons.css";
import "./style.css";
import { usePathname } from "next/navigation";

export default function Header() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [isLogin, setIsLogin] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = localStorage.getItem("token");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (token) setIsLogin(true);
  }, []);

  return (
    <>
      {/* HEADER */}
      <div
        style={{
          position: "fixed",
          top: 20,
          left: 0,
          width: "100%",
          zIndex: 1000,
        }}
      >
        <Container>
          <Navbar
            style={{
              background: "rgba(255,255,255,0.8)",
              backdropFilter: "blur(10px)",
              borderRadius: "40px",
              padding: "10px 24px",
              maxWidth: "1100px",
              margin: "auto",
              boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* LOGO */}
            <Link href="/">
              <Image
                src="/image_tour/logo1.png"
                alt="Quest Tour"
                width={60}
                height={50}
              />
            </Link>

            {/* HOMETABS */}
            <div className="d-flex justify-content-center gap-3">
              <Link
                href="/user/destinations"
                className={`nav-text ${pathname === "/user/destinations" ? "active" : ""}`}
              >
                Điểm đến
              </Link>
              <Link
                href="/user/tours"
                className={`nav-text ${pathname === "/user/tours" ? "active" : ""}`}
              >
                Khám phá QUEST TOUR
              </Link>
              <Link
                href="/user/request-tour"
                className={`nav-text ${pathname === "/user/request-tour" ? "active" : ""}`}
              >
                Thiết kế tour cho riêng bạn
              </Link>
            </div>

            {/* AUTH */}
            <div className="d-flex gap-3 align-items-center">
              {!isLogin ? (
                <>
                  <Button
                    style={{ textDecoration: "none" }}
                    variant="link"
                    onClick={() => setShowRegister(true)}
                  >
                    Đăng ký
                  </Button>

                  <Button onClick={() => setShowLogin(true)}>Đăng nhập</Button>
                </>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
                  {/* HEART ICON */}
                  <div className="favorite-icon">
                    <i
                      className="bi bi-heart-fill"
                      style={{
                        fontSize: 22,
                        transition: "0.3s",
                      }}
                    ></i>

                    {/* tooltip */}
                    <span className="favorite-tooltip">Tour yêu thích</span>
                  </div>

                  {/* AVATAR */}
                  <Image
                    src="/image_tour/ava.jpg"
                    alt="avatar"
                    width={40}
                    height={40}
                    style={{
                      borderRadius: "50%",
                      cursor: "pointer",
                    }}
                    onClick={() => setShowMenu(!showMenu)}
                  />

                  {showMenu && (
                    <div className="user-menu">
                      <Link href="/user/profile" className="menu-item">
                        Trang cá nhân
                      </Link>

                      <Link href="/user/historybooking" className="menu-item">
                        Lịch sử đặt tour
                      </Link>

                      <div
                        className="menu-item logout"
                        onClick={() => {
                          clearSession();
                          setIsLogin(false);
                          setShowMenu(false);
                          router.replace("/");
                        }}
                      >
                        Đăng xuất
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Navbar>
        </Container>
      </div>
      {showLogin && (
        <LoginModal
          close={() => setShowLogin(false)}
          loginSuccess={() => setIsLogin(true)}
          openRegister={() => {
            setShowLogin(false);
            setShowRegister(true);
          }}
        />
      )}

      {showRegister && <RegisterModal close={() => setShowRegister(false)} />}
    </>
  );
}
