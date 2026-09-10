import { Routes } from '@angular/router'

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/landing.page').then((m) => m.LandingPage),
  },
  {
    path: 'workbench',
    loadComponent: () =>
      import('./pages/workbench.page').then((m) => m.WorkbenchPage),
  },
]
