import { Redirect } from "expo-router";
import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { getStoredUser } from "@/lib/auth";

export default function IndexScreen() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [hasUser, setHasUser] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      const user = await getStoredUser();
      if (!isMounted) {
        return;
      }

      setHasUser(Boolean(user));
      setIsLoading(false);
    };

    bootstrap();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color="#F5B301" />
      </View>
    );
  }

  if (!hasUser) {
    return <Redirect href="/sign-in" />;
  }

  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  loaderWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#07080D",
  },
});
