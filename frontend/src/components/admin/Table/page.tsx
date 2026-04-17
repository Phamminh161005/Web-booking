import "./style.css";

type BookingRow = {
  id: number;
  user: { fullName: string | null; email: string };
  tour: { name: string };
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  totalPrice: number;
};

interface TableProps {
  rows: BookingRow[];
}

function formatVND(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

function statusLabel(status: BookingRow["status"]) {
  if (status === "CONFIRMED") return "Thành công";
  if (status === "PENDING") return "Đang xử lý";
  return "Đã hủy";
}

function statusClass(status: BookingRow["status"]) {
  if (status === "CONFIRMED") return "text-success";
  if (status === "PENDING") return "text-primary";
  return "text-danger";
}

export default function Table({ rows }: TableProps) {
  return (
    <div className="table-box">
      <div className="table-header">
        <h5>Hoạt động mới nhất</h5>

        <button className="btn btn-primary" disabled>
          Đã đồng bộ dữ liệu
        </button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Tour</th>
            <th>Khách hàng</th>
            <th>Trạng thái</th>
            <th>Số tiền</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.tour.name}</td>
              <td>{row.user.fullName || row.user.email}</td>
              <td className={statusClass(row.status)}>{statusLabel(row.status)}</td>
              <td>{formatVND(row.totalPrice)}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={4} className="text-center text-muted">
                Chưa có hoạt động booking gần đây.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
