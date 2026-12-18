import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CATEGORIES } from '../../config/categories';
import { AuthService } from '../../services/auth-service';
import { CartService } from '../../services/cart-service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
})
export class Header {
  protected readonly categories = CATEGORIES;
  protected readonly cart = inject(CartService);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly menuOpen = signal(false);

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected search(term: string): void {
    this.menuOpen.set(false);
    void this.router.navigate(['/buscar'], {
      queryParams: { q: term.trim() || null },
    });
  }
  
  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    this.menuOpen.set(false);
    await this.router.navigateByUrl('/');
  }
}