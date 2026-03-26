import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "@/components";
import AdminRoute from "@/components/auth/AdminRoute";
import {
  Home,
  DesignSystem,
  ProductList,
  ProductDetail,
  PriceList,
  CustomerList,
  CustomerDetail,
  UserList,
  CreateUser,
  OrderList,
  OrderDetail,
  EventList,
  PaymentList,
} from "@/pages";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      // Home
      {
        path: "/",
        element: <Home />,
      },
      // Design System
      {
        path: "/design-system",
        element: <DesignSystem />,
      },
      // Productos
      {
        path: "/productos",
        element: <ProductList />,
      },
      {
        path: "/productos/:id",
        element: <ProductDetail />,
      },
      // Precios
      {
        path: "/precios",
        element: <PriceList />,
      },
      // Clientes (admin only)
      {
        path: "/clientes",
        element: (
          <AdminRoute>
            <CustomerList />
          </AdminRoute>
        ),
      },
      {
        path: "/clientes/:id",
        element: (
          <AdminRoute>
            <CustomerDetail />
          </AdminRoute>
        ),
      },
      // Usuarios (admin only)
      {
        path: "/usuarios",
        element: (
          <AdminRoute>
            <UserList />
          </AdminRoute>
        ),
      },
      {
        path: "/usuarios/crear",
        element: (
          <AdminRoute>
            <CreateUser />
          </AdminRoute>
        ),
      },
      // Pedidos
      {
        path: "/pedidos",
        element: <OrderList />,
      },
      {
        path: "/pedidos/nuevo",
        element: <OrderDetail />,
      },
      {
        path: "/pedidos/:id",
        element: <OrderDetail />,
      },
      // Eventos
      {
        path: "/eventos",
        element: <EventList />,
      },
      // Cobros
      {
        path: "/cobros",
        element: <PaymentList />,
      },
    ],
  },
]);

export default router;
