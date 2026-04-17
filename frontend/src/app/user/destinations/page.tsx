/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Row, Col, Container } from "react-bootstrap";

export default function DestinationPage() {
  const [destinations, setDestinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("http://localhost:5000/api/v1/destinations")
      .then((res) => res.json())
      .then((data) => {
        setDestinations(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <Container className="mt-5">
      <h3 className="text-center mb-5 fw-bold text-primary">
        Khám Phá Các Điểm Đến
      </h3>

      {loading ? (
        <div className="text-center">Đang tải điểm đến...</div>
      ) : (
        <Row>
          {destinations.map((item) => (
            <Col md={4} sm={6} xs={12} className="mb-4" key={item.id}>
              <Card
                className="shadow-sm border-0 h-100 tour-card-hover"
                onClick={() =>
                  router.push(`/user/tours/destination/${item.id}`)
                }
                style={{
                  cursor: "pointer",
                  transition: "0.3s",
                  borderRadius: "15px",
                }}
              >
                {/* Ép kích thước ảnh cố định */}
                <div
                  style={{
                    width: "100%",
                    height: "250px",
                    overflow: "hidden",
                    borderRadius: "15px 15px 0 0",
                  }}
                >
                  <Card.Img
                    variant="top"
                    src={`http://localhost:5000${item.image}`}
                    alt={item.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
                <Card.Body className="text-center py-3">
                  <Card.Title
                    className="fw-bold m-0 text-uppercase"
                    style={{ fontSize: "1.1rem" }}
                  >
                    {item.name}
                  </Card.Title>
                  <Card.Text className="text-muted small">
                    Khám phá tour tại {item.name}
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}
