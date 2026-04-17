/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import "./style.css";

interface ChartProps {
  monthlyRevenue: { month: string; revenue: number }[];
}

function formatShortVND(value: number) {
  if (value >= 1000000) return (value / 1000000).toFixed(1) + "M";
  return new Intl.NumberFormat("vi-VN").format(value);
}

function formatFullVND(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function Chart({ monthlyRevenue }: ChartProps) {
  // Tìm giá trị cao nhất để tính tỷ lệ cột
  const maxRevenue = Math.max(...monthlyRevenue.map((item) => item.revenue), 1);

  return (
    <div className="chart-container">
      <div className="chart-header d-flex justify-content-between align-items-center mb-4">
        <h6 className="fw-bold text-navy m-0">Biểu đồ doanh thu hàng tháng</h6>
        <div className="chart-legend small text-muted">
          <span className="legend-dot"></span> Doanh thu (VND)
        </div>
      </div>

      <div className="chart-main-view">
        {/* Các vạch mốc giá trị bên trái (Y-Axis) */}
        <div className="chart-y-axis">
          {[1, 0.75, 0.5, 0.25, 0].map((percent, i) => (
            <span key={i}>{formatShortVND(maxRevenue * percent)}</span>
          ))}
        </div>

        {/* Khu vực hiển thị các cột */}
        <div className="chart-bars-area">
          {monthlyRevenue.map((item, index) => {
            const heightPercent = (item.revenue / maxRevenue) * 100;

            return (
              <div key={index} className="chart-column-group">
                <div className="chart-bar-wrapper">
                  {/* Tooltip hiện lên khi hover */}
                  <div className="chart-tooltip">
                    {formatFullVND(item.revenue)}
                  </div>

                  <div
                    className="chart-bar-fill"
                    style={{
                      height: `${Math.max(heightPercent, 5)}%`,
                      transitionDelay: `${index * 0.1}s`,
                    }}
                  >
                    <div className="bar-glass-effect"></div>
                  </div>
                </div>
                <span className="chart-month-label">{item.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      {monthlyRevenue.length === 0 && (
        <div className="chart-empty">Chưa có dữ liệu thống kê</div>
      )}
    </div>
  );
}
