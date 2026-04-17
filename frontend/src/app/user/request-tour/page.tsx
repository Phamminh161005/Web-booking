/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useState } from "react";
import "./style.css";
import {
  createTourRequest,
  getMyTourRequests,
  TourRequestItem,
} from "@/services/tourRequestApi";
import { getTours, Tour } from "@/services/tourApi";
import {
  Table,
  Card,
  Button,
  Spinner,
  Alert,
  Badge,
  Row,
  Col,
  Container,
  Modal,
} from "react-bootstrap";
import Link from "next/link";
import { FaArrowRight, FaInfoCircle } from "react-icons/fa";
import { tourCoverDisplayUrl, type TourCoverInput } from "@/lib/mediaUrl";

const StatusBadge = ({ status }: { status: TourRequestItem["status"] }) => {
  const configs = {
    APPROVED: { bg: "success", text: "Đã duyệt" },
    QUOTED: { bg: "primary", text: "Đã nhận báo giá" },
    AGENT_REJECTED: { bg: "secondary", text: "Đại lý đã từ chối" },
    REJECTED: { bg: "danger", text: "Từ chối" },
    PENDING: { bg: "warning", text: "Đang chờ" },
  };
  const config = (configs as any)[status] || { bg: "secondary", text: status };
  return (
    <Badge bg={config.bg} pill>
      {config.text}
    </Badge>
  );
};

function formatVND(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}
function getToday() {
  const today = new Date();
  return today.toISOString().split("T")[0];
}

