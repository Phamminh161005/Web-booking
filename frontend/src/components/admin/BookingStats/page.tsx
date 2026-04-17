"use client";
import "./style.css";

interface BookingStatsProps {
  stats?: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    completionRate: number;
    revenueGrowth?: number; // Thêm tăng trưởng nếu có
  };
}

export default function BookingStats({ stats }: BookingStatsProps) {
  // Hàm định dạng tiền tệ rút gọn (VD: 2.45 tỷ)
  const formatMoney = (val: number = 0) => {
    if (val >= 1_000_000_000) {
      return (val / 1_000_000_000).toFixed(2) + " Tỷ đ";
    }
    return new Intl.NumberFormat("vi-VN").format(val) + " đ";
  };

  // Tính toán style cho vòng tròn tiến độ
  const progressStyle = {
    background: `conic-gradient(var(--primary-color) ${
      (stats?.completionRate || 0) * 3.6
    }deg, #f0f0f0 0deg)`,
  };

  return (
    <div className="booking-stats-container row g-3 mb-4">
      {/* Cột 1: Doanh thu hệ thống */}
      <div className="col-md-5">
        <div className="revenue-card shadow-sm h-100 p-4 text-white rounded-4 position-relative overflow-hidden">
          <p className="text-uppercase small opacity-75 fw-bold mb-1">
            Doanh thu hệ thống
          </p>
          <h2 className="fw-bold mb-2">{formatMoney(stats?.totalRevenue)}</h2>
          <div className="small mb-4">
            <i
              className={`bi ${stats?.revenueGrowth && stats.revenueGrowth < 0 ? "bi-graph-down-arrow" : "bi-graph-up-arrow"} me-1`}
            ></i>
            <span>
              {stats?.revenueGrowth ? `${stats.revenueGrowth}%` : "0%"} so với
              tháng trước
            </span>
          </div>
          <button className="btn btn-light btn-sm rounded-pill px-3 py-2 fw-bold text-primary shadow-sm">
            Xem báo cáo chi tiết
          </button>

          <div className="chart-bg-icon">
            <i className="bi bi-bar-chart-fill opacity-25"></i>
          </div>
        </div>
      </div>

      {/* Cột 2: Tổng đơn & Chờ xác nhận */}
      <div className="col-md-4">
        <div className="d-flex flex-column gap-3 h-100">
          <div className="small-stat-card shadow-sm p-3 bg-white rounded-4 d-flex align-items-center justify-content-between border border-light">
            <div>
              <p className="text-muted small mb-1">Tổng đơn hàng</p>
              <h4 className="fw-bold m-0">
                {stats?.totalOrders?.toLocaleString("vi-VN") || 0}
              </h4>
            </div>
            <div className="icon-box bg-primary-subtle rounded-3 p-2">
              <i className="bi bi-bag-check text-primary fs-4"></i>
            </div>
          </div>

          <div className="small-stat-card shadow-sm p-3 bg-white rounded-4 d-flex align-items-center justify-content-between border border-light">
            <div>
              <p className="text-muted small mb-1">Chờ xác nhận</p>
              <h4 className="fw-bold m-0 text-warning">
                {stats?.pendingOrders?.toLocaleString("vi-VN") || 0}
              </h4>
            </div>
            <div className="icon-box bg-warning-subtle rounded-3 p-2">
              <i className="bi bi-clock-history text-warning fs-4"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Cột 3: Tỷ lệ hoàn thành */}
      <div className="col-md-3">
        <div className="progress-card shadow-sm h-100 p-4 bg-white rounded-4 text-center d-flex flex-column align-items-center justify-content-center border border-light">
          <div className="circular-progress-wrapper mb-2">
            <div className="circular-progress-bar" style={progressStyle}>
              <div className="inner-circle">
                <span className="progress-value fw-bold text-primary">
                  {stats?.completionRate || 0}%
                </span>
              </div>
            </div>
          </div>
          <h6 className="fw-bold m-0">Tỷ lệ hoàn thành</h6>
          <p className="text-muted x-small m-0">Mục tiêu hệ thống: 90%</p>
        </div>
      </div>
    </div>
  );
}
