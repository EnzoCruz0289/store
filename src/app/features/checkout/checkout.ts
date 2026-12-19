import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { OrderResult, PaymentMethod, formatOrderNumber } from '../../core/models/order';
import { AuthService } from '../../core/services/auth-service';
import { CartService } from '../../core/services/cart-service';
import { OrderService } from '../../core/services/order-service';
import { buildWhatsAppUrl } from '../../core/utils/whatsapp-message';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, CurrencyPipe, RouterLink],
  templateUrl: './checkout.html',
})
export class Checkout {
  protected readonly cart = inject(CartService);
  protected readonly auth = inject(AuthService);
  private readonly orders = inject(OrderService);
  private readonly fb = inject(FormBuilder);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly orderNumber = signal<string | null>(null);
  protected readonly orderTotal = signal(0);
  protected readonly whatsappUrl = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    phone: ['', [Validators.required, Validators.pattern(/^3\d{9}$/)]],
    address: ['', [Validators.required, Validators.minLength(5)]],
    city: ['', [Validators.required]],
    notes: [''],
    paymentMethod: ['cod' as PaymentMethod, [Validators.required]],
    acceptTerms: [false, [Validators.requiredTrue]],
  });

  protected hasError(field: string, error: string): boolean {
    const control = this.form.get(field);
    return !!control && control.touched && control.hasError(error);
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.cart.items().length === 0) {
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    let result: OrderResult;
    try {
      const value = this.form.getRawValue();
      result = await this.orders.create({
        fullName: value.fullName.trim(),
        phone: value.phone,
        address: value.address.trim(),
        city: value.city.trim(),
        notes: value.notes.trim(),
        paymentMethod: value.paymentMethod,
        items: this.cart.items().map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });
    } catch (error) {
      this.errorMessage.set(this.describe(error));
      this.submitting.set(false);
      return;
    }

    // El pedido ya está guardado: a partir de aquí nada puede parecer un fallo del pedido.
    this.orderTotal.set(result.total);
    this.orderNumber.set(formatOrderNumber(result.id));
    this.cart.clear();

    try {
      const order = await this.orders.getById(result.id);
      this.whatsappUrl.set(buildWhatsAppUrl(environment.whatsappNumber, order));
    } catch (error) {
      console.error('No se pudo preparar el enlace de WhatsApp', error);
    } finally {
      this.submitting.set(false);
    }
  }

  private describe(error: unknown): string {
    const message = (error as { message?: string } | null)?.message ?? '';
    switch (message) {
      case 'product_unavailable':
        return 'Alguno de los productos de tu carrito ya no está disponible. Revisa tu carrito.';
      case 'not_authenticated':
        return 'Tu sesión expiró. Inicia sesión de nuevo.';
      case 'invalid_input':
        return 'Revisa los datos de envío: algún campo no es válido.';
      case 'invalid_items':
        return 'Tu carrito tiene cantidades no válidas.';
      case 'insufficient_stock':
        return 'No hay unidades suficientes de algún producto de tu carrito. Reduce la cantidad o elimínalo.';
      default:
        return 'No se pudo registrar el pedido. Inténtalo de nuevo.';
    }
  }
}