function getMinStartDate() {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().split("T")[0];
}
export default function TourRequestPage() {
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [myRequests, setMyRequests] = useState<TourRequestItem[]>([]);
  const [suggestedTours, setSuggestedTours] = useState<Tour[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<TourRequestItem | null>(
    null,
  );

  const [form, setForm] = useState({
    destination: "",
    startDate: "",
    endDate: "",
    adults: 2,
    children: 0,
    budget: 20000000,
    note: "",
  });

  const loadInitialData = async () => {
    try {
      setDataLoading(true);
      const token = localStorage.getItem("token");
      setIsLoggedIn(!!token);

      // Gọi song song các API
      const toursPromise = getTours({
        page: 1,
        itemsPerPage: 3,
        status: "OPEN",
      });

      // Chỉ gọi API private nếu có token
      if (token) {
        try {
          const [toursData, requestsData] = await Promise.all([
            toursPromise,
            getMyTourRequests(),
          ]);
          setSuggestedTours(toursData.data);
          setMyRequests(requestsData);
        } catch (error) {
          const status = (error as any)?.response?.status;
          if (status === 401) {
            // Token không hợp lệ / hết hạn -> coi như đăng xuất
            localStorage.removeItem("token");
            setIsLoggedIn(false);
            setMyRequests([]);
            const toursData = await toursPromise;
            setSuggestedTours(toursData.data);
          } else {
            console.error("Lỗi load yêu cầu cá nhân:", error);
            const toursData = await toursPromise;
            setSuggestedTours(toursData.data);
          }
        }
      } else {
        const toursData = await toursPromise;
        setSuggestedTours(toursData.data);
        setMyRequests([]);
      }
    } catch (error) {
      console.error("Lỗi load dữ liệu:", error);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleSubmit = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Vui lòng đăng nhập.");
      return;
    }

    if (!form.destination || !form.startDate || !form.endDate) {
      alert("Nhập đủ thông tin.");
      return;
    }

    const start = new Date(form.startDate);
    const minStart = new Date(getMinStartDate());

    if (start < minStart) {
      alert("Ngày khởi hành phải sau ít nhất 30 ngày.");
      return;
    }

    if (new Date(form.endDate) <= start) {
      alert("Ngày kết thúc phải sau ngày khởi hành.");
      return;
    }
    if (form.adults < 1) {
      alert("Phải có ít nhất 1 người lớn.");
      return;
    }
    setLoading(true);
    try {
      await createTourRequest({
        ...form,
        people: form.adults + form.children,
        budget: Number(form.budget),
      });

      alert("Đã gửi yêu cầu thành công");

      setForm({
        destination: "",
        startDate: "",
        endDate: "",
        adults: 2,
        children: 0,
        budget: 20000000,
        note: "",
      });

      loadInitialData();
    } catch {
      alert("Lỗi gửi request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="tour-request-wrapper">
      {/* HERO SECTION */}
      <section className="hero-section py-5">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="hero-content">
              <span className="tag text-uppercase fw-bold text-primary small">
                Personalized Travel
              </span>
              <h1 className="display-4 fw-bold mt-2">
                Hành Trình <br />{" "}
                <span className="text-accent">Của Riêng Bạn</span>
              </h1>
              <p className="text-muted fs-5 mt-3">
                Bạn chỉ cần điền yêu cầu, hệ thống sẽ gửi lên admin để duyệt và
                tự động phân bổ tối đa 3 đại lý phù hợp nhất (theo đánh giá,
                chuyên môn và phân khúc giá) để tư vấn cho bạn.
              </p>
            </Col>
            <Col lg={6} className="text-center position-relative">
              <img
                src="/image_tour/design.jpg"
                alt="Hero"
                className="img-fluid hero-img shadow"
              />
              <div className="hero-badge p-3 bg-white shadow rounded">
                <i className="bi bi-patch-check-fill text-warning"></i>
                <div className="small fw-bold">100% Linh hoạt</div>
                <div className="x-small text-muted">
                  Thay đổi lịch trình bất cứ khi nào bạn muốn.
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* FORM & SIDEBAR SECTION */}
      <Container className="my-5">
        <Row className="g-5">
          <Col lg={8}>
            <Card className="border-0 shadow-sm p-4 rounded-4">
              <h3 className="fw-bold mb-4">Bắt đầu thiết kế</h3>
              {!isLoggedIn && (
                <Alert variant="warning" className="small py-2">
                  Bạn cần đăng nhập để gửi yêu cầu.
                </Alert>
              )}
              <Row className="g-3">
                <Col md={12}>
                  <label className="form-label small fw-bold">
                    ĐIỂM ĐẾN MƠ ƯỚC
                  </label>
                  <input
                    className="form-control bg-light border-0 py-2"
                    placeholder="Ví dụ: Santorini, Hy Lạp"
                    value={form.destination}
                    onChange={(e) =>
                      setForm({ ...form, destination: e.target.value })
                    }
                  />
                </Col>
                <Col md={6}>
                  <label className="form-label small fw-bold">
                    NGÀY KHỞI HÀNH DỰ KIẾN
                  </label>
                  <input
                    type="date"
                    className="form-control bg-light border-0 py-2"
                    min={getMinStartDate()}
                    value={form.startDate}
                    onChange={(e) =>
                      setForm({ ...form, startDate: e.target.value })
                    }
                  />
                </Col>
                <Col md={6}>
                  <label className="form-label small fw-bold">
                    NGÀY KẾT THÚC DỰ KIẾN
                  </label>
                  <input
                    type="date"
                    className="form-control bg-light border-0 py-2"
                    min={form.startDate || getMinStartDate()}
                    value={form.endDate}
                    onChange={(e) =>
                      setForm({ ...form, endDate: e.target.value })
                    }
                  />
                </Col>
                <Col md={6}>
                  <label className="form-label small fw-bold">NGƯỜI LỚN</label>
                  <div className="d-flex align-items-center gap-2">
                    <Button
                      variant="outline-secondary"
                      onClick={() =>
                        setForm({
                          ...form,
                          adults: Math.max(1, form.adults - 1),
                        })
                      }
                    >
                      -
                    </Button>
                    <span>{form.adults}</span>
                    <Button
                      variant="outline-secondary"
                      onClick={() =>
                        setForm({ ...form, adults: form.adults + 1 })
                      }
                    >
                      +
                    </Button>
                  </div>
                </Col>

                <Col md={6}>
                  <label className="form-label small fw-bold">TRẺ EM</label>
                  <div className="d-flex align-items-center gap-2">
                    <Button
                      variant="outline-secondary"
                      onClick={() =>
                        setForm({
                          ...form,
                          children: Math.max(0, form.children - 1),
                        })
                      }
                    >
                      -
                    </Button>
                    <span>{form.children}</span>
                    <Button
                      variant="outline-secondary"
                      onClick={() =>
                        setForm({ ...form, children: form.children + 1 })
                      }
                    >
                      +
                    </Button>
                  </div>
                </Col>
                <Col md={6}>
                  <label className="form-label small fw-bold">
                    NGÂN SÁCH DỰ KIẾN (VND)
                  </label>
                  <input
                    type="text"
                    className="form-control bg-light border-0 py-2"
                    value={formatVND(form.budget)}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, "");
                      setForm({ ...form, budget: Number(raw) });
                    }}
                  />
                </Col>
                <Col md={12}>
                  <label className="form-label small fw-bold">
                    YÊU CẦU ĐẶC BIỆT
                  </label>
                  <textarea
                    className="form-control bg-light border-0"
                    rows={4}
                    placeholder="Hãy kể cho chúng tôi về sở thích, các món ăn bạn muốn thử..."
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                  />
                </Col>
                <Col md={12} className="mt-4">
                  <div className="d-flex flex-column align-items-start gap-2">
                    <Button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="px-5 py-2 rounded-pill btn-accent border-0 fw-bold"
                    >
                      {loading ? <Spinner size="sm" className="me-2" /> : null}{" "}
                      Gửi Yêu Cầu Tư Vấn
                    </Button>
                    <span className="x-small text-muted">
                      Sau khi gửi, yêu cầu sẽ được admin duyệt và phân bổ tối đa
                      3 đại lý phù hợp để liên hệ với bạn.
                    </span>
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>

          <Col lg={4}>
            <div className="sidebar-info ps-lg-4">
              <h5 className="fw-bold text-primary mb-4">
                Tại sao chọn cá nhân hóa?
              </h5>
              {[
                {
                  icon: "bi-person-badge",
                  title: "Chuyên gia riêng",
                  desc: "Mọi hành trình được tư vấn bởi một chuyên gia vùng miền am hiểu sâu sắc.",
                },
                {
                  icon: "bi-gem",
                  title: "Độc quyền & Duy nhất",
                  desc: "Truy cập các địa điểm và dịch vụ không có trong các tour đại trà.",
                },
                {
                  icon: "bi-headset",
                  title: "Hỗ trợ 24/7",
                  desc: "Chúng tôi luôn đồng hành cùng bạn trong suốt chuyến đi.",
                },
              ].map((item, idx) => (
                <div key={idx} className="d-flex mb-4">
                  <div className="icon-box me-3">
                    <i className={`bi ${item.icon} fs-4 text-primary`}></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1 small">{item.title}</h6>
                    <p className="text-muted small mb-0">{item.desc}</p>
                  </div>
                </div>
              ))}
              <div className="testimonial mt-5 p-3 bg-light rounded shadow-sm border-start border-primary border-4">
                <p className="small fst-italic">
                  "Chuyến đi Ý của chúng tôi thật hoàn hảo. Từng bữa tối, từng
                  khách sạn đều đúng ý thích."
                </p>
                <div className="fw-bold small">— MINH ANH, HÀ NỘI</div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>

      {/* DỮ LIỆU CÁ NHÂN & GỢI Ý */}
      <Container className="mb-5 py-5">
        {isLoggedIn && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="fw-bold m-0">Yêu cầu của bạn</h3>
              <Button
                variant="link"
                className="text-decoration-none"
                onClick={loadInitialData}
              >
                Làm mới
              </Button>
            </div>

            {dataLoading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
              </div>
            ) : myRequests.length === 0 ? (
              <Alert
                variant="light"
                className="text-center border py-4 rounded-4"
              >
                Bạn chưa có yêu cầu nào.
              </Alert>
            ) : (
              <Card className="border-0 shadow-sm overflow-hidden rounded-4 mb-5">
                <Table responsive hover className="mb-0 align-middle">
                  <thead className="bg-light border-0 text-muted small">
                    <tr>
                      <th className="py-3 px-4">ĐIỂM ĐẾN</th>
                      <th className="py-3">THỜI GIAN</th>
                      <th className="py-3 text-center">NGƯỜI</th>
                      <th className="py-3">NGÂN SÁCH</th>
                      <th className="py-3">ĐẠI LÝ ĐÃ NHẬN MAIL</th>
                      <th className="py-3 text-center">CHI TIẾT</th>
                      <th className="py-3 px-4 text-end">TRẠNG THÁI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myRequests.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 fw-bold">{item.destination}</td>
                        <td>
                          {new Date(item.startDate).toLocaleDateString("vi-VN")}{" "}
                          - {new Date(item.endDate).toLocaleDateString("vi-VN")}
                        </td>
                        <td className="text-center">{item.people}</td>
                        <td className="text-primary fw-medium">
                          {formatVND(item.budget)}
                        </td>
                        <td>
                          {item.status === "APPROVED" || item.status === "QUOTED" ? (
                            item.assignedAgents && item.assignedAgents.length > 0 ? (
                              <div className="d-flex flex-column gap-1">
                                {item.assignedAgents.slice(0, 3).map((agent) => (
                                  <span key={agent.id} className="small">
                                    {agent.fullName || agent.email || `Đại lý #${agent.id}`}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="small text-muted">
                                Đã duyệt, đang cập nhật danh sách đại lý...
                              </span>
                            )
                          ) : (
                            <span className="small text-muted">Chưa gửi mail đại lý</span>
                          )}
                        </td>
                        <td className="text-center">
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => setSelectedRequest(item)}
                          >
                            Xem chi tiết
                          </Button>
                        </td>
                        <td className="px-4 text-end">
                          <StatusBadge status={item.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card>
            )}
          </>
        )}

        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <h3 className="fw-bold m-0 text-primary">Gợi ý cảm hứng cho bạn</h3>
            <p className="text-muted small mb-0">
              Khám phá hành trình phổ biến dựa trên phong cách của bạn.
            </p>
          </div>
          <Button variant="link" className="text-decoration-none fw-bold small">
            Xem tất cả hành trình →
          </Button>
        </div>

        <Row xs={1} md={3} className="g-4">
          {suggestedTours.map((tour) => (
            <Col key={tour.id}>
              <Card className="h-100 border-0 shadow-sm tour-card rounded-4 overflow-hidden">
                <div className="position-relative">
                  <img
                    src={tourCoverDisplayUrl(tour as TourCoverInput)}
                    alt={tour.name}
                    className="main-img"
                    style={{
                      width: "100%",
                      height: "200px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                  <Badge
                    bg="white"
                    className="position-absolute top-0 start-0 m-3 text-dark small fw-bold shadow-sm"
                  >
                    {tour.categories?.[0]?.category?.name
                      ? tour.categories[0].category.name.toUpperCase()
                      : "KHÁM PHÁ"}
                  </Badge>
                </div>
                <Card.Body>
                  <Card.Title className="fw-bold mb-1 fs-5 text-truncate">
                    {tour.name}
                  </Card.Title>
                  <p className="text-muted x-small mb-3 text-truncate-2">
                    {tour.description}
                  </p>
                  <div className="d-flex justify-content-between align-items-center mt-auto border-top pt-3">
                    <span className="small text-muted fw-bold">
                      {tour.duration || "N/A"} • {formatVND(tour.price)}
                    </span>
                    <Link href={`/user/tour/${tour.id}`}>
                      <Button
                        variant="link"
                        className="p-0 text-primary fw-bold text-decoration-none small"
                      >
                        Chi tiết →
                      </Button>
                    </Link>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      <Modal
        show={!!selectedRequest}
        onHide={() => setSelectedRequest(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Chi tiết yêu cầu #{selectedRequest?.id}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRequest && (
            <div className="d-flex flex-column gap-3">
              <div>
                <div className="small text-muted">Điểm đến</div>
                <div className="fw-bold">{selectedRequest.destination}</div>
              </div>
              <div>
                <div className="small text-muted">Thời gian dự kiến</div>
                <div>
                  {new Date(selectedRequest.startDate).toLocaleDateString("vi-VN")} -{" "}
                  {new Date(selectedRequest.endDate).toLocaleDateString("vi-VN")}
                </div>
              </div>
              <div>
                <div className="small text-muted">Số lượng khách</div>
                <div>{selectedRequest.people} người</div>
              </div>
              <div>
                <div className="small text-muted">Ngân sách</div>
                <div>{formatVND(selectedRequest.budget)}</div>
              </div>
              <div>
                <div className="small text-muted">Ghi chú</div>
                <div>{selectedRequest.note || "Không có ghi chú"}</div>
              </div>
              <div>
                <div className="small text-muted">Trạng thái</div>
                <StatusBadge status={selectedRequest.status} />
              </div>
              <div>
                <div className="small text-muted">Đại lý đã nhận mail</div>
                {selectedRequest.assignedAgents &&
                selectedRequest.assignedAgents.length > 0 ? (
                  <div className="d-flex flex-column gap-1">
                    {selectedRequest.assignedAgents.slice(0, 3).map((agent) => (
                      <span key={agent.id}>
                        {agent.fullName || agent.email || `Đại lý #${agent.id}`}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted small">
                    Chưa có thông tin đại lý được phân bổ.
                  </span>
                )}
              </div>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </main>
  );
}
