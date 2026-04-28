import { Tabs } from "expo-router";
import { CircleDollarSign, CircleUserRound, Sparkles, UsersRound } from "lucide-react-native";
import React from "react";
import { Platform, useWindowDimensions } from "react-native";

export default function TabLayout() {
  const { width } = useWindowDimensions();
  const showPhoneTabs = Platform.OS === "web" && width >= 860;
  const phoneTabWidth = 430;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2C6FDF",
        tabBarInactiveTintColor: "#93A0BE",
        tabBarStyle: {
          backgroundColor: "#F8FAFF",
          borderTopColor: "#E1E7F3",
          height: 58,
          ...(showPhoneTabs
            ? {
                position: "absolute",
                width: phoneTabWidth,
                left: Math.max(12, (width - phoneTabWidth) / 2),
                bottom: 16,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: "#D7E0F0",
                shadowColor: "#203257",
                shadowOpacity: 0.12,
                shadowRadius: 16,
                shadowOffset: { width: 0, height: 8 },
                elevation: 6,
              }
            : null),
        },
        headerStyle: {
          backgroundColor: "#F8FAFF",
        },
        headerTitleStyle: {
          color: "#2A3A60",
          fontWeight: "700",
        },
        headerTintColor: "#2C6FDF",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <CircleDollarSign color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="players"
        options={{
          title: "Players",
          tabBarIcon: ({ color, size }) => <UsersRound color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="hub"
        options={{
          title: "Hub",
          tabBarIcon: ({ color, size }) => <Sparkles color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <CircleUserRound color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
