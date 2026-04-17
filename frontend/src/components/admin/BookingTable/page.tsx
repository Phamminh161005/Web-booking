/* eslint-disable @typescript-eslint/no-explicit-any */
export default function BookingTable({
  bookings,
  loading,
  onUpdateStatus,
}: any) {
  const data = Array.isArray(bookings) ? bookings : [];

  const getStatusConfig = (status: string) => {
    const configs: any = {
      CONFIRMED: {
        // Đổi PAID thành CONFIRMED
        label: "Đã xác nhận",
        class: "bg-success-subtle text-success border-success",
      },
      PENDING: {
        label: "Chờ xác nhận",
        class: "bg-warning-subtle text-warning border-warning",
      },
      CANCELLED: {
        label: "Đã hủy",
        class: "bg-danger-subtle text-danger border-danger",
      },
    };
    return configs[status] || { label: status, class: "bg-secondary-subtle" };
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
      <div className="table-responsive">
        <table className="table align-middle mb-0 custom-table">
          <thead className="bg-white">
            <tr className="text-muted small uppercase">
              <th className="ps-4 py-3">Mã đơn</th>
              <th>Khách hàng</th>
              <th>Tour / Nhà cung cấp</th>
              <th>Trạng thái</th>
              <th>Ngày đặt</th>
              <th>Tổng tiền</th>
              <th className="pe-4 text-end">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-5 text-muted">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-5 text-muted">
                  Không tìm thấy đơn hàng nào.
                </td>
              </tr>
            ) : (
              data.map((b: any) => (
                <tr key={b.id} className="hover-row">
                  <td className="ps-4 fw-bold text-primary">#VG-{b.id}</td>
                  <td>
                    <div className="fw-bold">
                      {b.user?.name || b.user?.email?.split("@")[0]}
                    </div>
                    <div className="x-small text-muted">{b.user?.email}</div>
                  </td>
                  <td>
                    <div
                      className="fw-medium text-truncate"
                      style={{ maxWidth: "200px" }}
                    >
                      {b.tour?.name}
                    </div>
                    <span className="badge bg-light text-dark fw-normal border">
                      {b.tour?.agent?.name || "Hệ thống"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge border px-2 py-2 rounded-pill ${getStatusConfig(b.status).class}`}
                    >
                      <i className="bi bi-dot me-1"></i>
                      {getStatusConfig(b.status).label}
                    </span>
                  </td>
                  <td>
                    <div className="small text-muted">
                      {b.bookingDate
                        ? new Date(b.bookingDate).toLocaleDateString("vi-VN")
                        : "N/A"}
                    </div>
                  </td>
                  <td className="fw-bold text-dark">
                    {new Intl.NumberFormat("vi-VN").format(b.totalPrice)} ₫
                  </td>

                  {/* PHẦN XỬ LÝ QUAN TRỌNG NHẤT */}
                  <td className="pe-4 text-end">
                    <div className="dropdown">
                      <button
                        className="btn btn-sm btn-light border dropdown-toggle shadow-sm"
                        data-bs-toggle="dropdown"
                      >
                        Xử lý
                      </button>
                      <ul className="dropdown-menu shadow-lg border-0 rounded-3">
                        <li>
                          <button
                            className="dropdown-item small py-2"
                            onClick={() => onUpdateStatus(b.id, "PAID")}
                          >
                            <i className="bi bi-check-circle me-2 text-success"></i>
                            Đã thanh toán
                          </button>
                        </li>
                        <li>
                          <button
                            className="dropdown-item small py-2"
                            onClick={() => onUpdateStatus(b.id, "COMPLETED")}
                          >
                            <i className="bi bi-flag me-2 text-info"></i>Hoàn
                            thành
                          </button>
                        </li>
                        <li>
                          <hr className="dropdown-divider" />
                        </li>
                        <li>
                          <button
                            className="dropdown-item small text-danger py-2"
                            onClick={() => onUpdateStatus(b.id, "CANCELLED")}
                          >
                            <i className="bi bi-x-circle me-2"></i>Hủy đơn
                          </button>
                        </li>
                      </ul>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
