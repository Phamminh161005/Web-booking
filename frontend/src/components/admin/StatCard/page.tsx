import "./style.css";

type Props = {
  title: string;
  value: string;
  percent?: string;
};

export default function StatCard({ title, value, percent }: Props) {
  return (
    <div className="col-md-3">
      <div className="stat-card">
        <div className="percent">{percent || "-"}</div>

        <p className="title">{title}</p>

        <h4 className="value">{value}</h4>
      </div>
    </div>
  );
}
