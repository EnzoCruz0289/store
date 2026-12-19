import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards/auth-guards';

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
    path: 'buscar', loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog)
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
  canActivate: [authGuard],
  loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout),
  },
  {
  path: 'mis-pedidos',
  title: 'Mis pedidos',
  canActivate: [authGuard],
  loadComponent: () => import('./features/orders/my-orders/my-orders').then((m) => m.MyOrders),
  },
  {
  path: 'login',
  title: 'Iniciar sesión',
  loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'registro',
    title: 'Crear cuenta',
    loadComponent: () =>
      import('./features/auth/register/register').then((m) => m.Register),
  },
  { path: 'olvide-contrasena', loadComponent: () => import('./features/auth/forgot-password/forgot-password').then((m) => m.ForgotPassword) },
{ path: 'nueva-contrasena', loadComponent: () => import('./features/auth/update-password/update-password').then((m) => m.UpdatePassword) },
{ path: 'privacidad', loadComponent: () => import('./features/legal/privacy/privacy').then((m) => m.Privacy) },
{ path: 'terminos', loadComponent: () => import('./features/legal/terms/terms').then((m) => m.Terms) },
{ path: 'devoluciones', loadComponent: () => import('./features/legal/returns/returns').then((m) => m.Returns) },
  {
    path: 'admin',
    title: 'Administración',
    canActivate: [adminGuard],
    children: [
    {
      path: '',
      title: 'Productos',
      loadComponent: () =>
        import('./features/admin/admin-products/admin-products').then((m) => m.AdminProducts),
    },
    {
      path: 'pedidos',
      title: 'Pedidos',
      loadComponent: () =>
        import('./features/admin/admin-orders/admin-orders').then((m) => m.AdminOrders),
    },
    {
      path: 'productos/nuevo',
      title: 'Nuevo producto',
      loadComponent: () =>
        import('./features/admin/product-form/product-form').then((m) => m.ProductForm),
    },
    {
      path: 'productos/:id/editar',
      title: 'Editar producto',
      loadComponent: () =>
        import('./features/admin/product-form/product-form').then((m) => m.ProductForm),
    },
  ],
},
  {
    path: '**',
    title: 'No encontrado',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];