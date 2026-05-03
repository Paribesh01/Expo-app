import { useEffect, useRef, useState } from "react";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";

const API_BASE_URL = "https://api.themela.in";
const AUTH_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJiYzEyZTgxYy1jNWVlLTQ2ZDctYTZiOS02NWI1YzMyNmE5ZDEiLCJwaG9uZSI6bnVsbCwicm9sZSI6IkNVU1RPTUVSIiwiaWF0IjoxNzc3NjE2NTA2LCJleHAiOjE3Nzc3MDI5MDZ9.9ABd46fpyEkBuzJ9wtigaNJ5iwNrlJK_wWmO9hE8qd8";

export interface ReceivedNotification {
  id: string;
  title: string | null | undefined;
  body: string | null | undefined;
  data: Record<string, unknown>;
  receivedAt: Date;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Device.isDevice) {
    console.warn("Push notifications require a physical device.");
    return null;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.warn("Push notification permission denied.");
    return null;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  const tokenData = projectId
    ? await Notifications.getExpoPushTokenAsync({ projectId })
    : await Notifications.getExpoPushTokenAsync();

  return tokenData.data;
}

async function savePushTokenToBackend(token: string): Promise<void> {
  try {
    const res = await fetch(`${API_BASE_URL}/customer/push-token`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AUTH_TOKEN}`,
      },
      body: JSON.stringify({ token }),
    });
    console.log("Token saved, status:", res.status);
  } catch (err) {
    console.error("Failed to save push token:", err);
  }
}

export function usePushNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<ReceivedNotification[]>([]);

  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    registerForPushNotificationsAsync()
      .then((token) => {
        if (!token) return;
        setExpoPushToken(token);
        void savePushTokenToBackend(token);
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : String(err);
        console.error("Push registration failed:", message);
        setError(message);
      });

    notificationListener.current = Notifications.addNotificationReceivedListener(
      (notification) => {
        setNotifications((prev) => [
          {
            id: notification.request.identifier,
            title: notification.request.content.title,
            body: notification.request.content.body,
            data: (notification.request.content.data ?? {}) as Record<string, unknown>,
            receivedAt: new Date(),
          },
          ...prev,
        ]);
      },
    );

    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as Record<string, unknown>;
        console.log("Notification tapped:", data);
      },
    );

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  return { expoPushToken, error, notifications };
}
