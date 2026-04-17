"use client";

import { useCallback, useEffect, useState } from "react";
import TourFilter from "@/components/admin/TourFilter/page";
import TourTable from "@/components/admin/TourTable/page";
import { getMyTours, removeTour, Tour, TourStatus } from "@/services/tourApi";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
      const res = await getMyTours({
        page: 1,
        itemsPerPage: 50,
        search: search || undefined,
        status: status || undefined,
      });
      setTours(res.data);
    } catch (error) {
      console.error(error);
      alert("Không thể tải danh sách tour.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void loadTours();
  }, [loadTours]);

  const handleEdit = (tourId: number) => {
    router.push(`/agent/tours/edit/${tourId}`);
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm("Bạn chắc chắn muốn xóa tour này?");
    if (!confirmed) return;
    try {
      await removeTour(id);
      await loadTours();
    } catch (error) {
      console.error(error);
      alert("Xóa tour thất bại.");
    }
  };

  return (
    <div className="tour-page">
      <div className="tour-header d-flex justify-content-between align-items-center">
        <div>
          <p className="tour-sub">HÀNH TRÌNH CỦA BẠN</p>
          <h2>Danh sách các tour đã tạo</h2>
        </div>

        <Link href="/agent/tours/create" className="btn btn-primary">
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
          <TourTable
            tours={tours}
            loading={loading}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </div>
      </div>
    </div>
  );
}
