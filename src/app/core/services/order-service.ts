import { Injectable, inject } from '@angular/core';
import { Order, OrderRequest, OrderResult, OrderStatus, PaymentMethod } from '../models/order';
import { SupabaseService } from './supabase-service';

const ORDER_COLUMNS =
  'id, status, total, created_at, payment_method, customer_name, phone, address, city, notes, ' +
  'order_items(product_name, unit_price, quantity)';

interface OrderRow {
  id: number;
  status: OrderStatus;
  total: number;
  created_at: string;
  payment_method: PaymentMethod;
  customer_name: string;
  phone: string;
  address: string;
  city: string;
  notes: string | null;
  order_items: { product_name: string; unit_price: number; quantity: number }[];
}

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    status: row.status,
    total: row.total,
    createdAt: row.created_at,
    paymentMethod: row.payment_method,
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address,
    city: row.city,
    notes: row.notes ?? undefined,
    items: row.order_items.map((item) => ({
      productName: item.product_name,
      unitPrice: item.unit_price,
      quantity: item.quantity,
    })),
  };
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly supabase = inject(SupabaseService).client;

  async create(request: OrderRequest): Promise<OrderResult> {
    const { data, error } = await this.supabase.rpc('create_order', {
      p_items: request.items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
      })),
      p_customer_name: request.fullName,
      p_phone: request.phone,
      p_address: request.address,
      p_city: request.city,
      p_notes: request.notes,
      p_payment_method: request.paymentMethod,
    });
    if (error) throw error;
    return data as OrderResult;
  }

  async getById(id: number): Promise<Order> {
    const { data, error } = await this.supabase
      .from('orders')
      .select(ORDER_COLUMNS)
      .eq('id', id)
      .single();
    if (error) throw error;
    return toOrder(data as unknown as OrderRow);
  }

  async getMine(userId: string): Promise<Order[]> {
    const { data, error } = await this.supabase
      .from('orders')
      .select(ORDER_COLUMNS)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data as unknown as OrderRow[]).map(toOrder);
  }
}