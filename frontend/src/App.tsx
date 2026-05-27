import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Lazy-loaded pages
const CustomerDashboardPage = lazy(() => import('./pages/customer/CustomerDashboardPage'));
const MyOrdersPage = lazy(() => import('./pages/customer/MyOrdersPage'));
const OrderDetailPage = lazy(() => import('./pages/customer/OrderDetailPage'));
const MyLicensesPage = lazy(() => import('./pages/customer/MyLicensesPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/ProductsPage'));
const CreateProductPage = lazy(() => import('./pages/admin/CreateProduct'));
const AdminOrdersPage = lazy(() => import('./pages/admin/OrdersPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const HomePage = lazy(() => import('./pages/public/HomePage'));
const ProductsPage = lazy(() => import('./pages/public/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/public/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/public/CartPage'));
const CheckoutPage = lazy(() => import('./pages/public/CheckoutPage'));

// Tickets
const TicketsPage = lazy(() => import('./pages/customer/TicketsPage'));
const CreateTicketPage = lazy(() => import('./pages/customer/CreateTicketPage'));
const TicketDetailPage = lazy(() => import('./pages/customer/TicketDetailPage'));
const AdminTicketsInboxPage = lazy(() => import('./pages/admin/TicketsInboxPage'));
const AdminTicketDetailPage = lazy(() => import('./pages/admin/AdminTicketDetailPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

// Page loading fallback
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-text-muted">Memuat halaman...</p>
      </div>
    </div>
  );
}

const router = createBrowserRouter([
  // Public routes with Layout
  {
    element: <PublicLayout />,
    children: [
      {
        path: '/',
        element: <Suspense fallback={<PageLoader />}><HomePage /></Suspense>,
      },
      {
        path: '/products',
        element: <Suspense fallback={<PageLoader />}><ProductsPage /></Suspense>,
      },
      {
        path: '/products/:slug',
        element: <Suspense fallback={<PageLoader />}><ProductDetailPage /></Suspense>,
      },
      {
        path: '/cart',
        element: <Suspense fallback={<PageLoader />}><CartPage /></Suspense>,
      },
      {
        path: '/checkout',
        element: <Suspense fallback={<PageLoader />}><CheckoutPage /></Suspense>,
      },
    ],
  },

  // Auth routes
  {
    path: '/login',
    element: <Suspense fallback={<PageLoader />}><LoginPage /></Suspense>,
  },
  {
    path: '/register',
    element: <Suspense fallback={<PageLoader />}><RegisterPage /></Suspense>,
  },

  // Customer routes
  {
    element: <ProtectedRoute><CustomerLayout /></ProtectedRoute>,
    children: [
      {
        path: '/dashboard',
        element: <Suspense fallback={<PageLoader />}><CustomerDashboardPage /></Suspense>,
      },
      {
        path: '/orders',
        element: <Suspense fallback={<PageLoader />}><MyOrdersPage /></Suspense>,
      },
      {
        path: '/orders/:id',
        element: <Suspense fallback={<PageLoader />}><OrderDetailPage /></Suspense>,
      },
      {
        path: '/licenses',
        element: <Suspense fallback={<PageLoader />}><MyLicensesPage /></Suspense>,
      },
      {
        path: '/tickets',
        element: <Suspense fallback={<PageLoader />}><TicketsPage /></Suspense>,
      },
      {
        path: '/tickets/new',
        element: <Suspense fallback={<PageLoader />}><CreateTicketPage /></Suspense>,
      },
      {
        path: '/tickets/:id',
        element: <Suspense fallback={<PageLoader />}><TicketDetailPage /></Suspense>,
      },
    ],
  },

  // Admin routes
  {
    path: '/admin',
    element: <ProtectedRoute requireAdmin={true}><AdminLayout /></ProtectedRoute>,
    children: [
      {
        index: true,
        element: <Suspense fallback={<PageLoader />}><AdminDashboardPage /></Suspense>,
      },
      {
        path: 'products',
        element: <Suspense fallback={<PageLoader />}><AdminProductsPage /></Suspense>,
      },
      {
        path: 'products/new',
        element: <Suspense fallback={<PageLoader />}><CreateProductPage /></Suspense>,
      },
      {
        path: 'orders',
        element: <Suspense fallback={<PageLoader />}><AdminOrdersPage /></Suspense>,
      },
      {
        path: 'tickets',
        element: <Suspense fallback={<PageLoader />}><AdminTicketsInboxPage /></Suspense>,
      },
      {
        path: 'tickets/:id',
        element: <Suspense fallback={<PageLoader />}><AdminTicketDetailPage /></Suspense>,
      },
    ],
  },
]);

import { AuthProvider } from './stores/auth.store';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
