import { json } from './lib/http.js';
import type { AppEnv } from './lib/env.js';
import {
  loginHandler,
  logoutHandler,
  meHandler,
  seedDemoAdminHandler,
} from './modules/auth/auth.handlers.js';
import {
  createDayBookEntryHandler,
  deleteDayBookEntriesHandler,
  listDayBookEntriesHandler,
  replaceDayBookEntriesHandler,
} from './modules/day-book/day-book.handlers.js';
import {
  createCompanyUserHandler,
  deactivateCompanyUserHandler,
  listCompanyUsersHandler,
  updateCompanyUserHandler,
} from './modules/users/users.handlers.js';
import {
  getMyRolePermissionsHandler,
  listRolePermissionsHandler,
  updateRolePermissionsHandler,
} from './modules/roles/roles.handlers.js';
import {
  getCompanyBrandingHandler,
  getCompanyDetailsHandler,
  updateCompanyDetailsHandler,
} from './modules/company/company.handlers.js';
import {
  createCustomerHandler,
  deleteCustomerHandler,
  listCustomersHandler,
  updateCustomerHandler,
} from './modules/customers/customers.handlers.js';
import {
  createSupplierHandler,
  deleteSupplierHandler,
  listSuppliersHandler,
  updateSupplierHandler,
} from './modules/suppliers/suppliers.handlers.js';
import {
  createProductHandler,
  deleteProductHandler,
  listProductsHandler,
  updateProductHandler,
} from './modules/products/products.handlers.js';
import {
  createProductCategoryHandler,
  deleteProductCategoryHandler,
  listProductCategoriesHandler,
  updateProductCategoryHandler,
} from './modules/product-categories/product-categories.handlers.js';
import {
  createExpenseHandler,
  deleteExpenseHandler,
  listExpensesHandler,
  updateExpenseHandler,
} from './modules/expenses/expenses.handlers.js';
import {
  createIncomeHandler,
  deleteIncomeHandler,
  listIncomesHandler,
  updateIncomeHandler,
} from './modules/incomes/incomes.handlers.js';
import {
  createExpenseParticularHandler,
  deleteExpenseParticularHandler,
  listExpenseParticularsHandler,
  updateExpenseParticularHandler,
} from './modules/expense-particulars/expense-particulars.handlers.js';
import {
  createIncomeParticularHandler,
  deleteIncomeParticularHandler,
  listIncomeParticularsHandler,
  updateIncomeParticularHandler,
} from './modules/income-particulars/income-particulars.handlers.js';

