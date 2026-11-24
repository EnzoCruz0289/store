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
    path: '**',
    title: 'No encontrado',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];