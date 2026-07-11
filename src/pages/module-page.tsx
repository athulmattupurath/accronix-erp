import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { getMyRolePermissions, type PermissionKey } from '../features/roles/roles-api';

type ModuleAction = {
  label: string;
  to: string;
  helper: string;
  permissionKey: PermissionKey;
};

const content: Record<string, { description: string; actions: ModuleAction[] }> = {
  '/masters': {
    description: 'Manage customers, suppliers, and products.',
    actions: [
      {
        label: 'Expense Particulars',
        to: '/masters/expense-particulars',
        helper: 'Manage expense categories',
        permissionKey: 'masters.expense-particulars',
      },
      {
        label: 'Income Particulars',
        to: '/masters/income-particulars',
        helper: 'Manage income categories',
        permissionKey: 'masters.income-particulars',
      },
      {
        label: 'Customers',
        to: '/masters/customers',
        helper: 'Open customer records',
        permissionKey: 'masters.customers',
      },
      {
        label: 'Suppliers',
        to: '/masters/suppliers',
        helper: 'Open supplier records',
        permissionKey: 'masters.suppliers',
      },
      {
        label: 'Products',
        to: '/masters/products',
        helper: 'Open product catalog',
        permissionKey: 'masters.products',
      },
      {
        label: 'Product Categories',
        to: '/masters/product-categories',
        helper: 'Manage product categories',
        permissionKey: 'masters.product-categories',
      },
    ],
  },
  '/accounting': {
    description: 'Manage accounts, vouchers, payments, and ledger entries.',
    actions: [
      {
        label: 'Day Book',
        to: '/accounting/day-book',
        helper: 'Open saved Day Book reports and add new days',
        permissionKey: 'accounting.day-book',
      },
      {
        label: 'Chart of Accounts',
        to: '/accounting?action=Chart%20of%20Accounts',
        helper: 'Open account groups and heads',
        permissionKey: 'accounting.chart-of-accounts',
      },
      {
        label: 'Create Voucher',
        to: '/accounting?action=Create%20Voucher',
        helper: 'Prepare accounting vouchers',
        permissionKey: 'accounting.create-voucher',
      },
      {
        label: 'Ledger',
        to: '/accounting?action=Ledger',
        helper: 'Review ledger entries',
        permissionKey: 'accounting.ledger',
      },
    ],
  },
  '/general-payment': {
    description: 'Manage expense and income entries.',
    actions: [
      {
        label: 'Expense',
        to: '/general-payment/expenses',
        helper: 'Record and manage expenses',
        permissionKey: 'general-payment.expenses',
      },
      {
        label: 'Income',
        to: '/general-payment/incomes',
        helper: 'Record and manage income',
        permissionKey: 'general-payment.income',
      },
    ],
  },
  '/sales': {
    description: 'Create and track quotations, orders, invoices, and receipts.',
    actions: [
      {
        label: 'New Quotation',
        to: '/sales?action=New%20Quotation',
        helper: 'Open quotation flow',
        permissionKey: 'sales.new-quotation',
      },
      {
        label: 'New Order',
        to: '/sales?action=New%20Order',
        helper: 'Open sales order flow',
        permissionKey: 'sales.new-order',
      },
      {
        label: 'Invoices',
        to: '/sales?action=Invoices',
        helper: 'View invoices',
        permissionKey: 'sales.invoices',
      },
      {
        label: 'Receipts',
        to: '/sales?action=Receipts',
        helper: 'View receipt entries',
        permissionKey: 'sales.receipts',
      },
    ],
  },
  '/purchase': {
    description: 'Manage purchase orders, bills, and supplier payments.',
    actions: [
      {
        label: 'New Purchase Order',
        to: '/purchase?action=New%20Purchase%20Order',
        helper: 'Open PO flow',
        permissionKey: 'purchase.new-purchase-order',
      },
      {
        label: 'Purchase Bills',
        to: '/purchase?action=Purchase%20Bills',
        helper: 'View purchase bills',
        permissionKey: 'purchase.purchase-bills',
      },
      {
        label: 'Supplier Payments',
        to: '/purchase?action=Supplier%20Payments',
        helper: 'Track supplier settlements',
        permissionKey: 'purchase.supplier-payments',
      },
    ],
  },
  '/inventory': {
    description: 'Track products, stock levels, transfers, and adjustments.',
    actions: [
      {
        label: 'Stock Overview',
        to: '/inventory?action=Stock%20Overview',
        helper: 'View stock summary',
        permissionKey: 'inventory.stock-overview',
      },
      {
        label: 'Stock Transfer',
        to: '/inventory?action=Stock%20Transfer',
        helper: 'Move stock between locations',
        permissionKey: 'inventory.stock-transfer',
      },
      {
        label: 'Stock Adjustment',
        to: '/inventory?action=Stock%20Adjustment',
        helper: 'Record manual stock corrections',
        permissionKey: 'inventory.stock-adjustment',
      },
    ],
  },
  '/reports': {
    description: 'View financial, sales, purchase, and inventory reports.',
    actions: [
      {
        label: 'Profit & Loss',
        to: '/reports?action=Profit%20%26%20Loss',
        helper: 'Open P&L report',
        permissionKey: 'reports.profit-loss',
      },
      {
        label: 'Sales Report',
        to: '/reports?action=Sales%20Report',
        helper: 'Open sales reporting',
        permissionKey: 'reports.sales-report',
      },
      {
        label: 'Purchase Report',
        to: '/reports?action=Purchase%20Report',
        helper: 'Open purchase reporting',
        permissionKey: 'reports.purchase-report',
      },
      {
        label: 'Stock Report',
        to: '/reports?action=Stock%20Report',
        helper: 'Open stock reporting',
        permissionKey: 'reports.stock-report',
      },
    ],
  },
  '/settings': {
    description: 'Manage your company preferences and the users who have access.',
    actions: [
      {
        label: 'Company',
        to: '/settings/company',
        helper: 'Manage company profile and preferences',
        permissionKey: 'settings.company',
      },
      {
        label: 'Users',
        to: '/masters/users',
        helper: 'Manage company users and roles',
        permissionKey: 'settings.users',
      },
      {
        label: 'Roles',
        to: '/settings/roles',
        helper: 'Control which menus each role can access',
        permissionKey: 'settings.roles',
      },
    ],
  },
  '/settings/company': {
    description: 'Update company profile, base currency, and timezone preferences.',
    actions: [],
  },
};

export function ModulePage() {
  const location = useLocation();
  const page = content[location.pathname] ?? content['/masters'];
  const title = location.pathname.slice(1).replace(/^./, (letter) => letter.toUpperCase());
  const [allowedMenus, setAllowedMenus] = useState<PermissionKey[] | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPermissions() {
      try {
        const response = await getMyRolePermissions();
        if (isMounted) {
          setAllowedMenus(response.data.allowedMenus);
        }
      } catch {
        if (isMounted) {
          setAllowedMenus(null);
        }
      }
    }

    void loadPermissions();

    return () => {
      isMounted = false;
    };
  }, [location.pathname]);

  const visibleActions =
    allowedMenus === null
      ? page.actions
      : page.actions.filter((action) => allowedMenus.includes(action.permissionKey));

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-app-text-muted">{page.description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleActions.map((action) => (
          <Link key={action.label} to={action.to} className="rounded-2xl border border-app-border bg-app-surface p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-app-primary hover:shadow-md">
            <span className="text-sm font-semibold">{action.label}</span>
            <span className="mt-2 block text-xs text-app-text-muted">{action.helper}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
