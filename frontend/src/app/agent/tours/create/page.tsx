import TourForm from "@/components/admin/TourForm/page";
import "./style.css";

export default function CreateTour() {
  return (
    <div className="create-container">
      <div className="create-header">
        <h1>Tạo Hành Trình Mới</h1>

        <p>
          Thiết kế một trải nghiệm du lịch độc đáo và truyền cảm hứng cho khách
          hàng.
        </p>
      </div>

      <TourForm backPath="/agent/tours" isAdmin={false} />
    </div>
  );
}
