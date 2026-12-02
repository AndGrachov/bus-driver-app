/**
 * Paths of the app's screens, so navigation never spells a route by hand.
 */
export const Routes = {
  home: '/',
  settings: '/settings',
  assignment: (id: string) => ({ pathname: '/assignment/[id]', params: { id } }) as const,
} as const;
