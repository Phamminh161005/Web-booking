import "./style.css";

type TourRow = {
  id: number;
  name: string;
  destination: { name: string };
  agent: { fullName: string | null };
};

interface AgencyProps {
  tours: TourRow[];
}

export default function Agency({ tours }: AgencyProps) {
  return (
    <div className="agency-box">
      <h5>Tour mới cập nhật</h5>

      {tours.map((tour) => (
        <div key={tour.id} className="agency-item">
          <span>{tour.name}</span>
          <b>{tour.destination.name}</b>
        </div>
      ))}
      {tours.length === 0 && <p className="text-muted mt-3">Chưa có tour mới.</p>}
    </div>
  );
}
