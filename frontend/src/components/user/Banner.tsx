import Image from "next/image";
import { Container, Row, Col, Button } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Banner() {
  return (
    <>
      {/* BANNER */}
      <div
        style={{
          position: "relative",
          width: "100vw",
          height: "70vh",
          overflow: "hidden",
        }}
      >
        {/* ẢNH NỀN */}
        <Image
          src="/image_tour/homepage.png"
          alt="Homepage banner"
          fill
          priority
          style={{ objectFit: "cover" }}
        />
        <div />

        {/* CONTENT */}
        <Container
          style={{
            position: "relative",
            zIndex: 2,
            height: "100%",
            color: "#fff",
          }}
        >
          <Row className="h-100 align-items-center">
            <Col md={6}>
              <p style={{ fontStyle: "italic", fontSize: "18px" }}>
                Hành trình
              </p>

              <h1
                style={{
                  fontSize: "56px",
                  fontWeight: "bold",
                  lineHeight: 1.2,
                }}
              >
                KHÁM PHÁ KỲ QUAN
              </h1>

              <Button
                variant="light"
                style={{
                  marginTop: "20px",
                  padding: "10px 30px",
                  borderRadius: "25px",
                  fontWeight: "bold",
                }}
              >
                BẮT ĐẦU NGAY
              </Button>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
}
