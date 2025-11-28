import { Routes } from '@angular/router';
import { LoginPage } from '../pages/login-page/login-page';
import { DashBoard } from '../pages/dash-board/dash-board';
import { AddItems } from '../components/add-items/add-items';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginPage },
  {
    path: 'dashboard',
    component: DashBoard,
    children: [
      { path: 'add-items', component: AddItems }
    ]
  }
];
