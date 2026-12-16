import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, from, map, of, switchMap } from 'rxjs';
import {
  ORDER_STATUS_LABELS,
  Order,
  OrderStatus,
  PAYMENT_METHOD_LABELS,
  formatOrderNumber,
} from '../../../core/models/order';
import { OrderService } from '../../../core/services/order-service';
import { buildCustomerWhatsAppUrl } from '../../../core/utils/whatsapp-message';
import { AdminNav } from '../admin-nav/admin-nav';

type StatusFilter = OrderStatus | 'all';
type OrderAction = 'complete' | 'cancel' | 'reopen';
type AdminOrder = Order & { contactUrl: string | null };

@Component({
  selector: 'app-admin-orders',
  imports: [CurrencyPipe, DatePipe, AdminNav],
  templateUrl: './admin-orders.html',
})
export class AdminOrders {
  private readonly orderService = inject(OrderService);
  private readonly refresh = signal(0);

  protected readonly orders = toSignal(
    toObservable(this.refresh).pipe(
      switchMap(() =>
        from(this.orderService.getAll()).pipe(
          map((list): AdminOrder[] =>
            list.map((order) => ({ ...order, contactUrl: buildCustomerWhatsAppUrl(order) })),
          ),
          catchError((error) => {
            console.error('No se pudieron cargar los pedidos', error);
            return of([] as AdminOrder[]);
          }),
        ),
      ),
    ),
    { initialValue: null },
  );

  protected readonly filter = signal<StatusFilter>('pending');
  protected readonly busyId = signal<number | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly statusLabels = ORDER_STATUS_LABELS;
  protected readonly paymentLabels = PAYMENT_METHOD_LABELS;
  protected readonly formatNumber = formatOrderNumber;

  protected readonly statusClasses: Record<OrderStatus, string> = {
    pending: 'bg-amber-100 text-amber-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-200 text-gray-700',
  };

  protected readonly filters: { value: StatusFilter; label: string }[] = [
    { value: 'pending', label: 'Pendientes' },
    { value: 'completed', label: 'Completados' },
    { value: 'cancelled', label: 'Cancelados' },
    { value: 'all', label: 'Todos' },
  ];

  protected readonly pendingCount = computed(
    () => this.orders()?.filter((order) => order.status === 'pending').length ?? 0,
  );

  protected readonly visibleOrders = computed(() => {
    const list = this.orders();
    if (!list) {
      return null;
    }
    const filter = this.filter();
    return filter === 'all' ? list : list.filter((order) => order.status === filter);
  });

  protected async run(order: AdminOrder, action: OrderAction): Promise<void> {
    const number = formatOrderNumber(order.id);
    const messages: Record<OrderAction, string> = {
      complete: `¿Marcar ${number} como completado? Se descontarán sus productos del inventario.`,
      cancel: `¿Cancelar ${number}?`,
      reopen:
        order.status === 'completed'
          ? `¿Reabrir ${number}? Se devolverán sus productos al inventario.`
          : `¿Reabrir ${number}? Volverá a quedar pendiente.`,
    };
    if (!confirm(messages[action])) {
      return;
    }

    this.busyId.set(order.id);
    this.errorMessage.set(null);

    try {
      if (action === 'complete') {
        await this.orderService.complete(order.id);
      } else if (action === 'cancel') {
        await this.orderService.cancel(order.id);
      } else {
        await this.orderService.reopen(order.id);
      }
    } catch (error) {
      this.errorMessage.set(this.describe(error));
    } finally {
      this.busyId.set(null);
      this.refresh.update((n) => n + 1);
    }
  }

  private describe(error: unknown): string {
    const message = (error as { message?: string } | null)?.message ?? '';
    switch (message) {
      case 'insufficient_stock':
        return 'No hay stock suficiente para completar este pedido. Ajusta el inventario del producto y vuelve a intentarlo.';
      case 'invalid_status':
        return 'El pedido ya había cambiado de estado. Se recargó la lista.';
      case 'product_missing':
        return 'Este pedido incluye un producto que ya no existe, así que no se puede completar. Cancélalo.';
      case 'not_authorized':
        return 'No tienes permiso para hacer esto.';
      case 'order_not_found':
        return 'No se encontró el pedido.';
      default:
        return 'No se pudo actualizar el pedido. Inténtalo de nuevo.';
    }
  }
}