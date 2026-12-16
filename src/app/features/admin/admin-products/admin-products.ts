import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { CATEGORIES } from '../../../core/config/categories';
import { Product } from '../../../core/models/product';
import { ProductImageService } from '../../../core/services/product-image-service';
import { ProductService } from '../../../core/services/product-service';
import { AdminNav } from '../admin-nav/admin-nav';

@Component({
  selector: 'app-admin-products',
  imports: [CurrencyPipe, RouterLink, AdminNav],
  templateUrl: './admin-products.html',
})
export class AdminProducts {
  private readonly products = inject(ProductService);
  private readonly images = inject(ProductImageService);

  private readonly refresh = signal(0);

  protected readonly items = toSignal(
    toObservable(this.refresh).pipe(switchMap(() => this.products.getAll())),
    { initialValue: null },
  );

  protected readonly busyId = signal<number | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  private readonly categoryNames = new Map(CATEGORIES.map((c) => [c.slug, c.name]));

  protected categoryName(slug: string): string {
    return this.categoryNames.get(slug) ?? slug;
  }

  protected async toggleVisible(product: Product): Promise<void> {
    this.busyId.set(product.id);
    this.errorMessage.set(null);
    try {
      await this.products.setVisible(product.id, !product.visible);
      this.refresh.update((n) => n + 1);
    } catch {
      this.errorMessage.set('No se pudo cambiar la visibilidad del producto.');
    } finally {
      this.busyId.set(null);
    }
  }

  protected async remove(product: Product): Promise<void> {
    if (!confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    this.busyId.set(product.id);
    this.errorMessage.set(null);

    try {
      await this.products.delete(product.id);
      await this.images.remove(product.image);
      this.refresh.update((n) => n + 1);
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      this.errorMessage.set(
        code === '23503'
          ? 'Este producto tiene pedidos y no se puede eliminar. Ocúltalo en su lugar.'
          : 'No se pudo eliminar el producto.',
      );
    } finally {
      this.busyId.set(null);
    }
  }
}