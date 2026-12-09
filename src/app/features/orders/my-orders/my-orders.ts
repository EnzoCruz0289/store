import { Component, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, defer, from, map, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ORDER_STATUS_LABELS,
  Order,
  PAYMENT_METHOD_LABELS,
  formatOrderNumber,
} from '../../../core/models/order';
import { AuthService } from '../../../core/services/auth-service';
import { OrderService } from '../../../core/services/order-service';
import { buildWhatsAppUrl } from '../../../core/utils/whatsapp-message';

@Component({
  selector: 'app-my-orders',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './my-orders.html',
})
export class MyOrders {
  private readonly auth = inject(AuthService);
  private readonly orderService = inject(OrderService);

  protected readonly statusLabels = ORDER_STATUS_LABELS;
  protected readonly paymentLabels = PAYMENT_METHOD_LABELS;
  protected readonly formatNumber = formatOrderNumber;

  protected readonly orders = toSignal(
    defer(() => {
      const userId = this.auth.user()?.id;
      return userId ? from(this.orderService.getMine(userId)) : of([] as Order[]);
    }).pipe(
      map((list) =>
        list.map((order) => ({
          ...order,
          whatsappUrl: buildWhatsAppUrl(environment.whatsappNumber, order),
        })),
      ),
      catchError((error) => {
        console.error('No se pudieron cargar los pedidos', error);
        return of([]);
      }),
    ),
    { initialValue: null },
  );
}