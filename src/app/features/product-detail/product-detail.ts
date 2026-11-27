import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ProductService } from '../../core/services/product-service';

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-detail.html',
})
export class ProductDetail {
  private readonly productService = inject(ProductService);

  readonly id = input.required<string>();

  private readonly numericId = computed(() => Number(this.id()));

  protected readonly product = toSignal(
    toObservable(this.numericId).pipe(
      switchMap((id) => this.productService.getById(id)),
    ),
    { initialValue: null },
  );
}