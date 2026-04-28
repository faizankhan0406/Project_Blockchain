import { useMutation, useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Crown, LogIn, Search, ShieldCheck, Sparkles, UserRound } from "lucide-react-native";
import React from "react";
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { fetchFakeProfiles, signInWithFakeProfile } from "@/lib/api";
import { storeUser } from "@/lib/auth";

const { width } = Dimensions.get("window");
const isCompact = width < 390;

export default function SignInScreen() {
  const [identifier, setIdentifier] = React.useState("faizankhan");

  const profilesQuery = useQuery({
    queryKey: ["auth", "profiles"],
    queryFn: fetchFakeProfiles,
  });

  const signInMutation = useMutation({
    mutationFn: signInWithFakeProfile,
    onSuccess: async (data) => {
      await storeUser(data.user);
      router.replace("/(tabs)");
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Could not sign in.";
      Alert.alert("Sign in failed", message);
    },
  });

  const suggestedProfiles = profilesQuery.data?.profiles?.slice(0, 4) ?? [];

  return (
    <LinearGradient colors={["#EDEFF5", "#F7F8FC"]} style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.phoneShell}>
            <View style={styles.logoWrap}>
              <LinearGradient colors={["#15B9EA", "#7A3BFF"]} style={styles.logoCircle}>
                <View style={styles.logoInner} />
              </LinearGradient>
              <Text style={styles.heroTitle}>Lottery Mobile</Text>
              <Text style={styles.heroSubtitle}>Your personal blockchain trainer</Text>
            </View>

            <View style={styles.card}>
            <View style={styles.authSwitch}>
              <View style={styles.authTabMuted}>
                <Text style={styles.authTabMutedText}>Login</Text>
              </View>
              <LinearGradient colors={["#17B3E8", "#7C38FF"]} style={styles.authTabActive}>
                <Text style={styles.authTabActiveText}>Sign Up</Text>
              </LinearGradient>
            </View>

            <Text style={styles.label}>Email or Username</Text>
            <View style={styles.inputRow}>
              <Search size={16} color="#98A0B3" />
              <TextInput
                value={identifier}
                onChangeText={setIdentifier}
                placeholder="faizankhan or faizan.khan@example.com"
                placeholderTextColor="#6D758D"
                style={styles.input}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Pressable
              style={[styles.primaryButton, signInMutation.isPending && styles.primaryDisabled]}
              onPress={() => signInMutation.mutate(identifier.trim())}
              disabled={signInMutation.isPending}
              testID="sign-in-button"
            >
              <LinearGradient colors={["#17B3E8", "#7C38FF"]} style={styles.primaryButtonBg}>
                <LogIn size={16} color="#FFFFFF" />
                <Text style={styles.primaryText}>
                  {signInMutation.isPending ? "Signing in..." : "Create Account"}
                </Text>
              </LinearGradient>
            </Pressable>
            </View>

          <View style={styles.cardSecondary}>
            <Text style={styles.sectionTitle}>Quick Profiles</Text>
            <Text style={styles.sectionSubtitle}>Tap to autofill a fake user from the backend database.</Text>
            {suggestedProfiles.map((profile) => (
              <Pressable
                key={profile.id}
                style={styles.profileItem}
                onPress={() => setIdentifier(profile.username)}
              >
                <View style={styles.avatarStub}>
                  <UserRound size={16} color="#F5F7FF" />
                </View>
                <View style={styles.profileTextWrap}>
                  <Text style={styles.profileName}>{profile.displayName}</Text>
                  <Text style={styles.profileMeta}>@{profile.username} · {profile.role}</Text>
                </View>
                {profile.role === "winner" ? <Crown size={16} color="#F5B301" /> : <Sparkles size={16} color="#8FA8FF" />}
              </Pressable>
            ))}
          </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  container: {
    paddingHorizontal: isCompact ? 12 : 20,
    paddingTop: isCompact ? 26 : 36,
    paddingBottom: 28,
    alignItems: "center",
  },
  phoneShell: {
    width: "100%",
    maxWidth: 390,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#D8DEEA",
    backgroundColor: "#FDFEFF",
    paddingHorizontal: isCompact ? 14 : 18,
    paddingVertical: isCompact ? 18 : 22,
    gap: 14,
    shadowColor: "#2D3B60",
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  logoWrap: {
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  logoCircle: {
    width: 52,
    height: 52,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  logoInner: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  heroTitle: {
    color: "#2D59D6",
    fontSize: isCompact ? 26 : 28,
    fontWeight: "800",
    lineHeight: isCompact ? 30 : 34,
  },
  heroSubtitle: {
    color: "#67748F",
    fontSize: 13,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#DDE4F1",
    padding: isCompact ? 12 : 14,
    gap: 10,
  },
  cardSecondary: {
    backgroundColor: "#F7F9FD",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E1E7F3",
    padding: isCompact ? 12 : 14,
    gap: 10,
  },
  authSwitch: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#F1F4FA",
    borderRadius: 12,
    padding: 4,
    marginBottom: 4,
  },
  authTabMuted: {
    flex: 1,
    borderRadius: 10,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  authTabMutedText: {
    color: "#5D6B88",
    fontWeight: "700",
  },
  authTabActive: {
    flex: 1,
    borderRadius: 10,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  authTabActiveText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  label: {
    color: "#425377",
    fontWeight: "700",
    fontSize: 13,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D8DEEC",
    borderRadius: 12,
    backgroundColor: "#F6F8FD",
    paddingHorizontal: 10,
    gap: 8,
  },
  input: {
    flex: 1,
    color: "#263654",
    fontSize: 15,
    paddingVertical: 12,
  },
  primaryButton: {
    minHeight: 48,
    borderRadius: 12,
    overflow: "hidden",
  },
  primaryButtonBg: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  primaryDisabled: {
    opacity: 0.6,
  },
  primaryText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  sectionTitle: {
    color: "#34466C",
    fontSize: 15,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: "#75829F",
    fontSize: 12,
  },
  profileItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DEE4F1",
    borderRadius: 12,
    padding: 10,
  },
  avatarStub: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2B61DD",
  },
  profileTextWrap: {
    flex: 1,
  },
  profileName: {
    color: "#2E416A",
    fontSize: 13,
    fontWeight: "700",
  },
  profileMeta: {
    color: "#8090B0",
    fontSize: 12,
  },
});
