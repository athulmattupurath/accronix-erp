import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  MENU_KEYS,
  SUBMENU_KEYS_BY_MENU,
  listRolePermissions,
  updateRolePermissions,
  type ConfigurableRole,
  type MenuKey,
  type PermissionKey,
  type RolePermission,
} from '../../features/roles/roles-api';

const ROLE_LABELS: Record<ConfigurableRole, string> = {
  admin: 'Admin',
  manager: 'Manager',
  staff: 'Staff',
};

const MENU_LABELS: Record<MenuKey, string> = {
  dashboard: 'Dashboard',
  masters: 'Masters',
  accounting: 'Accounting',
  'general-payment': 'General Payment',
  sales: 'Sales',
  purchase: 'Purchase',
  inventory: 'Inventory',
  reports: 'Reports',
  settings: 'Settings',
};

const SUBMENU_LABELS: Record<string, string> = {
  'masters.customers': 'Customers',
  'masters.suppliers': 'Suppliers',
  'masters.products': 'Products',
  'masters.product-categories': 'Product Categories',
  'masters.users': 'Users',
  'masters.expense-particulars': 'Expense Particulars',
  'masters.income-particulars': 'Income Particulars',
  'accounting.day-book': 'Day Book',
  'accounting.chart-of-accounts': 'Chart of Accounts',
  'general-payment.expenses': 'Expenses',
  'general-payment.income': 'Income',
  'accounting.create-voucher': 'Create Voucher',
  'accounting.ledger': 'Ledger',
  'sales.new-quotation': 'New Quotation',
  'sales.new-order': 'New Order',
  'sales.invoices': 'Invoices',
  'sales.receipts': 'Receipts',
  'purchase.new-purchase-order': 'New Purchase Order',
  'purchase.purchase-bills': 'Purchase Bills',
  'purchase.supplier-payments': 'Supplier Payments',
  'inventory.stock-overview': 'Stock Overview',
  'inventory.stock-transfer': 'Stock Transfer',
  'inventory.stock-adjustment': 'Stock Adjustment',
  'reports.profit-loss': 'Profit & Loss',
  'reports.sales-report': 'Sales Report',
  'reports.purchase-report': 'Purchase Report',
  'reports.stock-report': 'Stock Report',
  'settings.company': 'Company',
  'settings.users': 'Users',
  'settings.roles': 'Roles',
};

