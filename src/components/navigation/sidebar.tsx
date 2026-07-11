import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';

import { getMyRolePermissions, MENU_KEYS, type MenuKey } from '../../features/roles/roles-api';

function isMenuKey(value: string): value is MenuKey {
  return (MENU_KEYS as readonly string[]).includes(value);
}

const navigationItems: { label: string; to: string; menuKey: MenuKey }[] = [
  { label: 'Dashboard', to: '/', menuKey: 'dashboard' },
  { label: 'Masters', to: '/masters', menuKey: 'masters' },
  { label: 'General Payment', to: '/general-payment', menuKey: 'general-payment' },
  { label: 'Accounting', to: '/accounting', menuKey: 'accounting' },
  { label: 'Sales', to: '/sales', menuKey: 'sales' },
  { label: 'Purchase', to: '/purchase', menuKey: 'purchase' },
  { label: 'Inventory', to: '/inventory', menuKey: 'inventory' },
  { label: 'Reports', to: '/reports', menuKey: 'reports' },
  { label: 'Settings', to: '/settings', menuKey: 'settings' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [allowedMenus, setAllowedMenus] = useState<MenuKey[] | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPermissions() {
      try {
        const response = await getMyRolePermissions();
        if (isMounted) {
          setAllowedMenus(response.data.allowedMenus.filter(isMenuKey));
        }
      } catch {
        if (isMounted) {
          setAllowedMenus(navigationItems.map((item) => item.menuKey));
        }
      }
    }

    void loadPermissions();

    return () => {
      isMounted = false;
    };
  }, []);

  const visibleItems =
    allowedMenus === null
      ? []
      : navigationItems.filter((item) => allowedMenus.includes(item.menuKey));

  return (
    <>
      {isOpen ? (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={[
          'fixed inset-y-0 left-0 z-30 w-72 shrink-0 transform bg-app-sidebar text-white transition-transform duration-200 ease-in-out',
          'lg:static lg:z-auto lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <div className="border-b border-white/10 px-6 py-5">
          <h1 className="mt-2 text-xl font-semibold">Accronix ERP</h1>
        </div>

        <nav className="space-y-2 p-4">
          {visibleItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                [
                  'block rounded-xl px-4 py-3 text-sm font-medium transition',
                  isActive
                    ? 'bg-app-sidebar-active text-white'
                    : 'text-app-sidebar-muted hover:bg-white/5 hover:text-white',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
