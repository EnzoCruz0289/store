import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Product } from '../../core/models/product';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe,RouterLink],
  templateUrl: './product-card.html',
})
export class ProductCard {
  readonly product = input.required<Product>();
}