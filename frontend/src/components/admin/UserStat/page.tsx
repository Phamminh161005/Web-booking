/* eslint-disable @typescript-eslint/no-explicit-any */
import "./style.css";
export default function UserStats({ stats }: any) {
  const displayData = [
    {
      title: "TỔNG THÀNH VIÊN",
      value: stats.total,
      icon: "👤",
      sub: "Tổng user hiện có",
    },
    {
      title: "ĐẠI LÝ (AGENT)",
      value: stats.agents,
      icon: "🎧",
      sub: "Nhà cung cấp tour",
    },
    {
      title: "ĐANG HOẠT ĐỘNG",
      value: stats.active,
      icon: "🟢",
      sub: "Tài khoản khả dụng",
    },
    {
      title: "BỊ KHÓA",
      value: stats.blocked,
      icon: "🚫",
      sub: "Vi phạm quy định",
    },
  ];

  return (
    <div className="user-stats">
      {displayData.map((item, i) => (
        <div className="stat-card-v2" key={i}>
          <div className="stat-header">
            <span>{item.title}</span>
            <div className="icon">{item.icon}</div>
          </div>
          <h2>{item.value?.toLocaleString()}</h2>
          <p className="sub">{item.sub}</p>
        </div>
      ))}
    </div>
  );
}
