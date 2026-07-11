import { createBrowserRouter } from 'react-router-dom';

import { RequireAuth } from '../features/auth/require-auth';
import { RequireAdmin } from '../features/auth/require-admin';
import { AppLayout } from '../layouts/app-layout';
import { LoginPage } from '../pages/auth/login-page';
import { CreateDayBookPage } from '../pages/accounting/create-day-book-page';
import { DayBookListPage } from '../pages/accounting/day-book-list-page';
import { DayBookViewPage } from '../pages/accounting/day-book-view-page';
import { DashboardPage } from '../pages/dashboard/dashboard-page';
import { ModulePage } from '../pages/module-page';
import { UsersPage } from '../pages/masters/users-page';
import { RolesPage } from '../pages/masters/roles-page';
import { CustomersPage } from '../pages/masters/customers-page';
import { SuppliersPage } from '../pages/masters/suppliers-page';
import { ProductsPage } from '../pages/masters/products-page';
import { ProductCategoriesPage } from '../pages/masters/product-categories-page';
import { ExpenseParticularsPage } from '../pages/masters/expense-particulars-page';
import { IncomeParticularsPage } from '../pages/masters/income-particulars-page';
import { ExpensesPage } from '../pages/accounting/expenses-page';
import { IncomesPage } from '../pages/accounting/incomes-page';
import { ProfilePage } from '../pages/profile/profile-page';
import { CompanyPage } from '../pages/settings/company-page';

export const router = createBrowserRouter([
  {
    element: <RequireAuth />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: 'accounting/day-book/create',
            element: <CreateDayBookPage />,
          },
          {
            path: 'accounting/day-book/:date/edit',
            element: <CreateDayBookPage />,
          },
          {
            path: 'accounting/day-book',
            element: <DayBookListPage />,
          },
          {
            path: 'accounting/day-book/:date',
            element: <DayBookViewPage />,
          },
          {
            path: 'general-payment/expenses',
            element: <ExpensesPage />,
          },
          {
            path: 'general-payment/incomes',
            element: <IncomesPage />,
          },
          {
            path: 'masters/users',
            element: <UsersPage />,
          },
          {
            path: 'masters/customers',
            element: <CustomersPage />,
          },
          {
            path: 'masters/suppliers',
            element: <SuppliersPage />,
          },
          {
            path: 'masters/products',
            element: <ProductsPage />,
          },
          {
            path: 'masters/product-categories',
            element: <ProductCategoriesPage />,
          },
          {
            path: 'masters/expense-particulars',
            element: <ExpenseParticularsPage />,
          },
          {
            path: 'masters/income-particulars',
            element: <IncomeParticularsPage />,
          },
          {
            path: 'profile',
            element: <ProfilePage />,
          },
          {
            element: <RequireAdmin />,
            children: [
              {
                path: 'settings/roles',
                element: <RolesPage />,
              },
            ],
          },
          ...['masters', 'accounting', 'general-payment', 'sales', 'purchase', 'inventory', 'reports', 'settings'].map((path) => ({
            path,
            element: <ModulePage />,
          })),
          {
            path: 'settings/company',
            element: <CompanyPage />,
          },
        ],
      },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
]);
