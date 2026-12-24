import type { Routes } from '@angular/router';
import {
  forgeAdminAuthRoutes,
  forgeAdminContentRoutes,
  forgeAdminDashboardRoutes,
  forgeAdminMediaRoutes,
  ForgeAdminLayoutComponent,
  ForgeUsersWorkspaceComponent,
  type ForgeAdminConfig,
} from '@forge-cms/admin';
import { forgeAuthGuard } from '@forge-cms/angular';

const config: ForgeAdminConfig = {
  title: 'Andrii Pap Blog',
  brand: { imageUrl: '/favicon.svg' },
  locale: 'es',
  editor: { width: 'wide' },
};

/** The ForgeCMS admin, in Spanish, at `/admin`. Client-only (see `routeRules` in vite.config.ts). */
export const routes: Routes = [
  ...forgeAdminAuthRoutes({ signup: false, loginCode: true, locale: 'es' }),
  {
    path: '',
    component: ForgeAdminLayoutComponent,
    data: { config },
    canActivate: [forgeAuthGuard()],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      ...forgeAdminDashboardRoutes(),
      ...forgeAdminContentRoutes({
        lists: {
          posts: {
            columns: ['publishedAt', 'slug'],
            defaultSort: { field: 'publishedAt', order: 'desc' },
          },
        },
      }),
      ...forgeAdminMediaRoutes({ collections: ['media'] }),
      {
        path: 'users',
        component: ForgeUsersWorkspaceComponent,
        canActivate: [forgeAuthGuard({ roles: ['admin'] })],
      },
    ],
  },
];
