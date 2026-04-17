import http from "./http";

interface RecentBooking {
  id: number;
  bookingDate: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  totalPrice: number;
  user: {
    fullName: string | null;
    email: string;
  };
  tour: {
    name: string;
    price: number;
  };
}

interface RecentTour {
  id: number;
  name: string;
  createdAt: string;
  destination: { name: string };
  agent: { fullName: string | null };
}

interface StatusCount {
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  _count: { _all: number };
}

interface MonthlyRevenue {
  month: string;
  revenue: number;
}

interface TopDestination {
  name: string;
  bookings: number;
}

export interface AdminOverview {
  totalUsers: number;
  totalAgents: number;
  totalTours: number;
  totalBookings: number;
  totalRevenue: number;
  recentBookings: RecentBooking[];
  recentTours: RecentTour[];
  bookingStatusCounts: StatusCount[];
  monthlyRevenue: MonthlyRevenue[];
  topDestinations: TopDestination[];
}

export async function getAdminOverview() {
  const { data } = await http.get<AdminOverview>("/dashboard/overview");
  return data;
}
