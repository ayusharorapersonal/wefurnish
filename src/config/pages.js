// All available pages in the app
// key = used in permissions JSON
// section = sidebar section label
export const ALL_PAGES = [
  { key: 'dashboard',    label: 'Dashboard',      section: 'Core',    path: '/' },
  { key: 'inquiries',    label: 'Inquiries',       section: 'Core',    path: '/inquiries' },
  { key: 'projects',     label: 'Projects',        section: 'Core',    path: '/projects' },
  { key: 'calendar',     label: 'Calendar',        section: 'Core',    path: '/calendar' },
  { key: 'customers',    label: 'Customers',       section: 'Core',    path: '/customers' },
  { key: 'billing',      label: 'Billing',         section: 'Finance', path: '/billing' },
  { key: 'payments',     label: 'Payments',        section: 'Finance', path: '/payments' },
  { key: 'tailors',      label: 'Tailors',         section: 'Team',    path: '/tailors' },
  { key: 'labour',       label: 'Labour',          section: 'Team',    path: '/labour' },
  { key: 'vendors',      label: 'Vendors',         section: 'Team',    path: '/vendors' },
  { key: 'kpi',          label: 'KPI / KRA',       section: 'Team',    path: '/kpi' },
  { key: 'master-data',  label: 'Master Data',     section: 'System',  path: '/master-data' },
  { key: 'settings',     label: 'Settings',        section: 'System',  path: '/settings' },
];

// Check if user has access to a page
export const hasPageAccess = (user, pageKey) => {
  if (!user) return false;
  const perms = typeof user.permissions === 'string'
    ? JSON.parse(user.permissions) : user.permissions;
  if (perms?.all) return true; // Admin has everything
  const pages = perms?.pages || [];
  return pages.includes(pageKey);
};

// Get all pages a user can access
export const getUserPages = (user) => {
  if (!user) return [];
  const perms = typeof user.permissions === 'string'
    ? JSON.parse(user.permissions) : user.permissions;
  if (perms?.all) return ALL_PAGES.map(p => p.key);
  return perms?.pages || [];
};
