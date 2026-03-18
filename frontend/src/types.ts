export type User = {
  id: number;
  name: string;
  email: string;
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
