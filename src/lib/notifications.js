// src/lib/notifications.js — daily study reminder using Capacitor LocalNotifications
//
// Auto-picks the user's most-active hour from coach.patternDetect()
// and schedules a daily 21:00 (or learned-pattern) reminder.

import { LocalNotifications } from '@capacitor/local-notifications';
import { patternDetect } from './coach.js';
import { loadProfile, saveProfile } from './curriculum.js';

const NOTIF_ID = 1001;

export async function ensurePermission() {
  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display === 'granted') return true;
    if (status.display === 'denied') return false;
    const req = await LocalNotifications.requestPermissions();
    return req.display === 'granted';
  } catch (e) {
    // Web mode without Capacitor — skip silently
    return false;
  }
}

// Schedule the daily reminder. Hour can be explicit (0-23) or 'auto'
// (learn from patternDetect, or fall back to profile.preferredHour).
export async function scheduleDailyReminder({ hour = 'auto', lang = 'ko' } = {}) {
  const profile = loadProfile();
  let h = hour;
  if (hour === 'auto') {
    const pat = patternDetect();
    h = pat.totalSessions >= 5 ? pat.peakHour : (profile.preferredHour ?? 21);
  }

  const granted = await ensurePermission();
  if (!granted) return { scheduled: false, reason: 'permission-denied' };

  try {
    await LocalNotifications.cancel({ notifications: [{ id: NOTIF_ID }] }).catch(() => {});

    await LocalNotifications.schedule({
      notifications: [{
        id: NOTIF_ID,
        title: lang === 'ko' ? 'IELTS 학습 시간이에요' : 'Time for IELTS practice',
        body: lang === 'ko'
          ? '오늘의 약점 영역에 5분만 투자해보세요 💪'
          : 'Five focused minutes on your weak area today 💪',
        schedule: {
          on: { hour: h, minute: 0 },
          repeats: true,
        },
        smallIcon: 'ic_stat_icon_config_sample',
      }],
    });

    saveProfile({ preferredHour: h });
    return { scheduled: true, hour: h };
  } catch (e) {
    console.warn('schedule failed:', e);
    return { scheduled: false, reason: e.message };
  }
}

export async function cancelReminder() {
  try {
    await LocalNotifications.cancel({ notifications: [{ id: NOTIF_ID }] });
    return true;
  } catch (e) { return false; }
}

export async function getScheduledHour() {
  try {
    const list = await LocalNotifications.getPending();
    const ours = list.notifications?.find(n => n.id === NOTIF_ID);
    return ours?.schedule?.on?.hour ?? null;
  } catch (e) { return null; }
}

// Helper called from Settings UI: re-tune to the freshly learned pattern.
export async function autoTuneReminderHour({ lang = 'ko' } = {}) {
  return scheduleDailyReminder({ hour: 'auto', lang });
}
