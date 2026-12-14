import { translate, isAppLanguage, type AppLanguage } from './translations';
export const LOGIN_LANGUAGE_KEY = 'breakfree-login-language';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { setCelebrationMuted } from './celebration-sound';
import { scheduleDailyNotification } from './daily-notifications';
import { useCustomNotifications } from './custom-notifications';

export type AccountSettings = { language: AppLanguage; theme: 'light' | 'dark'; victorySound: boolean; dailyNotifications: boolean; notificationTime: string; monthlySalesGoal?: number | null };
const defaults: AccountSettings = { language: 'es', theme: 'light', victorySound: true, dailyNotifications: false, notificationTime: '09:00' };
export const SettingsContext = createContext<{ settings: AccountSettings; avatar: string; country: string | null; ready: boolean; saveSettings: (patch: Partial<AccountSettings>) => Promise<void>; refreshAvatar: (path?: string) => Promise<void>; setProfileName: (name: string) => void; t: (text: string | undefined) => string; setGuestLanguage: (language: AppLanguage) => void }>({ settings: defaults, avatar: '', country: null, ready: false, saveSettings: async () => {}, refreshAvatar: async () => {}, setProfileName: () => {}, t: text => text ?? '', setGuestLanguage: () => {} });
export const useAccountSettings = () => useContext(SettingsContext);
export function AccountSettingsProvider({ user, setProfileName, children }: { user: User | null; setProfileName: (name: string) => void; children: ReactNode }) {
 const [country, setCountry] = useState<string | null>(null); const [settings, setSettings] = useState(defaults); const [avatar, setAvatar] = useState(''); const [ready, setReady] = useState(false); const current = useRef(defaults); const identity = useRef<string | null>(null); const avatarPath = useRef('');
 function apply(value: AccountSettings) { current.current = value; setSettings(value); document.documentElement.classList.toggle('dark', value.theme === 'dark'); document.documentElement.lang = value.language; setCelebrationMuted(!value.victorySound); }
 async function refreshAvatar(path?: string) {
  if (path !== undefined) avatarPath.current = path;
  if (!avatarPath.current) { setAvatar(''); return; }
  const id = identity.current; const { data } = await supabase.storage.from('progress-photos').createSignedUrl(avatarPath.current, 300);
  if (identity.current === id) setAvatar(data?.signedUrl ?? '');
 }
 useEffect(() => {
  let active = true; identity.current = user?.id ?? null; setReady(false); setCountry(null); setAvatar(''); avatarPath.current = ''; apply(defaults);
  if (!user) { try { const chosen = localStorage.getItem(LOGIN_LANGUAGE_KEY); const device = (navigator.language || '').slice(0, 2); const guess = isAppLanguage(chosen) ? chosen : isAppLanguage(device) ? device : null; if (guess) apply({ ...defaults, language: guess }); } catch {} setReady(true); return; }
  const id = user.id;
  try { const cached = localStorage.getItem(`breakfree-settings:${id}`); if (cached) apply({ ...defaults, ...JSON.parse(cached) }); } catch {}
  void (async () => { const { data, error } = await supabase.from('profiles').select('preferences,basics,country').eq('user_id', id).maybeSingle(); if (!active || identity.current !== id) return;
   if (data && !error) { setCountry(data.country); const pref = data.preferences as Partial<AccountSettings>; const next: AccountSettings = { language: isAppLanguage(pref.language) ? pref.language : (() => { const d = (navigator.language || '').slice(0, 2); return isAppLanguage(d) ? d : 'es'; })(), theme: pref.theme === 'dark' ? 'dark' : 'light', victorySound: pref.victorySound !== false, dailyNotifications: pref.dailyNotifications === true, notificationTime: typeof pref.notificationTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(pref.notificationTime) ? pref.notificationTime : '09:00' }; let chosen: string | null = null; try { chosen = localStorage.getItem(LOGIN_LANGUAGE_KEY); } catch {} if (isAppLanguage(chosen) && chosen !== next.language) { next.language = chosen; void supabase.from('profiles').update({ preferences: { ...(data.preferences as Record<string, unknown>), language: chosen } }).eq('user_id', id); } try { localStorage.removeItem(LOGIN_LANGUAGE_KEY); } catch {} apply(next); try { localStorage.setItem(`breakfree-settings:${id}`, JSON.stringify(next)); } catch {} const basics = data.basics as { avatarPath?: string }; await refreshAvatar(basics.avatarPath ?? ''); }
    if (data && !error) {
      const pref = data.preferences as Partial<AccountSettings>;
      const goal = pref.monthlySalesGoal;
      apply({ ...current.current, monthlySalesGoal: typeof goal === 'number' && Number.isSafeInteger(goal) && goal >= 0 ? goal : null });
    }
    if (active) setReady(true);
  })();
  const timer = setInterval(() => { void refreshAvatar(); }, 240000);
  return () => { active = false; clearInterval(timer); };
 }, [user?.id]);
 useCustomNotifications(user?.id, settings.dailyNotifications);
 useEffect(() => user ? scheduleDailyNotification(user.id, settings) : undefined, [user?.id, settings.dailyNotifications, settings.notificationTime]);
 async function saveSettings(patch: Partial<AccountSettings>) {
  const id = identity.current; if (!id) throw new Error('Inicia sesión para guardar tus preferencias.');
  const { data, error } = await supabase.from('profiles').select('preferences').eq('user_id', id).single(); if (error) throw new Error('No se pudo guardar. Revisa tu conexión.');
  const next = { ...current.current, ...patch }; const { error: saveError } = await supabase.from('profiles').update({ preferences: { ...data.preferences as Record<string, unknown>, ...next } }).eq('user_id', id);
  if (saveError) throw new Error('No se pudo guardar. Revisa tu conexión.'); if (identity.current !== id) return;
  apply(next); try { localStorage.setItem(`breakfree-settings:${id}`, JSON.stringify(next)); } catch {}
 }
 return <SettingsContext.Provider value={{ settings, avatar, country, ready, saveSettings, refreshAvatar, setProfileName, t: text => translate(text, settings.language), setGuestLanguage: language => { try { localStorage.setItem(LOGIN_LANGUAGE_KEY, language); } catch {} apply({ ...current.current, language }); } }}>{children}</SettingsContext.Provider>;
}