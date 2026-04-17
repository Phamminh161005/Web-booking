"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "./admin.css";

import StatCard from "@/components/admin/StatCard/page";
import Table from "@/components/admin/Table/page";
import Agency from "@/components/admin/Agency/page";
import Chart from "@/components/admin/Chart/page";
import Map from "@/components/admin/Map/page";
import { AdminOverview, getAdminOverview } from "@/services/dashboardApi";
import { clearSession } from "@/services/session";

function formatVND(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function AdminDashboard() {
  const router = useRouter();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const data = await getAdminOverview();
        setOverview(data);
      } catch (error: unknown) {
        console.error(error);
        const status =
          typeof error === "object" &&
          error !== null &&
          "response" in error &&
          typeof error.response === "object" &&
          error.response !== null &&
          "status" in error.response
            ? Number(error.response.status)
            : 0;

        if (status === 401) {
          clearSession();
          alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
          router.replace("/");
          return;
        }

        alert("Không thể tải dữ liệu bảng điều khiển.");
      } finally {
        setLoading(false);
      }
    };

    void loadOverview();
  }, [router]);

  if (loading) {
    return <div className="admin-dashboard">Đang tải bảng điều khiển...</div>;
  }

  if (!overview) {
    return <div className="admin-dashboard">Không có dữ liệu dashboard.</div>;
  }

  const confirmedBookings =
    overview.bookingStatusCounts.find((item) => item.status === "CONFIRMED")
      ?._count._all || 0;
  const pendingBookings =
    overview.bookingStatusCounts.find((item) => item.status === "PENDING")
      ?._count._all || 0;

  return (
    <div className="admin-dashboard">
      <div className="row stat-row">
        <StatCard
          title="Tổng doanh thu"
          value={formatVND(overview.totalRevenue)}
          percent={`${overview.totalBookings} booking`}
        />

        <StatCard
          title="Người dùng hệ thống"
          value={overview.totalUsers.toLocaleString("vi-VN")}
          percent={`${overview.totalAgents} đại lý`}
        />

        <StatCard
          title="Tour đang quản lý"
          value={overview.totalTours.toLocaleString("vi-VN")}
          percent={`${pendingBookings} booking chờ`}
        />

        <StatCard
          title="Booking hoàn tất"
          value={confirmedBookings.toLocaleString("vi-VN")}
          percent={`Tổng ${overview.totalBookings}`}
        />
      </div>

      <div className="row mt-4">
        <div className="col-md-8">
          <Chart monthlyRevenue={overview.monthlyRevenue} />
        </div>

        <div className="col-md-4">
          <Agency tours={overview.recentTours} />
        </div>
      </div>

      <div className="row mt-4">
        <div className="col-md-4">
          <Map destinations={overview.topDestinations} />
        </div>

        <div className="col-md-8">
          <Table rows={overview.recentBookings} />
        </div>
      </div>
    </div>
  );
}
