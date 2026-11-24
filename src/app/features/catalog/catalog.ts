import { Component, computed, input } from '@angular/core';
import { CATEGORIES } from '../../core/config/categories';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.html',
})
export class Catalog {
  readonly slug = input.required<string>();

  protected readonly category = computed(() =>
    CATEGORIES.find((c) => c.slug === this.slug()),
  );
}