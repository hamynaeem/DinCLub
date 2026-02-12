export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  totalPrice: number;
  image: string;
  notes?: string;
}

export interface Order {
  id: string;
  table?: string;
  items: string; // For display purposes
  total: number;
  status: OrderStatus;
  waiter: string;
  customer?: string;
  phone?: string;
  hallNo?: string;
  category?: string;
  notes?: string;
  orderType: OrderType;
  timestamp: string;
  orderItems?: OrderItem[]; // Detailed items for order management
}

export interface CurrentOrder {
  table: string;
  type: OrderType;
  customer: string;
  phone?: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
}
