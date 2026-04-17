/* eslint-disable @typescript-eslint/no-explicit-any */
import http from "./http";

export type TourStatus =
  | "PENDING"
  | "OPEN"
  | "FULL"
  | "CLOSED"
  | "REJECTED";

export interface Tour {
  image: any;
  id: number;
  name: string;
  description?: string;
  price: number;
  status: TourStatus;
  createdAt: string;
  startDate: string;
  slot?: number;
  destination?: { id: number; name: string };
  /** Upload: `{ url }[]`; một số chỗ có thể là `string[]` */
  images?: Array<{ url?: string } | string>;
  agent?: { id: number; fullName?: string | null; email?: string };
  duration?: string;
  categories: {
    category: {
      id: number;
      name: string;
    };
  }[];
}

export interface TourListResponse {
  data: Tour[];
  total: number;
  currentPage: number;
  itemsPerPage: number;
  lastPage: number;
}

export interface TourListQuery {
  page?: number;
  itemsPerPage?: number;
  search?: string;
  status?: TourStatus;
}

export interface Category {
  id: number;
  name: string;
}

export interface Destination {
  id: number;
  name: string;
}

export interface CreateTourPayload {
  name: string;
  description?: string;
  price: number;
  destinationId: number;
  startDate: string;
  slot?: number;
  duration?: string;
  categoryIds?: number[];
  // Thêm mảng file vào đây để Typescript không báo lỗi
  images?: File[];
  itineraries?: { day: number; title: string; content: string }[];
}

// ---------------------------------------------------------
// 1. LẤY TOURS (Đảm bảo có prefix /api/v1 nếu backend yêu cầu)
// ---------------------------------------------------------
export async function getTours(query: any) {
  const { data } = await http.get<TourListResponse>("/tours", {
    params: query,
  });
  return data;
}

/** Danh sách tour của agent đang đăng nhập (JWT AGENT) */
export async function getMyTours(query: TourListQuery) {
  const { data } = await http.get<TourListResponse>("/tours/mine", {
    params: query,
  });
  return data;
}

// ---------------------------------------------------------
// 2. TẠO TOUR MỚI (Hỗ trợ FormData cho File Ảnh)
// ---------------------------------------------------------
export async function createTour(payload: FormData) {
  // Khi gửi File, ta truyền trực tiếp FormData vào axios
  // Axios sẽ tự động set Content-Type: multipart/form-data
  const { data } = await http.post("/tours/upload", payload);
  return data;
}

// ---------------------------------------------------------
// 3. FIX LỖI 404 CATEGORIES
// ---------------------------------------------------------
export async function getCategories() {
  try {
    // Nếu backend của bạn chạy port 5000 và có prefix api/v1
    // Hãy kiểm tra lại config của instance 'http' xem đã có baseURL chưa
    const { data } = await http.get<Category[]>("/categories");
    return data;
  } catch (error) {
    console.error("Lỗi getCategories:", error);
    // Trả về mảng rỗng để tránh crash giao diện khi 404
    return [];
  }
}

export async function getDestinations() {
  const { data } = await http.get<Destination[]>("/destinations");
  return data;
}

export async function removeTour(id: number) {
  const { data } = await http.delete(`/tours/${id}`);
  return data;
}

export async function getTourById(id: number) {
  const { data } = await http.get(`/tours/${id}`);
  return data;
}

export async function updateTour(id: number, payload: FormData) {
  const { data } = await http.put(`/tours/${id}`, payload);
  return data;
}

/** Trả về body thô từ GET /tours (có thể là TourListResponse hoặc legacy array) */
export const getAllTours = async () => {
  const { data } = await http.get("/tours");
  return data;
};

/** Tour chờ admin duyệt */
export async function getToursPendingApproval(itemsPerPage = 100) {
  return getTours({
    page: 1,
    itemsPerPage,
    status: "PENDING",
  });
}

export const updateTourStatus = async (id: number, status: TourStatus) => {
  const { data } = await http.put(`/tours/${id}`, { status });
  return data;
};
