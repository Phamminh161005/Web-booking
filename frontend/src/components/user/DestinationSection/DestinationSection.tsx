/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { Container, Card } from "react-bootstrap";
import { useRouter } from "next/navigation";
// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";
// Import Swiper styles
import "swiper/swiper-bundle.css";
// Import required modules
import { Pagination, Navigation, Autoplay } from "swiper/modules";

import "./style.css";

export default function DestinationSection() {
  const [destinations, setDestinations] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch("http://localhost:5000/api/v1/destinations")
      .then((res) => res.json())
      .then((data) => setDestinations(data));
  }, []);

  return (
    <Container className="mt-5 destination-slider">
      <h3 className="mb-5 text-center fw-bold">
        Điểm đến cho chuyến đi tiếp theo của bạn
      </h3>

      <Swiper
        modules={[Pagination, Navigation, Autoplay]}
        spaceBetween={20} // Khoảng cách giữa các card
        slidesPerView={1} // Mặc định 1 card trên mobile cực nhỏ
        navigation={true} // Hiện nút mũi tên trái phải
        pagination={{ clickable: true }} // Hiện chấm tròn dưới cùng
        autoplay={{ delay: 3000, disableOnInteraction: false }}
        breakpoints={{
          // Cấu hình Responsive
          576: { slidesPerView: 2 },
          768: { slidesPerView: 3 },
          1024: { slidesPerView: 4 }, // Trên Laptop hiện đúng 4 cái
        }}
        className="mySwiper py-4"
      >
        {destinations.map((item) => (
          <SwiperSlide key={item.id}>
            <Card
              className="card-custom border-0 shadow-sm"
              onClick={() => router.push(`/user/tours/destination/${item.id}`)}
              style={{ cursor: "pointer", height: "350px" }}
            >
              <Card.Img
                src={`http://localhost:5000${item.image}`}
                className="img-custom h-100 w-100 object-fit-cover rounded-4"
              />
              <Card.ImgOverlay className="overlay-custom d-flex align-items-end rounded-4">
                <Card.Title className="title-custom text-white fw-bold mb-3 ms-2">
                  {item.name}
                </Card.Title>
              </Card.ImgOverlay>
            </Card>
          </SwiperSlide>
        ))}
      </Swiper>
    </Container>
  );
}
