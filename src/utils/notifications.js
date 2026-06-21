// Thin wrapper around the browser Notification API.

export function isNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission; // 'default' | 'granted' | 'denied'
}

export async function requestNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported';
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch (err) {
    console.error('Notification permission request failed', err);
    return 'denied';
  }
}

// Fires a browser notification if permission is granted. Returns the
// Notification instance (or null if not shown) so callers can attach
// handlers like onclick.
export function fireNotification(title, options = {}) {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return null;
  }
  try {
    return new Notification(title, {
      icon: undefined,
      badge: undefined,
      requireInteraction: true,
      ...options,
    });
  } catch (err) {
    console.error('Failed to fire notification', err);
    return null;
  }
}
