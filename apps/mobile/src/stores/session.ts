import type { User } from '@proxiwatch/shared';
import { create } from 'zustand';

import { mockUser } from '@/mocks/user';

/**
 * Session factice (étape b). Remplacée par la vraie authentification JWT à l'étape c.
 */
type SessionState = {
  user: User | null;
  signIn: () => void;
  signOut: () => void;
};

export const useSession = create<SessionState>((set) => ({
  user: null,
  signIn: () => set({ user: mockUser }),
  signOut: () => set({ user: null }),
}));
