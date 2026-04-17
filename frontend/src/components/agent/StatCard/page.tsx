/* eslint-disable @typescript-eslint/no-explicit-any */
import "./style.css";
import "bootstrap-icons/font/bootstrap-icons.css";
export default function StatCard({ icon, color, label, value, trend }: any) {
  const colorMap: any = {
    blue: "#5b7cff",
    orange: "#f4a261",
    green: "#52b788",
    red: "#e5989b",
  };

  const activeColor = colorMap[color] || colorMap.blue;

  return (
    <div className="card stat-card border-0 shadow-sm p-3">
      <div className="d-flex align-items-center">
        {/* Box Icon */}
        <div
          className="icon-box d-flex align-items-center justify-content-center me-3"
          style={{
            backgroundColor: `${activeColor}15`, // Độ trong suốt 15%
            color: activeColor,
            width: "54px",
            height: "54px",
            borderRadius: "14px",
            fontSize: "24px",
          }}
        >
          <i className={`bi ${icon}`}></i>
        </div>

        {/* Nội dung chỉ số */}
        <div className="flex-grow-1">
          <div className="stat-label text-secondary small fw-medium mb-1">
            {label}
          </div>
          <div className="d-flex align-items-baseline justify-content-between">
            <h4 className="stat-value fw-bold mb-0 text-dark">
              {typeof value === "number" ? value.toLocaleString() : value}
            </h4>

            {trend && (
              <span
                className={`stat-trend small fw-bold ms-2 ${trend.includes("+") ? "text-success" : "text-primary"}`}
                style={{
                  backgroundColor: trend.includes("+") ? "#e6f4ea" : "#f0f2f5",
                  padding: "2px 8px",
                  borderRadius: "10px",
                  fontSize: "11px",
                }}
              >
                {trend}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
