import type { AuthResponse, AuthTokens, LoginInput, RegisterInput, ResetPasswordInput, User } from '@proxiwatch/shared';
import { create } from 'zustand';

import { authTokens, refreshAccessToken } from '@/api/client';
import { api } from '@/api/endpoints';
import { queryClient } from '@/api/query-client';

import { authenticate } from '@/utils/biometrics';

import { useSettings } from './settings';

/**
 * Session de l'utilisateur.
 * - `loading` : au lancement, tentative de reprise de la session enregistrée (refresh token) ;
 * - `signedIn` seulement après une réponse valide de l'API (connexion, inscription ou reprise).
 */
type SessionState = {
  status: 'loading' | 'signedOut' | 'signedIn';
  user: User | null;
  restore: () => Promise<void>;
  signIn: (input: LoginInput) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
  /** Mot de passe oublié : le code reçu par e-mail ouvre directement la session. */
  resetPassword: (input: ResetPasswordInput) => Promise<void>;
  /** Infos du compte enregistrées par l'API. */
  setUser: (user: User) => void;
  /** Nouveaux jetons après un changement de mot de passe (les autres appareils sont déconnectés). */
  replaceTokens: (tokens: AuthTokens) => Promise<void>;
  /** Supprime définitivement le compte puis revient à l'écran de connexion. */
  deleteAccount: (password: string) => Promise<void>;
};

export const useSession = create<SessionState>((set, get) => {
  const open = async (res: AuthResponse) => {
    await authTokens.save(res);
    useSettings.getState().hydrate(res.settings);
    set({ status: 'signedIn', user: res.user });
  };

  const close = async () => {
    await authTokens.clear();
    queryClient.clear();
    useSettings.getState().reset();
    set({ status: 'signedOut', user: null });
  };

  // Jeton refusé par le serveur pendant l'utilisation : retour à l'écran de connexion.
  authTokens.onExpired(() => {
    if (get().status === 'signedIn') void close();
  });

  return {
    status: 'loading',
    user: null,

    restore: async () => {
      try {
        if (!(await refreshAccessToken())) {
          set({ status: 'signedOut', user: null });
          return;
        }
        const me = await api.auth.me();
        // Face ID activé : la session enregistrée ne s'ouvre qu'après reconnaissance (sinon, mot de passe).
        if (me.settings.biometricUnlock && !(await authenticate())) {
          set({ status: 'signedOut', user: null });
          return;
        }
        useSettings.getState().hydrate(me.settings);
        set({ status: 'signedIn', user: me.user });
      } catch {
        set({ status: 'signedOut', user: null });
      }
    },

    signIn: async (input) => open(await api.auth.login(input)),
    signUp: async (input) => open(await api.auth.register(input)),

    resetPassword: async (input) => open(await api.auth.resetPassword(input)),
    setUser: (user) => set({ user }),
    replaceTokens: async (tokens) => authTokens.save(tokens),
    deleteAccount: async (password) => {
      await api.account.remove(password);
      await close();
    },

    signOut: async () => {
      const refreshToken = await authTokens.getRefreshToken();
      if (refreshToken) await api.auth.logout(refreshToken).catch(() => undefined);
      await close();
    },
  };
});
