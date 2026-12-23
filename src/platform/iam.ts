import { Store } from './store';

/**
 * Roles and permissions for the Studio.
 * This decides what the interface offers. The backend must check the same permission on
 * every request, because anything in a browser can be changed by its user.
 */
export const PERMISSIONS = {
  'content.upload': 'Upload media',
  'content.edit': 'Edit details',
  'content.submit': 'Send for review',
  'content.publish': 'Publish and archive',
  'content.delete': 'Delete',
  'rights.manage': 'Set rights and regions',
  'partners.manage': 'Manage radio partners',
  'people.manage': 'Manage people and roles',
  'storage.manage': 'Manage storage',
} as const;

export type Permission = keyof typeof PERMISSIONS;

export const ROLES = {
  creator: { name: 'Creator', about: 'Uploads their own work from any device', can: ['content.upload', 'content.edit', 'content.submit'] },
  partner: { name: 'Radio partner', about: 'Delivers licensed shows and special editions', can: ['content.upload', 'content.edit', 'content.submit'] },
  editor: { name: 'Editor', about: 'Curates, publishes and archives', can: ['content.upload', 'content.edit', 'content.submit', 'content.publish'] },
  rights: { name: 'Rights manager', about: 'Controls where and when content is available', can: ['content.edit', 'rights.manage', 'partners.manage'] },
  admin: { name: 'Administrator', about: 'Runs the platform', can: Object.keys(PERMISSIONS) },
} satisfies Record<string, { name: string; about: string; can: string[] }>;

export type RoleId = keyof typeof ROLES;

export interface Member { id: string; name: string; role: RoleId; scope: string }

/** The role being previewed. Replaced by the signed-in user's token claims later. */
export const session = new Store<{ role: RoleId }>({ role: 'editor' }, 'motsamai-studio-role');

export const members = new Store<Member[]>(
  [
    { id: 'm1', name: 'Sample administrator', role: 'admin', scope: 'Whole platform' },
    { id: 'm2', name: 'Sample editor', role: 'editor', scope: 'Litaba, Lipapali' },
    { id: 'm3', name: 'Sample station desk', role: 'partner', scope: 'Lekhalo FM' },
    { id: 'm4', name: 'Sample creator', role: 'creator', scope: 'Own uploads' },
  ],
  'motsamai-studio-members',
);

export const can = (permission: Permission, role: RoleId = session.value.role): boolean =>
  (ROLES[role]?.can as readonly string[] | undefined)?.includes(permission) ?? false;
