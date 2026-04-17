"use client";

import { useCallback, useEffect, useState } from "react";
import TourFilter from "@/components/admin/TourFilter/page";
import TourTable from "@/components/admin/TourTable/page";
import {
  getTours,
  removeTour,
  updateTourStatus,
  Tour,
  TourStatus,
} from "@/services/tourApi";
import Link from "next/link";
import { useRouter } from "next/navigation"; // Thêm router để điều hướng
import "./style.css";

export default function ToursPage() {
  const router = useRouter();
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | TourStatus>("");

  const loadTours = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getTours({
        page: 1,
        itemsPerPage: 50,
        search: search || undefined,
        status: status || undefined,
      });
      setTours(res.data);
    } catch (error) {
      console.error(error);
      // alert("Không thể tải danh sách tour.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void loadTours();
  }, [loadTours]);

  // LOGIC XÓA: Cập nhật state ngay lập tức
  const handleDelete = async (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa tour này?")) {
      try {
        await removeTour(id);

        // CÁCH 1: Xóa trực tiếp khỏi state để UI biến mất ngay lập tức
        setTours((prevTours) => prevTours.filter((tour) => tour.id !== id));

        alert("Xóa thành công!");
      } catch (error) {
        console.error(error);
        alert("Không thể xóa tour. Có thể do ràng buộc dữ liệu phía Backend!");
      }
    }
  };

  // LOGIC UPDATE: Điều hướng sang trang sửa
  const handleEdit = (id: number) => {
    router.push(`/admin/tours/edit/${id}`);
  };

  const handleStatusChange = async (id: number, next: TourStatus) => {
    await updateTourStatus(id, next);
    await loadTours();
  };

  return (
    <div className="tour-page">
      <div className="tour-header d-flex justify-content-between align-items-center">
        <div>
          <p className="tour-sub">HÀNH TRÌNH CỦA BẠN</p>
          <h2>Danh sách các tour đã tạo</h2>
        </div>

        <Link href="/admin/tours/create" className="btn btn-primary">
          + Tạo tour mới
        </Link>
      </div>

      <div className="row mt-4">
        <div className="col-md-3">
          <TourFilter
            search={search}
            status={status}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
          />
        </div>

        <div className="col-md-9">
          {/* Truyền thêm hàm onEdit vào table */}
          <TourTable
            tours={tours}
            loading={loading}
            onDelete={handleDelete}
            onEdit={handleEdit}
            showStatusEditor
            onStatusChange={handleStatusChange}
          />
        </div>
      </div>
    </div>
  );
}
