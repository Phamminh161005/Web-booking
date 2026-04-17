import "./style.css";

interface DestinationItem {
  name: string;
  bookings: number;
}

interface MapProps {
  destinations: DestinationItem[];
}

export default function Map({ destinations }: MapProps) {
  const total = destinations.reduce((sum, item) => sum + item.bookings, 0);

  return (
    <div className="map-box">
      <h5>Địa điểm phổ biến</h5>

      {destinations.map((item) => {
        const percent = total > 0 ? Math.round((item.bookings / total) * 100) : 0;
        return (
          <div key={item.name} className="region">
            <span>{item.name}</span>
            <span>{percent}%</span>
          </div>
        );
      })}
      {destinations.length === 0 && (
        <p className="text-muted mt-3">Chưa có dữ liệu điểm đến.</p>
      )}
    </div>
  );
}
