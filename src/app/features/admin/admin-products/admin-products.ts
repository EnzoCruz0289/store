import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { CATEGORIES } from '../../../core/config/categories';
import { Product } from '../../../core/models/product';
import { ProductImageService } from '../../../core/services/product-image-service';
import { ProductService } from '../../../core/services/product-service';

@Component({
  selector: 'app-admin-products',
  imports: [CurrencyPipe, RouterLink],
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

  protected readonly deletingId = signal<number | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  private readonly categoryNames = new Map(CATEGORIES.map((c) => [c.slug, c.name]));

  protected categoryName(slug: string): string {
    return this.categoryNames.get(slug) ?? slug;
  }

  protected async remove(product: Product): Promise<void> {
    if (!confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    this.deletingId.set(product.id);
    this.errorMessage.set(null);

    try {
      await this.products.delete(product.id);
      await this.images.remove(product.image);
      this.refresh.update((n) => n + 1);
    } catch {
      this.errorMessage.set('No se pudo eliminar el producto.');
    } finally {
      this.deletingId.set(null);
    }
  }
}