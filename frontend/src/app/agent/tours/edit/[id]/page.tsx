/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getTourById } from "@/services/tourApi";
import { Spinner, Container } from "react-bootstrap";
import TourForm from "@/components/admin/TourForm/page";

export default function AgentEditTourPage() {
  const { id } = useParams();
  const [tour, setTour] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTour = async () => {
      try {
        const data = await getTourById(Number(id));
        setTour(data);
      } catch (error) {
        console.error("Lỗi khi lấy chi tiết tour:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) void fetchTour();
  }, [id]);

  if (loading) {
    return (
      <Container className="d-flex justify-content-center py-5">
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  if (!tour) {
    return (
      <Container className="py-5 text-center">
        Không tìm thấy tour này.
      </Container>
    );
  }

  return (
    <div className="p-4">
      <h2 className="fw-bold mb-4">Chỉnh sửa hành trình</h2>
      <TourForm
        backPath="/agent/tours"
        initialData={tour}
        isEdit
        isAdmin={false}
      />
    </div>
  );
}
