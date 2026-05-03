import { FlatList, ScrollView, StyleSheet, Text, View } from "react-native";
import { usePushNotifications, type ReceivedNotification } from "../hooks/usePushNotifications";

export default function HomeScreen() {
  const { expoPushToken, error, notifications } = usePushNotifications();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Push Notification Test</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Expo Push Token</Text>
        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : expoPushToken ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Text style={styles.token}>{expoPushToken}</Text>
          </ScrollView>
        ) : (
          <Text style={styles.muted}>Requesting permission…</Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>Received ({notifications.length})</Text>

      {notifications.length === 0 ? (
        <Text style={styles.muted}>No notifications yet</Text>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <NotificationCard notification={item} />}
          style={styles.list}
        />
      )}
    </View>
  );
}

function NotificationCard({ notification }: { notification: ReceivedNotification }) {
  return (
    <View style={styles.notificationCard}>
      <Text style={styles.notificationTitle}>{notification.title ?? "—"}</Text>
      <Text style={styles.notificationBody}>{notification.body ?? "—"}</Text>
      <Text style={styles.notificationTime}>
        {notification.receivedAt.toLocaleTimeString()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
    color: "#111",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: "#888",
    marginBottom: 8,
  },
  token: {
    fontSize: 13,
    fontFamily: "monospace",
    color: "#333",
  },
  error: {
    fontSize: 13,
    color: "#e53e3e",
  },
  muted: {
    color: "#aaa",
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
    color: "#111",
  },
  list: { flex: 1 },
  notificationCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111",
    marginBottom: 4,
  },
  notificationBody: { fontSize: 14, color: "#444", marginBottom: 6 },
  notificationTime: { fontSize: 11, color: "#aaa" },
});
