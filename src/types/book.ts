export interface Topic {
  name: string;
  q: string;
}

export interface Book {
  id: string;
  title: string;
  subtitle: string;
  authors: string[];
  year: string;
  isbn: string;
  description: string;
  topic: string;
  categories: string[];
  language: string;
  rating: number;
  ratingsCount: number;
  priceValue: number;
  price: string;
  buyLink: string;
  cover: string;
  bigCover: string;
}

export interface CartEntry {
  id: string;
  qty: number;
}

export interface CartItem {
  qty: number;
  book: Book;
}

export interface OrderItem {
  id: string;
  title: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  createdAt: string;
  date: string;
  items: OrderItem[];
  total: number;
  status: string;
  customer: string;
  email: string;
  address: string;
  paymentMethod: string;
  paymentPhone: string;
  paymentStatus: string;
}

export interface StoredUser {
  name: string;
  email: string;
  passHash: string;
  isAdmin: boolean;
}

export interface SessionUser {
  name: string;
  email: string;
  isAdmin: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  city: string;
  zip: string;
}

export interface OtpRecord {
  email: string;
  otp: string;
  from: string;
  expires: number;
}

export interface RevenueBucket {
  label: string;
  revenue: number;
  orders: number;
}

export interface OrderReport {
  daily: Order[];
  monthly: Order[];
  dailyRevenue: number;
  monthlyRevenue: number;
  lastSeven: RevenueBucket[];
  lastSixMonths: RevenueBucket[];
}
