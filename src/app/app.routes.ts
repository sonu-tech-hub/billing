import { Routes } from '@angular/router';
import { LoginPage } from '../pages/login-page/login-page';
import { DashBoard } from '../pages/dash-board/dash-board';
import { AddItems } from '../components/add-items/add-items';
import { GenerateBill } from '../components/generate-bill/generate-bill';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginPage },
  {
    path: 'dashboard',
    component: DashBoard,
    canActivate: [authGuard],
    children: [
      { path: 'add-items', component: AddItems, canActivate: [authGuard] }
    ]
  },
  { path: 'generate-bill', component: GenerateBill, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];
