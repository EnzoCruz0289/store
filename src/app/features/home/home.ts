import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { CATEGORIES } from '../../core/config/categories';
import { ProductService } from '../../core/services/product-service';
import { ProductCard } from '../../shared/product-card/product-card';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductCard],
  templateUrl: './home.html',
})
export class Home {
  private readonly products = inject(ProductService);

  readonly categories = CATEGORIES;

  /** Los 8 productos más recientes con stock. undefined = cargando. */
  readonly latest = toSignal(
    this.products.search({
      sort: 'recientes',
      inStockOnly: true,
      page: 1,
      pageSize: 8,
    }),
  );
}