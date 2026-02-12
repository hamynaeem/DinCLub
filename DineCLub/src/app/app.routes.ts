import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { Cashier } from './components/cashier/cashier';
import { Category } from './components/category/category';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./components/login/login').then(m => m.LoginComponent) },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'new-order',
    loadComponent: () => import('./components/new-order/new-order').then(m => m.NewOrderComponent),
    canActivate: [authGuard]
  },
  {
    path: 'orders',
    loadComponent: () => import('./components/orders/orders').then(m => m.OrdersComponent),
    canActivate: [authGuard]
  },
  {
    path: 'tables',
    loadComponent: () => import('./components/tables/tables').then(m => m.TablesComponent),
    canActivate: [authGuard]
  },
  {
    path: 'menu',
    loadComponent: () => import('./components/menu/menu').then(m => m.MenuComponent),
    canActivate: [authGuard]
  },
  {
    path: 'cashier',
    component: Cashier,
    canActivate: [authGuard]
  },
  {
    path: 'hall',
    loadComponent: () => import('./components/hall/hall').then(m => m.Hall),
    canActivate: [authGuard]
  },
  {
    path: 'categories',
   component: Category,
    canActivate: [authGuard]
  },

  { path: '**', redirectTo: '/login' }
];