function errorMessageOf(error: unknown, fallback: string) {
  return typeof error === 'object' && error !== null && 'error' in error
    ? String((error as { error: unknown }).error)
    : fallback;
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-4 w-4 shrink-0 text-app-text-muted transition-transform ${open ? 'rotate-180' : ''}`}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function RolesPage() {
  const [permissions, setPermissions] = useState<RolePermission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savingRole, setSavingRole] = useState<ConfigurableRole | null>(null);
  const [activeRole, setActiveRole] = useState<ConfigurableRole>('admin');
  const [expandedMenus, setExpandedMenus] = useState<Set<MenuKey>>(new Set());

  async function loadPermissions() {
    setIsLoading(true);
    try {
      const response = await listRolePermissions();
      setPermissions(response.data);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to load role permissions.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadPermissions();
  }, []);

  useEffect(() => {
    setExpandedMenus(new Set());
  }, [activeRole]);

  async function savePermissions(role: ConfigurableRole, nextMenus: PermissionKey[]) {
    setPermissions((previous) =>
      previous.map((permission) =>
        permission.role === role ? { ...permission, allowedMenus: nextMenus } : permission,
      ),
    );
    setSavingRole(role);

    try {
      await updateRolePermissions(role, nextMenus);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error, 'Unable to update role permissions.'));
      await loadPermissions();
    } finally {
      setSavingRole(null);
    }
  }

  function toggleMenu(role: ConfigurableRole, menu: MenuKey, checked: boolean) {
    const current = permissions.find((permission) => permission.role === role);
    if (!current) return;

    const submenus = SUBMENU_KEYS_BY_MENU[menu];
    let nextMenus: PermissionKey[];

    if (checked) {
      nextMenus = [...new Set([...current.allowedMenus, menu, ...submenus])];
    } else {
      nextMenus = current.allowedMenus.filter((item) => item !== menu && !submenus.includes(item));
    }

    void savePermissions(role, nextMenus);
  }

  function toggleSubmenu(role: ConfigurableRole, menu: MenuKey, submenu: string, checked: boolean) {
    const current = permissions.find((permission) => permission.role === role);
    if (!current) return;

    let nextMenus: PermissionKey[];

    if (checked) {
      nextMenus = [...new Set([...current.allowedMenus, submenu, menu])];
    } else {
      nextMenus = current.allowedMenus.filter((item) => item !== submenu);
    }

    void savePermissions(role, nextMenus);
  }

  function toggleExpanded(menu: MenuKey) {
    setExpandedMenus((previous) => {
      const next = new Set(previous);
      if (next.has(menu)) {
        next.delete(menu);
      } else {
        next.add(menu);
      }
      return next;
    });
  }

  const activePermission = permissions.find((permission) => permission.role === activeRole);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-app-primary">Settings</p>
          <h2 className="mt-2 text-3xl font-semibold">Roles</h2>
          <p className="mt-2 max-w-3xl text-sm text-app-text-muted">
            Control which menus and submenus each role can see. Admin always has full access and cannot be
            changed here.
          </p>
        </div>

        <Link
          to="/settings"
          className="inline-flex items-center justify-center rounded-xl border border-app-border bg-app-surface px-4 py-2 text-sm font-medium text-app-text transition hover:border-app-primary hover:text-app-primary"
        >
          Back to Settings
        </Link>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl bg-app-danger-soft px-4 py-3 text-sm text-red-700">{errorMessage}</div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-app-border bg-app-surface p-2 shadow-sm">
        <span className="rounded-xl bg-app-bg px-4 py-2 text-sm font-medium text-app-text-muted">
          Super Admin <span className="text-xs">(full access, fixed)</span>
        </span>
        {(['admin', 'manager', 'staff'] as ConfigurableRole[]).map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => setActiveRole(role)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeRole === role
                ? 'bg-app-primary text-white'
                : 'text-app-text hover:bg-app-bg'
            }`}
          >
            {ROLE_LABELS[role]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="rounded-3xl border border-app-border bg-app-surface p-5 text-sm text-app-text-muted shadow-sm">
          Loading role permissions...
        </div>
      ) : activePermission ? (
        <div className="rounded-3xl border border-app-border bg-app-surface shadow-sm">
          <div className="flex items-center justify-between border-b border-app-border px-5 py-4">
            <h3 className="text-base font-semibold text-app-text">{ROLE_LABELS[activeRole]} permissions</h3>
            {savingRole === activeRole ? (
              <span className="text-xs text-app-text-muted">Saving...</span>
            ) : null}
          </div>

          <div className="divide-y divide-app-border">
            {MENU_KEYS.map((menu) => {
              const submenus = SUBMENU_KEYS_BY_MENU[menu];
              const menuChecked = activePermission.allowedMenus.includes(menu);
              const checkedSubmenuCount = submenus.filter((submenu) =>
                activePermission.allowedMenus.includes(submenu),
              ).length;
              const isExpanded = expandedMenus.has(menu);

              return (
                <div key={menu}>
                  <div className="flex items-center justify-between px-5 py-3">
                    <label className="flex flex-1 items-center gap-3 text-sm font-medium text-app-text">
                      <input
                        type="checkbox"
                        checked={menuChecked}
                        onChange={(event) => toggleMenu(activeRole, menu, event.target.checked)}
                        className="h-4 w-4 rounded border-app-border text-app-primary focus:ring-app-primary"
                      />
                      {MENU_LABELS[menu]}
                    </label>

                    {submenus.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => toggleExpanded(menu)}
                        className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium text-app-text-muted transition hover:bg-app-bg"
                      >
                        {checkedSubmenuCount}/{submenus.length}
                        <ChevronIcon open={isExpanded} />
                      </button>
                    ) : null}
                  </div>

                  {submenus.length > 0 && isExpanded ? (
                    <div className="grid grid-cols-2 gap-2 border-t border-dashed border-app-border bg-app-bg/40 px-5 py-3 pl-11 sm:grid-cols-3">
                      {submenus.map((submenu) => (
                        <label key={submenu} className="flex items-center gap-2 text-sm text-app-text-muted">
                          <input
                            type="checkbox"
                            checked={activePermission.allowedMenus.includes(submenu)}
                            disabled={!menuChecked}
                            onChange={(event) =>
                              toggleSubmenu(activeRole, menu, submenu, event.target.checked)
                            }
                            className="h-4 w-4 rounded border-app-border text-app-primary focus:ring-app-primary disabled:opacity-50"
                          />
                          {SUBMENU_LABELS[submenu] ?? submenu}
                        </label>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
