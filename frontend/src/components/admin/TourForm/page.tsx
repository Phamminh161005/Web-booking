/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import {
  Category,
  createTour,
  Destination,
  getCategories,
  updateTour,
  getDestinations,
} from "@/services/tourApi";
import { useRouter } from "next/navigation";
import {
  FaCloudUploadAlt,
  FaPlus,
  FaTrash,
  FaInfoCircle,
  FaTimes,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaTag,
} from "react-icons/fa";
import {
  resolveUploadUrl,
  uploadPathFromDisplayUrl,
  toYmdLocal,
  addDaysLocal,
} from "@/lib/mediaUrl";
import "./style.css";

interface TourFormProps {
  backPath: string;
  initialData?: any;
  isEdit?: boolean;
  /** Admin: tour mở ngay; Agent: chờ duyệt (backend cũng áp dụng) */
  isAdmin?: boolean;
}

export default function TourForm({
  backPath,
  initialData,
  isEdit = false,
  isAdmin = false,
}: TourFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);

  const [itineraries, setItineraries] = useState(
    initialData?.itineraries?.length > 0
      ? initialData.itineraries
      : [{ day: 1, title: "", content: "" }],
  );

  const [form, setForm] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    destinationId: initialData?.destinationId || "",
    categoryId: initialData?.categories?.[0]?.category?.id || "",
    price:
      initialData?.price != null && initialData.price !== ""
        ? String(Math.round(Number(initialData.price)))
        : "",
    slot: initialData?.slot || "",
    startDate: initialData?.startDate
      ? toYmdLocal(new Date(initialData.startDate))
      : "",
    duration: initialData?.duration || "",
    status: (initialData?.status as string) || "OPEN",
  });

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>(() =>
    initialData?.images?.length
      ? initialData.images
          .map((img: { url?: string }) =>
            img.url ? resolveUploadUrl(img.url) : "",
          )
          .filter((u: string): u is string => Boolean(u))
      : [],
  );

  const minStartDate = toYmdLocal(addDaysLocal(new Date(), 30));

  const priceDisplay =
    form.price === ""
      ? ""
      : new Intl.NumberFormat("vi-VN").format(Number(form.price) || 0);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [categoryData, destinationData] = await Promise.all([
          getCategories(),
          getDestinations(),
        ]);
        setCategories(categoryData);
        setDestinations(destinationData);
      } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
      }
    };
    void loadOptions();
  }, []);

  const addDay = () =>
    setItineraries([
      ...itineraries,
      { day: itineraries.length + 1, title: "", content: "" },
    ]);

  const removeDay = (index: number) => {
    const newIti = itineraries
      .filter((_: any, i: number) => i !== index)
      .map((item: any, i: number) => ({ ...item, day: i + 1 }));
    setItineraries(newIti);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...filesArray]);
      const newPreviews = filesArray.map((file) => URL.createObjectURL(file));
      setPreviews((prev) => [...prev, ...newPreviews]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.destinationId || !form.categoryId || !form.price) {
      alert("Vui lòng điền các trường có dấu (*)");
      return;
    }

    const priceNum = Number(form.price);
    if (Number.isNaN(priceNum) || priceNum < 1_000) {
      alert("Giá VNĐ không hợp lệ (tối thiểu 1.000đ).");
      return;
    }

    if (!form.startDate) {
      alert("Vui lòng chọn ngày khởi hành.");
      return;
    }
    if (form.startDate < minStartDate) {
      alert(
        `Ngày khởi hành phải cách hôm nay ít nhất 30 ngày (từ ${minStartDate} trở đi).`,
      );
      return;
    }

    if (!isEdit && selectedFiles.length === 0) {
      alert("Vui lòng chọn ít nhất một ảnh cho tour.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("destinationId", form.destinationId.toString());
      formData.append("price", String(priceNum));
      formData.append("slot", form.slot.toString());
      formData.append("startDate", form.startDate);
      formData.append("duration", form.duration);
      if (isEdit) {
        if (isAdmin) {
          formData.append("status", form.status);
        } else {
          formData.append("status", "PENDING");
        }
      }

      formData.append("categoryIds", JSON.stringify([Number(form.categoryId)]));
      formData.append("itineraries", JSON.stringify(itineraries));

      if (isEdit) {
        const existingImages = previews
          .filter((url) => !url.startsWith("blob:"))
          .map((url) => uploadPathFromDisplayUrl(url))
          .filter(Boolean);
        formData.append("images", JSON.stringify(existingImages));
      }

      selectedFiles.forEach((file) => {
        formData.append("images", file);
      });

      if (isEdit) {
        await updateTour(initialData.id, formData);
        alert(
          isAdmin
            ? "Cập nhật tour thành công."
            : "Yêu cầu cập nhật đã được gửi! Vui lòng chờ phê duyệt.",
        );
      } else {
        await createTour(formData);
        alert(
          isAdmin
            ? "Tạo tour thành công! Tour đang mở và hiển thị công khai."
            : "Tạo tour thành công! Tour đang chờ admin duyệt.",
        );
      }
      router.push(backPath);
    } catch (error: any) {
      alert("Lỗi: " + (error.response?.data?.message || "Không xác định"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      className="tour-form-container container-fluid py-4"
      onSubmit={handleSubmit}
    >
      <div className="row g-4">
        {/* CỘT TRÁI: NỘI DUNG CHÍNH */}
        <div className="col-lg-8">
          <div className="form-card shadow-sm border-0 mb-4 p-4 bg-white rounded-4">
            <h5 className="fw-bold mb-4 d-flex align-items-center">
              <span className="step-number me-2">1</span> Thông tin cơ bản
            </h5>
            <div className="mb-4">
              <label className="form-label fw-semibold text-secondary small">
                TÊN HÀNH TRÌNH *
              </label>
              <input
                className="form-control custom-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="VD: Khám phá kỳ quan Vịnh Hạ Long 2 ngày 1 đêm"
              />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold text-secondary small">
                MÔ TẢ CHI TIẾT
              </label>
              <textarea
                className="form-control custom-input"
                rows={5}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Nhập giới thiệu hấp dẫn về chuyến đi..."
              />
            </div>
          </div>

          <div className="form-card shadow-sm border-0 mb-4 p-4 bg-white rounded-4">
            <h5 className="fw-bold mb-4 d-flex align-items-center">
              <span className="step-number me-2">2</span> Hình ảnh & Media
            </h5>
            <div className="upload-wrapper border-dashed rounded-4 p-5 text-center bg-light position-relative">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                id="file-input"
                hidden
              />
              <label
                htmlFor="file-input"
                className="btn btn-upload rounded-pill px-4 shadow-sm"
              >
                <FaCloudUploadAlt className="me-2" /> Chọn ảnh tải lên
              </label>
              <p className="text-muted small mt-3 mb-0">
                Hỗ trợ JPG, PNG (Tối đa 10 ảnh)
              </p>
            </div>

            <div className="preview-grid mt-4">
              {previews.map((url, i) => (
                <div
                  key={i}
                  className="preview-item rounded-3 shadow-sm overflow-hidden"
                >
                  <img
                    src={url}
                    alt="preview"
                    className="w-100 h-100 object-fit-cover"
                  />
                  <button
                    type="button"
                    className="btn-remove-preview"
                    onClick={() => {
                      // Xóa preview
                      const newPreviews = previews.filter(
                        (_, idx) => idx !== i,
                      );
                      setPreviews(newPreviews);

                      // Nếu ảnh xóa là ảnh mới chọn (blob:), phải xóa cả trong selectedFiles
                      if (url.startsWith("blob:")) {
                        // Tính toán index trong selectedFiles (vì selectedFiles chỉ chứa ảnh mới)
                        const blobPreviewsBefore = previews
                          .slice(0, i)
                          .filter((p) => p.startsWith("blob:")).length;
                        setSelectedFiles(
                          selectedFiles.filter(
                            (_, idx) => idx !== blobPreviewsBefore,
                          ),
                        );
                      }
                    }}
                  >
                    <FaTimes size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="form-card shadow-sm border-0 p-4 bg-white rounded-4">
            <h5 className="fw-bold mb-4 d-flex align-items-center">
              <span className="step-number me-2">3</span> Lịch trình chi tiết
            </h5>
            <div className="itinerary-list">
              {itineraries.map((item: any, index: number) => (
                <div
                  key={index}
                  className="itinerary-item p-3 rounded-3 mb-3 border"
                >
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="badge bg-soft-primary text-primary px-3 py-2 rounded-pill">
                      Ngày {index + 1}
                    </span>
                    {index > 0 && (
                      <button
                        type="button"
                        className="btn btn-link text-danger p-0"
                        onClick={() => removeDay(index)}
                      >
                        <FaTrash size={14} />
                      </button>
                    )}
                  </div>
                  <input
                    className="form-control border-0 fw-bold mb-2 shadow-none px-0 fs-5"
                    placeholder="Tiêu đề ngày (VD: Hà Nội - Sapa)"
                    value={item.title}
                    onChange={(e) => {
                      const newIti = [...itineraries];
                      newIti[index].title = e.target.value;
                      setItineraries(newIti);
                    }}
                  />
                  <textarea
                    className="form-control border-0 shadow-none px-0"
                    placeholder="Mô tả các hoạt động nổi bật..."
                    rows={2}
                    value={item.content}
                    onChange={(e) => {
                      const newIti = [...itineraries];
                      newIti[index].content = e.target.value;
                      setItineraries(newIti);
                    }}
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-add-day w-100 py-3 mt-2 rounded-3 border-dashed text-primary"
              onClick={addDay}
            >
              <FaPlus className="me-2" /> Thêm ngày tiếp theo
            </button>
          </div>
        </div>

        {/* CỘT PHẢI: CÀI ĐẶT */}
        <div className="col-lg-4">
          <div className="sticky-sidebar shadow-sm p-4 rounded-4 bg-white border-top border-primary border-5">
            <h5 className="fw-bold mb-4">Cài đặt tour</h5>

            <div className="mb-4">
              <label className="form-label small fw-bold text-muted">
                <FaMapMarkerAlt className="me-1" /> ĐIỂM ĐẾN *
              </label>
              <select
                className="form-select custom-select"
                value={form.destinationId}
                onChange={(e) =>
                  setForm({ ...form, destinationId: e.target.value })
                }
              >
                <option value="">Chọn điểm đến</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-bold text-muted">
                <FaTag className="me-1" /> DANH MỤC *
              </label>
              <select
                className="form-select custom-select"
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
              >
                <option value="">Chọn danh mục</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-6">
                <label className="form-label small fw-bold text-muted">
                  GIÁ (VNĐ) *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  className="form-control custom-input"
                  placeholder="Ví dụ: 5.000.000"
                  value={priceDisplay}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "");
                    setForm({ ...form, price: digits });
                  }}
                />
                <small className="text-muted">
                  Định dạng theo chuẩn Việt Nam
                </small>
              </div>
              <div className="col-6">
                <label className="form-label small fw-bold text-muted">
                  SỐ CHỖ *
                </label>
                <input
                  type="number"
                  className="form-control custom-input"
                  value={form.slot}
                  onChange={(e) => setForm({ ...form, slot: e.target.value })}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-bold text-muted">
                <FaCalendarAlt className="me-1" /> NGÀY KHỞI HÀNH *
              </label>
              <input
                type="date"
                className="form-control custom-input"
                min={minStartDate}
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
              />
              <small className="text-muted d-block mt-1">
                Tạo mới hay chỉnh sửa: ít nhất 30 ngày so với hôm nay, không quá
                khứ.
              </small>
            </div>

            {!isEdit && (
              <div className="mb-4 p-3 border rounded-3 bg-light">
                <label className="form-label small fw-bold text-muted d-block mb-2">
                  TRẠNG THÁI SAU KHI TẠO
                </label>
                <span
                  className={`badge ${isAdmin ? "bg-success" : "bg-warning text-dark"} px-3 py-2`}
                >
                  {isAdmin ? "Đang mở (OPEN)" : "Chờ duyệt (PENDING)"}
                </span>
              </div>
            )}

            {isEdit && isAdmin && (
              <div className="mb-4">
                <label className="form-label small fw-bold text-muted">
                  TRẠNG THÁI TOUR
                </label>
                <select
                  className="form-select custom-select"
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                >
                  <option value="PENDING">Chờ duyệt</option>
                  <option value="OPEN">Đang mở</option>
                  <option value="REJECTED">Từ chối</option>
                  <option value="FULL">Hết chỗ</option>
                  <option value="CLOSED">Đã đóng</option>
                </select>
              </div>
            )}

            <div className="mb-5">
              <label className="form-label small fw-bold text-muted">
                THỜI LƯỢNG
              </label>
              <input
                className="form-control custom-input"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="VD: 3 ngày 2 đêm"
              />
            </div>

            <div className="action-buttons">
              <button
                className={`btn ${isEdit ? "btn-success" : "btn-primary"} w-100 py-3 fw-bold mb-3 text-white shadow-sm rounded-pill`}
                disabled={submitting}
                type="submit"
              >
                {submitting ? (
                  <span className="spinner-border spinner-border-sm me-2"></span>
                ) : null}
                {isEdit ? "HOÀN TẤT CHỈNH SỬA" : "TẠO TOUR NGAY"}
              </button>
              <button
                type="button"
                className="btn btn-light w-100 py-3 fw-bold text-secondary rounded-pill border"
                onClick={() => router.push(backPath)}
                disabled={submitting}
              >
                HỦY BỎ
              </button>
            </div>

            <div className="mt-4 p-3 bg-light rounded-3">
              <small className="text-muted d-flex align-items-center">
                <FaInfoCircle className="me-2 text-primary" />
                {isAdmin
                  ? isEdit
                    ? "Bạn có thể đổi trạng thái tour tại đây."
                    : "Tour admin tạo sẽ hiển thị công khai ngay."
                  : "Tour agent tạo/sửa cần admin duyệt trước khi công khai."}
              </small>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
