export interface User {
  id: number;
  username: string;
  role: 'admin' | 'member';
  theme_color?: string;
}

export interface Plan {
  id: number;
  name: string;
  price: number;
  duration_months: number;
  description: string;
}

export interface Member {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  email: string;
  address: string;
  photo_url: string;
  weight?: number;
  height?: number;
  theme_color?: string;
  plan_id: number;
  plan_name?: string;
  start_date: string;
  expiry_date: string;
  username?: string;
  download_count?: number;
}

export interface Payment {
  id: number;
  member_id: number;
  member_name?: string;
  amount: number;
  date: string;
  status: string;
}

export interface Attendance {
  id: number;
  member_id: number;
  member_name?: string;
  date: string;
  time: string;
  status: string;
  verified: number;
}

export interface GymSettings {
  id: number;
  name: string;
  contact: string;
  address: string;
  email: string;
  whatsapp: string;
}

export interface GalleryImage {
  id: number;
  url: string;
  caption: string;
}

export interface DashboardStats {
  totalMembers: number;
  activeMembers: number;
  expiredMembers: number;
  todayAttendance: number;
  totalRevenue: number;
  monthlyRevenue: { month: string; total: number }[];
}
