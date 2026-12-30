import type {
  AppNotification,
  AuthResponse,
  AuthTokens,
  ChangePasswordInput,
  Guardian,
  GuardianInput,
  LatLng,
  LoginInput,
  Me,
  MissingReport,
  MissingReportInput,
  NearbyAlert,
  NewsItem,
  NewsShareInput,
  ProfileUpdateInput,
  RegisterInput,
  ResetPasswordInput,
  User,
  UserSettings,
  UserSettingsPatch,
} from '@proxiwatch/shared';

import { apiFetch } from './client';

const near = (origin: LatLng, radiusKm?: number) => ({ lat: origin.lat, lng: origin.lng, radiusKm });

/** Toutes les routes de l'API ProxiWatch utilisées par l'app. */
export const api = {
  auth: {
    login: (input: LoginInput) => apiFetch<AuthResponse>('/v1/auth/login', { method: 'POST', json: input, auth: false }),
    register: (input: RegisterInput) => apiFetch<AuthResponse>('/v1/auth/register', { method: 'POST', json: input, auth: false }),
    logout: (refreshToken: string) => apiFetch<void>('/v1/auth/logout', { method: 'POST', json: { refreshToken }, auth: false }),
    me: () => apiFetch<Me>('/v1/me'),
    emailAvailable: (email: string) =>
      apiFetch<{ available: boolean }>('/v1/auth/email-available', { query: { email }, auth: false }),
    forgotPassword: (email: string) =>
      apiFetch<{ message: string }>('/v1/auth/password/forgot', { method: 'POST', json: { email }, auth: false }),
    resetPassword: (input: ResetPasswordInput) =>
      apiFetch<AuthResponse>('/v1/auth/password/reset', { method: 'POST', json: input, auth: false }),
  },

  account: {
    update: (input: ProfileUpdateInput) => apiFetch<User>('/v1/me', { method: 'PATCH', json: input }),
    changePassword: (input: ChangePasswordInput) => apiFetch<AuthTokens>('/v1/me/password', { method: 'POST', json: input }),
    exportData: () => apiFetch<Record<string, unknown>>('/v1/me/export'),
    remove: (password: string) => apiFetch<void>('/v1/me', { method: 'DELETE', json: { password } }),
  },

  settings: {
    update: (patch: UserSettingsPatch) => apiFetch<UserSettings>('/v1/me/settings', { method: 'PATCH', json: patch }),
  },

  guardians: {
    list: () => apiFetch<Guardian[]>('/v1/guardians'),
    add: (input: GuardianInput) => apiFetch<Guardian>('/v1/guardians', { method: 'POST', json: input }),
    update: (id: string, patch: Partial<GuardianInput>) => apiFetch<Guardian>(`/v1/guardians/${id}`, { method: 'PATCH', json: patch }),
    remove: (id: string) => apiFetch<void>(`/v1/guardians/${id}`, { method: 'DELETE' }),
    resendInvite: (id: string) => apiFetch<Guardian>(`/v1/guardians/${id}/resend-invite`, { method: 'POST' }),
  },

  missing: {
    list: (scope: 'nearby' | 'all', origin: LatLng, radiusKm: number) =>
      apiFetch<MissingReport[]>('/v1/missing', { query: { ...near(origin, radiusKm), scope } }),
    get: (id: string, origin: LatLng) => apiFetch<MissingReport>(`/v1/missing/${id}`, { query: near(origin) }),
    create: (input: MissingReportInput) => apiFetch<MissingReport>('/v1/missing', { method: 'POST', json: input }),
    setStatus: (id: string, status: 'found' | 'closed') =>
      apiFetch<MissingReport>(`/v1/missing/${id}/status`, { method: 'PATCH', json: { status } }),
    reportSighting: (id: string, position: LatLng | null) =>
      apiFetch<{ message: string }>(`/v1/missing/${id}/sightings`, { method: 'POST', json: { position } }),
  },

  alerts: {
    nearby: (origin: LatLng, radiusKm: number) => apiFetch<NearbyAlert[]>('/v1/alerts/nearby', { query: near(origin, radiusKm) }),
    start: (input: { position: LatLng | null; addressLabel: string | null; silent: boolean }) =>
      apiFetch<{ id: string; startedAt: string }>('/v1/alerts', { method: 'POST', json: input }),
    close: (id: string) => apiFetch<void>(`/v1/alerts/${id}/close`, { method: 'POST' }),
  },

  news: {
    list: (origin: LatLng, radiusKm: number) => apiFetch<NewsItem[]>('/v1/news', { query: near(origin, radiusKm) }),
    share: (input: NewsShareInput) => apiFetch<NewsItem>('/v1/news', { method: 'POST', json: input }),
    setSaved: (id: string, saved: boolean) =>
      apiFetch<{ saved: boolean }>(`/v1/news/${id}/bookmark`, { method: saved ? 'PUT' : 'DELETE' }),
  },

  notifications: {
    list: () => apiFetch<AppNotification[]>('/v1/notifications'),
    markAllRead: () => apiFetch<AppNotification[]>('/v1/notifications/read-all', { method: 'POST' }),
    markRead: (id: string) => apiFetch<AppNotification[]>(`/v1/notifications/${id}/read`, { method: 'POST' }),
  },

  /** Envoie une photo locale (file://…) et renvoie son chemin côté serveur (`/uploads/…`). */
  async uploadImage(localUri: string): Promise<string> {
    const blob = await (await fetch(localUri)).blob();
    const type = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg';
    const res = await apiFetch<{ path: string }>('/v1/uploads', { method: 'POST', body: blob, contentType: type });
    return res.path;
  },
};
