/* eslint-disable @typescript-eslint/no-explicit-any */
// src/hooks/useTourFilter.ts
import { useState, useMemo } from "react";

export const useTourFilter = (initialTours: any[]) => {
  const [filters, setFilters] = useState({
    price: "",
    destination: "", // Lưu Tên địa điểm
    date: "",
    categoryId: "", // Lưu ID danh mục
  });

  const filteredTours = useMemo(() => {
    // Luôn đảm bảo data là mảng
    const data = Array.isArray(initialTours) ? initialTours : [];
    let result = [...data];
    // Lọc theo địa điểm (Hỗ trợ tìm kiếm theo tên tour hoặc tên địa danh)
    if (filters.destination) {
      const searchKey = filters.destination.toLowerCase();
      result = result.filter((t) => {
        const tourName = (t.name || "").toLowerCase();
        const destName = (t.destination?.name || "").toLowerCase();
        return tourName.includes(searchKey) || destName.includes(searchKey);
      });
    }
    // Lọc theo Category ID (Quan hệ Many-to-Many)
    if (filters.categoryId) {
      result = result.filter((t) =>
        t.categories?.some(
          (c: any) => Number(c.categoryId) === Number(filters.categoryId),
        ),
      );
    }

    // Lọc theo Tên điểm đến
    if (filters.destination) {
      result = result.filter(
        (t) => t.destination?.name === filters.destination,
      );
    }

    // Lọc theo Giá
    if (filters.price === "duoi5")
      result = result.filter((t) => t.price < 5000000);
    if (filters.price === "5-10")
      result = result.filter((t) => t.price >= 5000000 && t.price <= 10000000);
    if (filters.price === "10-20")
      result = result.filter((t) => t.price >= 10000000 && t.price <= 20000000);
    if (filters.price === "tren20")
      result = result.filter((t) => t.price > 20000000);

    return result;
  }, [initialTours, filters]);

  const resetFilters = () =>
    setFilters({ price: "", destination: "", date: "", categoryId: "" });

  return { filters, setFilters, filteredTours, resetFilters };
};
