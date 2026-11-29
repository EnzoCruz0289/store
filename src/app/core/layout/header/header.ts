import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CATEGORIES } from '../../config/categories';
import { CartService } from '../../services/cart-service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
})
export class Header {
  protected readonly categories = CATEGORIES;
  protected readonly menuOpen = signal(false);
  protected readonly cart = inject(CartService);

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }
}