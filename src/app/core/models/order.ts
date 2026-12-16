export type OrderStatus = 'pending' | 'completed' | 'cancelled';
export type PaymentMethod = 'cod' | 'transfer';

export interface OrderItem {
  productName: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  total: number;
  createdAt: string;
  completedAt?: string;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
  items: OrderItem[];
}

export interface OrderRequest {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
  paymentMethod: PaymentMethod;
  items: { productId: number; quantity: number }[];
}

export interface OrderResult {
  id: number;
  total: number;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  completed: 'Completado',
  cancelled: 'Cancelado',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: 'Pago contra entrega',
  transfer: 'Transferencia bancaria',
};

export function formatOrderNumber(id: number): string {
  return `PED-${String(id).padStart(6, '0')}`;
}