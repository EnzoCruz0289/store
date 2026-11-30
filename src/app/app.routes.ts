import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Inicio',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'categoria/:slug',
    title: 'Catálogo',
    loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog),
  },
  {
    path: 'producto/:id',
    title: 'Detalle del producto',
  loadComponent: () =>
    import('./features/product-detail/product-detail').then((m) => m.ProductDetail),
  },
  {
  path: 'carrito',
  title: 'Carrito',
  loadComponent: () => import('./features/cart/cart').then((m) => m.Cart),
  },
  {
  path: 'checkout',
  title: 'Finalizar compra',
  loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: '**',
    title: 'No encontrado',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];