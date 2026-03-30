import type { RouteObject } from 'react-router';

import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

import { AuthGuard } from 'src/routes/components/auth-guard';

import { AuthLayout } from 'src/layouts/auth';
import { DashboardLayout } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

export const DashboardPage = lazy(() => import('src/pages/dashboard'));
export const BlogPage = lazy(() => import('src/pages/blog'));
export const UserPage = lazy(() => import('src/pages/user'));
export const SignInPage = lazy(() => import('src/pages/sign-in'));
export const RegisterPage = lazy(() => import('src/pages/register'));
export const ProductsPage = lazy(() => import('src/pages/products'));
export const EntradaPage = lazy(() => import('src/pages/entrada'));
export const SaidaPage = lazy(() => import('src/pages/saida'));
export const CategoriasPage = lazy(() => import('src/pages/categorias'));
export const NovaEntradaPage = lazy(() => import('src/pages/nova-entrada'));
export const NovaSaidaPage = lazy(() => import('src/pages/nova-saida'));
export const NovaCategoriaPage = lazy(() => import('src/pages/nova-categoria'));
export const EditarEntradaPage = lazy(() => import('src/pages/editar-entrada'));
export const EditarSaidaPage = lazy(() => import('src/pages/editar-saida'));
export const Page404 = lazy(() => import('src/pages/page-not-found'));

const renderFallback = () => (
  <Box
    sx={{
      display: 'flex',
      flex: '1 1 auto',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <LinearProgress
      sx={{
        width: 1,
        maxWidth: 320,
        bgcolor: (theme) => varAlpha(theme.vars.palette.text.primaryChannel, 0.16),
        [`& .${linearProgressClasses.bar}`]: { bgcolor: 'text.primary' },
      }}
    />
  </Box>
);

export const routesSection: RouteObject[] = [
  {
    element: (
      <AuthGuard>
        <DashboardLayout>
          <Suspense fallback={renderFallback()}>
            <Outlet />
          </Suspense>
        </DashboardLayout>
      </AuthGuard>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'user', element: <UserPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'entrada', element: <EntradaPage /> },
      { path: 'entrada/nova', element: <NovaEntradaPage /> },
      { path: 'entrada/:id', element: <EditarEntradaPage /> },
      { path: 'saida', element: <SaidaPage /> },
      { path: 'saida/nova', element: <NovaSaidaPage /> },
      { path: 'saida/:id', element: <EditarSaidaPage /> },
      { path: 'categorias', element: <CategoriasPage /> },
      { path: 'categorias/nova', element: <NovaCategoriaPage /> },
      { path: 'blog', element: <BlogPage /> },
    ],
  },
  {
    path: 'sign-in',
    element: (
      <AuthLayout>
        <SignInPage />
      </AuthLayout>
    ),
  },
  {
    path: 'register',
    element: (
      <AuthLayout>
        <RegisterPage />
      </AuthLayout>
    ),
  },
  {
    path: '404',
    element: <Page404 />,
  },
  { path: '*', element: <Page404 /> },
];
