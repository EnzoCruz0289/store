import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { CATEGORIES } from '../../core/config/categories';
import { ProductService } from '../../core/services/product-service';
import { ProductCard } from '../../shared/product-card/product-card';

@Component({
  selector: 'app-catalog',
  imports: [ProductCard],
  templateUrl: './catalog.html',
})
export class Catalog {
  private readonly productService = inject(ProductService);

  readonly slug = input.required<string>();

  protected readonly category = computed(() =>
    CATEGORIES.find((c) => c.slug === this.slug()),
  );

  protected readonly products = toSignal(
    toObservable(this.slug).pipe(
      switchMap((slug) => this.productService.getByCategory(slug)),
    ),
    { initialValue: [] },
  );
}