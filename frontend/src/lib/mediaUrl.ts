const DEFAULT_API = "http://localhost:5000/api/v1";

/** Dữ liệu tour từ API (ảnh upload hoặc field `image` legacy) */
export type TourCoverInput = {
  image?: unknown;
  images?: unknown;
};

export function getApiAssetOrigin(): string {
  const base =
    typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_URL
      ? process.env.NEXT_PUBLIC_API_URL
      : DEFAULT_API;
  const origin = base.replace(/\/api\/v1\/?$/i, "");
  return origin.replace(/\/$/, "");
}

export function resolveUploadUrl(pathOrUrl: string | undefined | null): string {
  if (!pathOrUrl) return "";
  const trimmed = String(pathOrUrl).trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const origin = getApiAssetOrigin();
  const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${origin}${path}`;
}

export function uploadPathFromDisplayUrl(url: string): string {
  if (!url || url.startsWith("blob:")) return "";
  try {
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return new URL(url).pathname;
    }
  } catch {
    /* ignore */
  }
  if (url.startsWith("/uploads")) return url;
  return url.startsWith("/") ? url : `/${url}`;
}

export function toYmdLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDaysLocal(d: Date, days: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + days);
  return x;
}

function firstTourImagePath(images: unknown): string | undefined {
  if (!Array.isArray(images) || images.length === 0) return undefined;
  const first = images[0];
  if (typeof first === "string") return first;
  if (first && typeof first === "object" && "url" in first) {
    const url = (first as { url?: unknown }).url;
    if (typeof url === "string") return url;
  }
  return undefined;
}

export function tourCoverPath(tour: TourCoverInput): string | undefined {
  const u = firstTourImagePath(tour.images);
  if (u) return u;
  if (tour.image != null && tour.image !== "") {
    return String(tour.image);
  }
  return undefined;
}

/** URL đầy đủ cho thẻ img / next/image (ưu tiên ảnh upload, fallback default) */
export function tourCoverDisplayUrl(tour: TourCoverInput): string {
  const path = tourCoverPath(tour);
  if (path) return resolveUploadUrl(path);
  return "/images/default.jpg";
}
