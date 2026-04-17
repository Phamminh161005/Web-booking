/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaHeart,
  FaCalendarAlt,
  FaClock,
  FaArrowRight,
  FaUserCheck,
} from "react-icons/fa";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Badge, ProgressBar, Pagination } from "react-bootstrap";
import { useTourFilter } from "@/Hooks/userTourFilter";
import TourSidebarFilter from "@/components/user/TourSidebarFilter";
import http from "@/services/http";
import { tourCoverDisplayUrl } from "@/lib/mediaUrl";

export default function ToursByDestination() {
  const params = useParams();
  const id = params.id as string;

  const [tours, setTours] = useState<any[]>([]);
  const { filters, setFilters, filteredTours, resetFilters } =
    useTourFilter(tours);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [destinationName, setDestinationName] = useState("");

  // --- QUẢN LÝ PHÂN TRANG ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("vi-VN");
  };

  useEffect(() => {
    if (!id) return;

    http
      .get(`/tours/destination/${id}`)
      .then((res) => {
        const rawData = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];
        const openTours = rawData.filter((t: any) => t.status === "OPEN");
        setTours(openTours);
        if (openTours.length > 0) {
          setDestinationName(openTours[0].destination?.name);
        }
      })
      .catch((err) => console.error(err));
  }, [id]);

  // --- LOGIC PHÂN TRANG ---
  const totalItems = filteredTours.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTours = filteredTours.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, tours]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("wishlist") || "[]");
    setWishlist(saved);
  }, []);

  const toggleWishlist = (tourId: number) => {
    let newWishlist = [...wishlist];
    if (newWishlist.includes(tourId)) {
      newWishlist = newWishlist.filter((id) => id !== tourId);
    } else {
      newWishlist.push(tourId);
    }
    setWishlist(newWishlist);
    localStorage.setItem("wishlist", JSON.stringify(newWishlist));
  };

  return (
    <div className="container mt-5 pb-5">
      <div className="row">
        {/* --- SIDEBAR --- */}
        <div className="col-md-3 mb-4">
          <div className="sticky-top" style={{ top: "20px", zIndex: 10 }}>
            <TourSidebarFilter
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
            />
          </div>
        </div>

        {/* --- LIST TOUR --- */}
        <div className="col-md-9">
          <h4 className="fw-bold mb-4 text-navy">
            Tìm thấy {totalItems} tour tại{" "}
            <span style={{ color: "#3b5ea7" }}>{destinationName}</span>
          </h4>

          {currentTours.length === 0 && (
            <div className="shadow-sm p-5 text-center bg-light rounded-4 border">
              <h5 className="fw-bold text-muted">
                Hiện chưa có tour phù hợp tại địa điểm này
              </h5>
            </div>
          )}

          {currentTours.map((tour) => {
            const totalBooked =
              tour.bookings?.reduce(
                (acc: number, b: any) => acc + b.guestCount,
                0,
              ) || 0;

            const remainingSlots = Math.max(0, (tour.slot || 0) - totalBooked);
            const occupancyRate =
              tour.slot > 0 ? (totalBooked / tour.slot) * 100 : 0;
            const isFull = remainingSlots <= 0;

            return (
              <div
                key={tour.id}
                className="card mb-4 shadow-sm border-0 rounded-4 overflow-hidden"
                style={{ minHeight: "220px", opacity: isFull ? 0.85 : 1 }}
              >
                <div className="row g-0 h-100">
                  {/* IMAGE */}
                  <div className="col-md-4">
                    <div
                      className="position-relative w-100 h-100"
                      style={{ minHeight: "220px" }}
                    >
                      <Image
                        src={tourCoverDisplayUrl(tour)}
                        alt={tour.name}
                        fill
                        style={{
                          objectFit: "cover",
                          filter: isFull ? "grayscale(40%)" : "none",
                        }}
                      />

                      {/* CATEGORY TAG ĐÃ THÊM LẠI Ở ĐÂY */}
                      <div
                        className="position-absolute top-0 start-0 m-2"
                        style={{ zIndex: 5 }}
                      >
                        {tour.categories?.[0]?.category?.name && (
                          <Badge
                            bg="warning"
                            text="dark"
                            className="px-3 py-2 shadow-sm fw-bold"
                          >
                            {tour.categories[0].category.name}
                          </Badge>
                        )}
                      </div>

                      {isFull && (
                        <div
                          className="position-absolute top-50 start-50 translate-middle w-100 text-center"
                          style={{ zIndex: 6 }}
                        >
                          <Badge
                            bg="dark"
                            className="px-3 py-2 opacity-75 fs-6"
                          >
                            HẾT CHỖ
                          </Badge>
                        </div>
                      )}

                      <FaHeart
                        onClick={() => toggleWishlist(tour.id)}
                        style={{
                          position: "absolute",
                          top: 15,
                          right: 15,
                          color: wishlist.includes(tour.id)
                            ? "#ff4757"
                            : "white",
                          fontSize: "22px",
                          cursor: "pointer",
                          zIndex: 10,
                          filter: "drop-shadow(0px 0px 3px rgba(0, 0, 0, 0.6))",
                        }}
                      />
                    </div>
                  </div>

                  {/* INFO */}
                  <div className="col-md-5 p-4 d-flex flex-column justify-content-center">
                    <h5 className="fw-bold mb-2 text-navy text-truncate-2">
                      {tour.name}
                    </h5>
                    <div className="d-flex flex-wrap gap-3 mb-2 small text-muted">
                      <span>
                        <FaCalendarAlt className="me-1 text-primary" />{" "}
                        {formatDate(tour.startDate)}
                      </span>
                      <span>
                        <FaClock className="me-1 text-primary" />{" "}
                        {tour.duration}
                      </span>
                    </div>
                    <div className="d-flex align-items-center gap-2 mb-2 small">
                      <div className="text-muted">
                        <FaUserCheck className="me-1 text-success" />
                        Đã đặt:{" "}
                        <span className="fw-bold text-dark">{totalBooked}</span>
                      </div>
                      <div className="vr"></div>
                      <span
                        className={`fw-bold ${remainingSlots <= 3 ? "text-danger" : "text-success"}`}
                      >
                        {isFull
                          ? "Đã nhận đủ khách"
                          : `Còn ${remainingSlots} chỗ`}
                      </span>
                    </div>
                    <div style={{ width: "100%" }}>
                      <ProgressBar
                        now={occupancyRate}
                        variant={
                          isFull
                            ? "secondary"
                            : remainingSlots <= 3
                              ? "danger"
                              : "primary"
                        }
                        style={{ height: "6px" }}
                        className="mb-1"
                      />
                      {remainingSlots <= 3 && remainingSlots > 0 && (
                        <small
                          className="text-danger fw-bold"
                          style={{ fontSize: "10px" }}
                        >
                          🔥 Sắp hết chỗ - Đặt ngay kẻo lỡ
                        </small>
                      )}
                    </div>
                  </div>

                  {/* PRICE & ACTION */}
                  <div className="col-md-3 d-flex flex-column justify-content-center align-items-center bg-light border-start p-3 text-center">
                    <div className="text-muted small mb-1">Giá từ</div>
                    <h4
                      className={`fw-bold mb-3 ${isFull ? "text-secondary" : "text-danger"}`}
                    >
                      {tour.price?.toLocaleString()} đ
                    </h4>
                    <Link href={`/user/tour/${tour.id}`} className="w-100">
                      <button
                        className={`btn ${isFull ? "btn-secondary" : "btn-primary"} btn-sm w-100 rounded-pill fw-bold shadow-sm`}
                      >
                        Chi tiết <FaArrowRight className="ms-1" size={12} />
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}

          {/* --- PHÂN TRANG --- */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center mt-5">
              <Pagination className="custom-pagination">
                <Pagination.Prev
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                />
                {[...Array(totalPages)].map((_, i) => (
                  <Pagination.Item
                    key={i + 1}
                    active={i + 1 === currentPage}
                    onClick={() => handlePageChange(i + 1)}
                  >
                    {i + 1}
                  </Pagination.Item>
                ))}
                <Pagination.Next
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                />
              </Pagination>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .text-truncate-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .text-navy {
          color: #002d5b;
        }
        :global(.custom-pagination .page-item.active .page-link) {
          background-color: #002d5b !important;
          border-color: #002d5b !important;
          color: white !important;
        }
        :global(.custom-pagination .page-link) {
          color: #002d5b;
          border-radius: 8px;
          margin: 0 3px;
        }
      `}</style>
    </div>
  );
}
