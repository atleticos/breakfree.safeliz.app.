import { currentProgramContent, type DailyProgramContent } from './program-content';

export type DailyNotificationSettings = { dailyNotifications: boolean; notificationTime: string };

const deliveredKey = (accountId: string) => `breakfree-daily-notification:${accountId}`;
const startKey = (accountId: string) => `breakfree-program-start:${accountId}`;
const localDateKey = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

export function programStartFor(accountId: string, now = new Date()) {
  try {
    const stored = localStorage.getItem(startKey(accountId));
    if (stored) {
      const date = new Date(stored);
      if (!Number.isNaN(date.getTime())) return date;
    }
    localStorage.setItem(startKey(accountId), now.toISOString());
  } catch {}
  return now;
}

export function todaysProgramContent(accountId: string, now = new Date()) {
  return currentProgramContent(programStartFor(accountId, now), now);
}

export function notificationDue(time: string, lastDelivered: string | null, now = new Date()) {
  const parts = time.split(':').map(Number);
  const hours = parts[0]; const minutes = parts[1];
  if (hours === undefined || minutes === undefined || !Number.isInteger(hours) || !Number.isInteger(minutes)) return false;
  return now.getHours() * 60 + now.getMinutes() >= hours * 60 + minutes && lastDelivered !== localDateKey(now);
}

async function displayNotification(content: DailyProgramContent) {
  const options: NotificationOptions = { body: content.summary, icon: '/icon-192.png', badge: '/icon-192.png', tag: `breakfree-day-${content.absoluteDay}` };
  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration) await registration.showNotification(`Día ${content.absoluteDay} · ${content.title}`, options);
  else new Notification(`Día ${content.absoluteDay} · ${content.title}`, options);
}

export async function enableDailyNotifications() {
  if (!('Notification' in window)) return 'unsupported' as const;
  return Notification.permission === 'granted' ? 'granted' as const : Notification.requestPermission();
}

export function scheduleDailyNotification(accountId: string, settings: DailyNotificationSettings) {
  if (!settings.dailyNotifications || !('Notification' in window) || Notification.permission !== 'granted') return () => {};
  const check = () => {
    let delivered: string | null = null;
    try { delivered = localStorage.getItem(deliveredKey(accountId)); } catch {}
    const now = new Date();
    if (!notificationDue(settings.notificationTime, delivered, now)) return;
    void displayNotification(todaysProgramContent(accountId, now)).then(() => {
      try { localStorage.setItem(deliveredKey(accountId), localDateKey(now)); } catch {}
    });
  };
  check();
  const timer = window.setInterval(check, 60000);
  return () => window.clearInterval(timer);
}