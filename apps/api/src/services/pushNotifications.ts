/**
 * Push Notifications Service using Expo Push Notifications API
 *
 * Expo handles FCM automatically for Android and APNs for iOS
 * We just need to send notifications via Expo's API
 */

const EXPO_PUSH_API_URL = 'https://exp.host/--/api/v2/push/send';

export interface PushNotificationPayload {
  to: string | string[]; // Expo push token(s)
  title: string;
  body: string;
  data?: Record<string, any>;
  sound?: 'default' | null;
  badge?: number;
  priority?: 'default' | 'normal' | 'high';
  channelId?: string; // Android channel ID
}

export interface PushNotificationResponse {
  status: 'ok' | 'error';
  id?: string;
  message?: string;
  details?: any;
}

/**
 * Send push notification via Expo Push Notifications API
 * Expo automatically handles FCM for Android and APNs for iOS
 */
export async function sendPushNotification(
  payload: PushNotificationPayload
): Promise<PushNotificationResponse[]> {
  try {
    // Ensure 'to' is an array
    const tokens = Array.isArray(payload.to) ? payload.to : [payload.to];

    // Expo API accepts multiple notifications in one request
    const notifications = tokens.map((token) => ({
      to: token,
      title: payload.title,
      body: payload.body,
      data: payload.data || {},
      sound: payload.sound || 'default',
      badge: payload.badge,
      priority: payload.priority || 'default',
      channelId: payload.channelId || 'default',
    }));

    const response = await fetch(EXPO_PUSH_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
      },
      body: JSON.stringify(notifications),
    });

    if (!response.ok) {
      throw new Error(
        `Expo API error: ${response.status} ${response.statusText}`
      );
    }

    const results = (await response.json()) as {
      data: Array<{
        status: string;
        id?: string;
        message?: string;
        details?: any;
      }>;
    };

    // Expo returns an array of results
    return results.data.map((result) => ({
      status: result.status === 'ok' ? 'ok' : 'error',
      id: result.id,
      message: result.message,
      details: result.details,
    }));
  } catch (error) {
    console.error('Error sending push notification:', error);
    throw error;
  }
}

/**
 * Send push notification to a single user by their push token
 */
export async function sendPushToUser(
  pushToken: string,
  title: string,
  body: string,
  data?: Record<string, any>
): Promise<PushNotificationResponse[]> {
  return sendPushNotification({
    to: pushToken,
    title,
    body,
    data,
  });
}

/**
 * Send push notification to multiple users
 */
export async function sendPushToUsers(
  pushTokens: string[],
  title: string,
  body: string,
  data?: Record<string, any>
): Promise<PushNotificationResponse[]> {
  if (pushTokens.length === 0) {
    return [];
  }

  return sendPushNotification({
    to: pushTokens,
    title,
    body,
    data,
  });
}
