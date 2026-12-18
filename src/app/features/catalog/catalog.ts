import { ProductCard } from '../../shared/product-card/product-card';
import { CATEGORIES } from '../../core/config/categories';
import { Component, computed, effect, inject, input } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { of, switchMap } from 'rxjs';

import {
  PRODUCT_SORT_LABELS,
  ProductPage,
  ProductQuery,
  ProductSort,
} from '../../core/models/product';
import { ProductService } from '../../core/services/product-service';

const PAGE_SIZE = 12;
const SORT_OPTIONS = Object.keys(PRODUCT_SORT_LABELS) as ProductSort[];
const EMPTY_PAGE: ProductPage = { items: [], total: 0, failed: false };

/** Solo acepta enteros de hasta 9 dígitos. Todo lo demás se ignora. */
function parsePrice(value: string | undefined): number | undefined {
  return value && /^\d{1,9}$/.test(value) ? Number(value) : undefined;
}

@Component({
  selector: 'app-catalog',
  imports: [ReactiveFormsModule, RouterLink, ProductCard],
  templateUrl: './catalog.html',
})
export class Catalog {
  private readonly products = inject(ProductService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  // Estos inputs se llenan solos desde la URL (withComponentInputBinding).
  // Los parámetros de la URL siempre llegan como texto, y pueden no venir (undefined).
  readonly slug = input<string>();
  readonly q = input<string>();
  readonly orden = input<string>();
  readonly min = input<string>();
  readonly max = input<string>();
  readonly stock = input<string>();
  readonly pagina = input<string>();

  readonly sortOptions = SORT_OPTIONS;
  readonly sortLabels = PRODUCT_SORT_LABELS;

  /** La URL ya "validada": si alguien la manipula, cae a valores seguros. */
  readonly query = computed<ProductQuery>(() => {
    const orden = this.orden();
    const sort: ProductSort = SORT_OPTIONS.includes(orden as ProductSort)
      ? (orden as ProductSort)
      : 'recientes';
    const page = Number(this.pagina());

    return {
      categorySlug: this.slug(),
      search: this.q()?.trim() || undefined,
      sort,
      minPrice: parsePrice(this.min()),
      maxPrice: parsePrice(this.max()),
      inStockOnly: this.stock() === 'si',
      page: Number.isInteger(page) && page >= 1 ? page : 1,
      pageSize: PAGE_SIZE,
    };
  });

  readonly category = computed(() => CATEGORIES.find((c) => c.slug === this.slug()));
  readonly unknownCategory = computed(() => !!this.slug() && !this.category());

  readonly title = computed(() => {
    if (this.unknownCategory()) return 'Categoría no encontrada';
    const category = this.category();
    if (category) return category.name;
    const search = this.query().search;
    return search ? `Resultados para «${search}»` : 'Todos los productos';
  });

  /** undefined = cargando por primera vez. */
  readonly result = toSignal(
    toObservable(this.query).pipe(
      switchMap((query) => {
        const known = !query.categorySlug || CATEGORIES.some((c) => c.slug === query.categorySlug);
        return known ? this.products.search(query) : of(EMPTY_PAGE);
      }),
    ),
  );

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil((this.result()?.total ?? 0) / PAGE_SIZE)),
  );
  readonly pages = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  readonly hasFilters = computed(() => {
    const q = this.query();
    return !!(q.search || q.minPrice !== undefined || q.maxPrice !== undefined || q.inStockOnly);
  });

  readonly form = this.fb.nonNullable.group({
    q: '',
    sort: 'recientes' as ProductSort,
    min: '',
    max: '',
    stock: false,
  });

  constructor() {
    // URL -> formulario (cuando cambia la URL, el formulario se actualiza)
    effect(() => {
      const q = this.query();
      this.form.patchValue(
        {
          q: q.search ?? '',
          sort: q.sort,
          min: q.minPrice?.toString() ?? '',
          max: q.maxPrice?.toString() ?? '',
          stock: q.inStockOnly,
        },
        { emitEvent: false }, // sin esto, patchValue dispararía apply() en bucle
      );
    });

    // Orden y "solo disponibles" se aplican al instante
    this.form.controls.sort.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.apply());
    this.form.controls.stock.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.apply());
  }

  /** Formulario -> URL. Los valores vacíos o por defecto se quitan para dejar la URL limpia. */
  apply(): void {
    const v = this.form.getRawValue();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: v.q.trim() || null,
        orden: v.sort === 'recientes' ? null : v.sort,
        min: v.min.trim() || null,
        max: v.max.trim() || null,
        stock: v.stock ? 'si' : null,
        pagina: null, // al cambiar filtros volvemos a la página 1
      },
      queryParamsHandling: 'merge',
    });
  }

  clear(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: null, orden: null, min: null, max: null, stock: null, pagina: null },
      queryParamsHandling: 'merge',
    });
  }
}