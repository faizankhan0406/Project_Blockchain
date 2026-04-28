import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Crown, LogOut, Mail, Trophy, Wallet } from "lucide-react-native";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { FakeUserProfile } from "@/lib/api";
import { addFakeProfile, fetchFakeProfiles, fetchPlayers, fetchWinnerProfile } from "@/lib/api";
import { clearStoredUser, getStoredUser } from "@/lib/auth";

const { width } = Dimensions.get("window");
const isSmallScreen = width < 380;
const showPhoneFrame = Platform.OS === "web" && width >= 860;

const truncate = (value: string) => `${value.slice(0, 6)}...${value.slice(-4)}`;

export default function ProfileScreen() {
  const queryClient = useQueryClient();
  const [user, setUser] = React.useState<FakeUserProfile | null>(null);
  const [loadingUser, setLoadingUser] = React.useState(true);

  React.useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      const stored = await getStoredUser();
      if (!isMounted) {
        return;
      }

      setUser(stored);
      setLoadingUser(false);
    };

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const playersQuery = useQuery({
    queryKey: ["lottery", "players"],
    queryFn: fetchPlayers,
  });

  const profilesQuery = useQuery({
    queryKey: ["auth", "profiles"],
    queryFn: fetchFakeProfiles,
  });

  const winnerProfileQuery = useQuery({
    queryKey: ["lottery", "winner-profile"],
    queryFn: fetchWinnerProfile,
  });

  const addProfileMutation = useMutation({
    mutationFn: addFakeProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "profiles"] });
    },
  });

  const signOut = async () => {
    await clearStoredUser();
    router.replace("/sign-in");
  };

  if (loadingUser) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color="#2C6FDF" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loaderWrap}>
        <Text style={styles.loaderText}>No signed in user.</Text>
        <Pressable style={styles.inlineButton} onPress={() => router.replace("/sign-in")}>
          <Text style={styles.inlineButtonText}>Go to Sign In</Text>
        </Pressable>
      </View>
    );
  }

  const content = (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.heroCard}>
        <Text style={styles.title}>{user.displayName}</Text>
        <Text style={styles.subtitle}>@{user.username} · {user.role}</Text>
        <View style={styles.row}>
          <Mail size={14} color="#7A89A8" />
          <Text style={styles.metaText}>{user.email}</Text>
        </View>
        <View style={styles.row}>
          <Wallet size={14} color="#7A89A8" />
          <Text style={styles.metaText}>{truncate(user.walletAddress)}</Text>
        </View>
        <Text style={styles.bio}>{user.bio}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Players</Text>
          <Text style={styles.statValue}>{playersQuery.data?.count ?? 0}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Profiles</Text>
          <Text style={styles.statValue}>{profilesQuery.data?.count ?? 0}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Your Wins</Text>
          <Text style={styles.statValue}>{user.wins}</Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Crown size={16} color="#2C6FDF" />
          <Text style={styles.sectionTitle}>Latest Winner Profile</Text>
        </View>
        {winnerProfileQuery.isLoading ? (
          <ActivityIndicator color="#2C6FDF" />
        ) : winnerProfileQuery.data?.profile ? (
          <View style={styles.winnerCard}>
            <Text style={styles.winnerName}>{winnerProfileQuery.data.profile.displayName}</Text>
            <Text style={styles.winnerMeta}>@{winnerProfileQuery.data.profile.username}</Text>
            <Text style={styles.winnerMeta}>Wins: {winnerProfileQuery.data.profile.wins}</Text>
          </View>
        ) : (
          <Text style={styles.emptyText}>No winner selected yet.</Text>
        )}
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Trophy size={16} color="#7C38FF" />
          <Text style={styles.sectionTitle}>All Profiles</Text>
        </View>
        <Pressable
          style={[styles.addProfileButton, addProfileMutation.isPending && styles.addProfileButtonDisabled]}
          onPress={() => addProfileMutation.mutate()}
          disabled={addProfileMutation.isPending}
          testID="add-profile-button"
        >
          <Text style={styles.addProfileButtonText}>
            {addProfileMutation.isPending ? "Adding..." : "Add Profile"}
          </Text>
        </Pressable>
        {(profilesQuery.data?.profiles ?? []).map((profile) => (
          <Pressable
            key={profile.id}
            style={styles.profileRow}
            onPress={() =>
              Alert.alert(profile.displayName, `${profile.email}\n${truncate(profile.walletAddress)}`)
            }
          >
            <View style={styles.profileBadge}>
              <Text style={styles.profileBadgeText}>{profile.username.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile.displayName}</Text>
              <Text style={styles.profileRole}>@{profile.username} · {profile.role}</Text>
            </View>
            <Text style={styles.profileWins}>{profile.wins}W</Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.signOutButton} onPress={signOut} testID="sign-out-button">
        <LogOut size={15} color="#FFFFFF" />
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );

  return (
    <LinearGradient colors={["#ECEFF6", "#F8F9FD"]} style={styles.root}>
      <View style={styles.stageWrap}>
        {showPhoneFrame ? (
          <View style={styles.phoneFrame}>
            <View style={styles.phoneNotch} />
            <View style={styles.phoneInner}>{content}</View>
          </View>
        ) : (
          <View style={styles.phoneInner}>{content}</View>
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  stageWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  phoneFrame: {
    width: 470,
    maxWidth: "96%",
    height: "100%",
    maxHeight: 900,
    borderRadius: 52,
    backgroundColor: "#1D2A40",
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 12,
    borderWidth: 2,
    borderColor: "#293A58",
  },
  phoneNotch: {
    alignSelf: "center",
    width: 128,
    height: 22,
    borderRadius: 999,
    backgroundColor: "#0F172A",
    marginBottom: 10,
  },
  phoneInner: {
    flex: 1,
    borderRadius: 38,
    overflow: "hidden",
    backgroundColor: "#ECEFF6",
  },
  container: {
    padding: 14,
    gap: 12,
    paddingBottom: 96,
  },
  loaderWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ECEFF6",
    gap: 10,
  },
  loaderText: {
    color: "#3B4F77",
  },
  inlineButton: {
    backgroundColor: "#2C6FDF",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  inlineButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  heroCard: {
    backgroundColor: "#FDFEFF",
    borderColor: "#DDE4F1",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  title: {
    color: "#2D3E63",
    fontSize: 23,
    fontWeight: "800",
  },
  subtitle: {
    color: "#7283A5",
    fontSize: 13,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    color: "#3C4F78",
    fontSize: 13,
  },
  bio: {
    color: "#6B7DA3",
    lineHeight: 20,
    fontSize: 13,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FDFEFF",
    borderWidth: 1,
    borderColor: "#DDE4F1",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    gap: 4,
  },
  statLabel: {
    color: "#7181A3",
    fontSize: 11,
  },
  statValue: {
    color: "#2D3E63",
    fontWeight: "800",
    fontSize: 16,
  },
  sectionCard: {
    backgroundColor: "#FDFEFF",
    borderWidth: 1,
    borderColor: "#DDE4F1",
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionTitle: {
    color: "#2D3E63",
    fontWeight: "700",
  },
  winnerCard: {
    backgroundColor: "#F2F5FB",
    borderWidth: 1,
    borderColor: "#D6DFF1",
    borderRadius: 12,
    padding: 10,
    gap: 2,
  },
  winnerName: {
    color: "#2D3E63",
    fontWeight: "800",
  },
  winnerMeta: {
    color: "#65779F",
    fontSize: 12,
  },
  emptyText: {
    color: "#7A8BAD",
    fontSize: 12,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FDFEFF",
    borderWidth: 1,
    borderColor: "#DDE4F1",
    borderRadius: 12,
    padding: 10,
  },
  profileBadge: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: "#2C6FDF",
    alignItems: "center",
    justifyContent: "center",
  },
  profileBadgeText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 12,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: "#2D3E63",
    fontWeight: "700",
    fontSize: 13,
  },
  profileRole: {
    color: "#7384A8",
    fontSize: 12,
  },
  profileWins: {
    color: "#7C38FF",
    fontWeight: "800",
    fontSize: 12,
  },
  addProfileButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#2C6FDF",
  },
  addProfileButtonDisabled: {
    opacity: 0.6,
  },
  addProfileButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
  },
  signOutButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: "#2C6FDF",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  signOutText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },
});
