import { Link, Stack, Href } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Route Not Found" }} />

      <View style={styles.container}>
        <Text style={styles.title}>
          This page is not part of the Lottery DApp.
        </Text>

        <Text style={styles.subtitle}>
          Return to the dashboard to continue blockchain lottery actions.
        </Text>

        <Link
          href={"/" as Href}
          style={styles.link}
          testID="not-found-home-link"
        >
          Back to Dashboard
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#06070A",
    padding: 24,
    gap: 10,
  },
  title: {
    color: "#F5F7FF",
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    color: "#98A0B3",
    textAlign: "center",
    lineHeight: 20,
  },
  link: {
    marginTop: 10,
    color: "#5DA9FF",
    fontWeight: "700",
  },
});