/**
 * Auth configuration for Thumos CRM
 * Phase 1: Skip OAuth, app works without authentication during local dev
 */

export interface Session {
  user: {
    name: string;
    email: string;
    role: 'admin' | 'sales';
  };
}

/**
 * Simple session check that returns authenticated user during dev
 * In production, would integrate with NextAuth OAuth
 */
export function getSession(): Session {
  return {
    user: {
      name: 'Thumos User',
      email: 'user@thumos.local',
      role: 'admin',
    },
  };
}

/**
 * Middleware check for protected routes
 */
export async function requireAuth() {
  const session = getSession();
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session;
}
