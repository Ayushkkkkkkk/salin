export type User = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
};

export type FoodItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  isAvailable: boolean;
};

export type CartItem = {
  id: number;
  quantity: number;
  foodItemId: number;
  foodItem: FoodItem;
};

export type CartResponse = {
  items: CartItem[];
  total: number;
};

export type OrderItem = {
  id: number;
  foodName: string;
  category: string;
  quantity: number;
  priceAtPurchase: number;
};

export type Order = {
  id: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
};

export type AdminDashboard = {
  stats: {
    users: number;
    foods: number;
    orders: number;
    revenue: number;
  };
  recentOrders: Array<
    Order & {
      user: { id: number; name: string; email: string };
    }
  >;
};

export type AdminOrder = Order & {
  user: { id: number; name: string; email: string };
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
};