export default {
  async fetch(request, env: AppEnv) {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/api/health') {
      return json({
        ok: true,
        service: 'accounting-app-api',
        timestamp: new Date().toISOString(),
      });
    }

    if (request.method === 'POST' && url.pathname === '/api/auth/login') {
      return loginHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/auth/logout') {
      return logoutHandler({ env, request });
    }

    if (request.method === 'GET' && url.pathname === '/api/auth/me') {
      return meHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/setup/demo-admin') {
      return seedDemoAdminHandler({ env, request });
    }

    if (request.method === 'GET' && url.pathname === '/api/day-book') {
      return listDayBookEntriesHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/day-book') {
      return createDayBookEntryHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/day-book/')) {
      const entryDate = decodeURIComponent(url.pathname.replace('/api/day-book/', ''));
      return replaceDayBookEntriesHandler({ env, request }, entryDate);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/day-book/')) {
      const entryDate = decodeURIComponent(url.pathname.replace('/api/day-book/', ''));
      return deleteDayBookEntriesHandler({ env, request }, entryDate);
    }

    if (request.method === 'GET' && url.pathname === '/api/users') {
      return listCompanyUsersHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/users') {
      return createCompanyUserHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/users/')) {
      const userId = decodeURIComponent(url.pathname.replace('/api/users/', ''));
      return updateCompanyUserHandler({ env, request }, userId);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/users/')) {
      const userId = decodeURIComponent(url.pathname.replace('/api/users/', ''));
      return deactivateCompanyUserHandler({ env, request }, userId);
    }

    if (request.method === 'GET' && url.pathname === '/api/company/branding') {
      return getCompanyBrandingHandler({ env, request });
    }

    if (request.method === 'GET' && url.pathname === '/api/company') {
      return getCompanyDetailsHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname === '/api/company') {
      return updateCompanyDetailsHandler({ env, request });
    }

    if (request.method === 'GET' && url.pathname === '/api/roles/me') {
      return getMyRolePermissionsHandler({ env, request });
    }

    if (request.method === 'GET' && url.pathname === '/api/roles') {
      return listRolePermissionsHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/roles/')) {
      const role = decodeURIComponent(url.pathname.replace('/api/roles/', ''));
      return updateRolePermissionsHandler({ env, request }, role);
    }

    if (request.method === 'GET' && url.pathname === '/api/customers') {
      return listCustomersHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/customers') {
      return createCustomerHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/customers/')) {
      const customerId = decodeURIComponent(url.pathname.replace('/api/customers/', ''));
      return updateCustomerHandler({ env, request }, customerId);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/customers/')) {
      const customerId = decodeURIComponent(url.pathname.replace('/api/customers/', ''));
      return deleteCustomerHandler({ env, request }, customerId);
    }

    if (request.method === 'GET' && url.pathname === '/api/suppliers') {
      return listSuppliersHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/suppliers') {
      return createSupplierHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/suppliers/')) {
      const supplierId = decodeURIComponent(url.pathname.replace('/api/suppliers/', ''));
      return updateSupplierHandler({ env, request }, supplierId);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/suppliers/')) {
      const supplierId = decodeURIComponent(url.pathname.replace('/api/suppliers/', ''));
      return deleteSupplierHandler({ env, request }, supplierId);
    }

    if (request.method === 'GET' && url.pathname === '/api/products') {
      return listProductsHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/products') {
      return createProductHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/products/')) {
      const productId = decodeURIComponent(url.pathname.replace('/api/products/', ''));
      return updateProductHandler({ env, request }, productId);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/products/')) {
      const productId = decodeURIComponent(url.pathname.replace('/api/products/', ''));
      return deleteProductHandler({ env, request }, productId);
    }

    if (request.method === 'GET' && url.pathname === '/api/product-categories') {
      return listProductCategoriesHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/product-categories') {
      return createProductCategoryHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/product-categories/')) {
      const categoryId = decodeURIComponent(url.pathname.replace('/api/product-categories/', ''));
      return updateProductCategoryHandler({ env, request }, categoryId);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/product-categories/')) {
      const categoryId = decodeURIComponent(url.pathname.replace('/api/product-categories/', ''));
      return deleteProductCategoryHandler({ env, request }, categoryId);
    }

    if (request.method === 'GET' && url.pathname === '/api/expenses') {
      return listExpensesHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/expenses') {
      return createExpenseHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/expenses/')) {
      const expenseId = decodeURIComponent(url.pathname.replace('/api/expenses/', ''));
      return updateExpenseHandler({ env, request }, expenseId);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/expenses/')) {
      const expenseId = decodeURIComponent(url.pathname.replace('/api/expenses/', ''));
      return deleteExpenseHandler({ env, request }, expenseId);
    }

    if (request.method === 'GET' && url.pathname === '/api/incomes') {
      return listIncomesHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/incomes') {
      return createIncomeHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/incomes/')) {
      const incomeId = decodeURIComponent(url.pathname.replace('/api/incomes/', ''));
      return updateIncomeHandler({ env, request }, incomeId);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/incomes/')) {
      const incomeId = decodeURIComponent(url.pathname.replace('/api/incomes/', ''));
      return deleteIncomeHandler({ env, request }, incomeId);
    }

    if (request.method === 'GET' && url.pathname === '/api/expense-particulars') {
      return listExpenseParticularsHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/expense-particulars') {
      return createExpenseParticularHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/expense-particulars/')) {
      const particularId = decodeURIComponent(url.pathname.replace('/api/expense-particulars/', ''));
      return updateExpenseParticularHandler({ env, request }, particularId);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/expense-particulars/')) {
      const particularId = decodeURIComponent(url.pathname.replace('/api/expense-particulars/', ''));
      return deleteExpenseParticularHandler({ env, request }, particularId);
    }

    if (request.method === 'GET' && url.pathname === '/api/income-particulars') {
      return listIncomeParticularsHandler({ env, request });
    }

    if (request.method === 'POST' && url.pathname === '/api/income-particulars') {
      return createIncomeParticularHandler({ env, request });
    }

    if (request.method === 'PUT' && url.pathname.startsWith('/api/income-particulars/')) {
      const particularId = decodeURIComponent(url.pathname.replace('/api/income-particulars/', ''));
      return updateIncomeParticularHandler({ env, request }, particularId);
    }

    if (request.method === 'DELETE' && url.pathname.startsWith('/api/income-particulars/')) {
      const particularId = decodeURIComponent(url.pathname.replace('/api/income-particulars/', ''));
      return deleteIncomeParticularHandler({ env, request }, particularId);
    }

    if (url.pathname.startsWith('/api/')) {
      return json(
        {
          ok: false,
          error: 'Route not found',
        },
        { status: 404 },
      );
    }

    return new Response(null, { status: 404 });
  },
} satisfies ExportedHandler<AppEnv>;
