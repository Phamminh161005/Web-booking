import http from "./http";

export type TourRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "QUOTED"
  | "AGENT_REJECTED"
  | "REJECTED";

export interface TourRequestItem {
  id: number;
  destination: string;
  people: number;
  budget: number;
  startDate: string;
  endDate: string;
  note?: string;
  status: TourRequestStatus;
  approvedAt?: string;
  user?: {
    id: number;
    fullName?: string | null;
    email: string;
    phone?: string | null;
  };
  approvedBy?: {
    id: number;
    fullName?: string | null;
    email: string;
  } | null;
  assignedAgents?: Array<{
    id: number;
    fullName?: string | null;
    email?: string | null;
  }>;
  customerName?: string | null;
  customerEmail?: string | null;
}

export function tourRequestApiErrorMessage(error: unknown, fallback: string) {
  const ax = error as {
    response?: { data?: { message?: string | string[] } };
  };
  const m = ax.response?.data?.message;
  if (Array.isArray(m)) return m.join(", ");
  if (typeof m === "string") return m;
  return fallback;
}

export interface CreateTourRequestPayload {
  destination: string;
  people: number;
  budget: number;
  startDate: string;
  endDate: string;
  note?: string;
}

export async function createTourRequest(payload: CreateTourRequestPayload) {
  const { data } = await http.post<TourRequestItem>("/tour-requests", payload);
  return data;
}

export async function getMyTourRequests() {
  const { data } = await http.get<TourRequestItem[]>("/tour-requests/my");
  return data;
}

export async function getTourRequests(params?: {
  status?: TourRequestStatus | "";
  search?: string;
}) {
  const { data } = await http.get<TourRequestItem[]>("/tour-requests", {
    params,
  });
  return data;
}

export async function updateTourRequestStatus(
  id: number,
  status: Exclude<TourRequestStatus, "PENDING">,
) {
  const { data } = await http.patch<TourRequestItem>(
    `/tour-requests/${id}/status`,
    { status },
  );
  return data;
}

export interface AgentRespondTourRequestPayload {
  action: "QUOTE" | "REJECT";
  price?: number;
  itinerary?: string;
  note?: string;
}

export async function respondTourRequestAsAgent(
  id: number,
  payload: AgentRespondTourRequestPayload,
) {
  const { data } = await http.patch<{ ok: boolean; message: string }>(
    `/tour-requests/${id}/agent-response`,
    payload,
  );
  return data;
}
