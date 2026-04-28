import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { Crown, Plus, Rocket, Users } from "lucide-react-native";
import React, { useMemo } from "react";
import { Dimensions, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { addFakeParticipant, addFakeProfile, fetchFakeProfiles, fetchPlayers } from "@/lib/api";

const { width } = Dimensions.get("window");
const isSmallScreen = width < 380;
const showPhoneFrame = Platform.OS === "web" && width >= 860;

export default function HubScreen() {
  const queryClient = useQueryClient();

  const playersQuery = useQuery({
    queryKey: ["lottery", "players"],
    queryFn: fetchPlayers,
  });

  const profilesQuery = useQuery({
    queryKey: ["auth", "profiles"],
    queryFn: fetchFakeProfiles,
  });

  const addParticipantMutation = useMutation({
    mutationFn: addFakeParticipant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lottery", "players"] });
    },
  });

  const addProfileMutation = useMutation({
    mutationFn: addFakeProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "profiles"] });
    },
  });

  const topProfiles = useMemo(() => {
    return [...(profilesQuery.data?.profiles ?? [])]
      .sort((a, b) => b.wins - a.wins)
      .slice(0, 5);
  }, [profilesQuery.data?.profiles]);

  const content = (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.heroCard}>
        <Text style={styles.title}>Feature Hub</Text>
        <Text style={styles.subtitle}>Useful extras for testing and demoing your lottery app quickly.</Text>
      </View>

      <View style={styles.gridRow}>
        <View style={styles.statCard}>
          <Users size={16} color="#2C6FDF" />
          <Text style={styles.statLabel}>Participants</Text>
          <Text style={styles.statValue}>{playersQuery.data?.count ?? 0}</Text>
        </View>
        <View style={styles.statCard}>
          <Crown size={16} color="#7C38FF" />
          <Text style={styles.statLabel}>Profiles</Text>
          <Text style={styles.statValue}>{profilesQuery.data?.count ?? 0}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <Pressable
          style={[styles.actionButton, addParticipantMutation.isPending && styles.actionButtonDisabled]}
          onPress={() => addParticipantMutation.mutate()}
          disabled={addParticipantMutation.isPending}
          testID="hub-add-participant"
        >
          <Rocket size={14} color="#FFFFFF" />
          <Text style={styles.actionText}>{addParticipantMutation.isPending ? "Adding Participant..." : "Add Participant"}</Text>
        </Pressable>

        <Pressable
          style={[styles.actionButtonSecondary, addProfileMutation.isPending && styles.actionButtonDisabled]}
          onPress={() => addProfileMutation.mutate()}
          disabled={addProfileMutation.isPending}
          testID="hub-add-profile"
        >
          <Plus size={14} color="#2D3E63" />
          <Text style={styles.actionTextSecondary}>{addProfileMutation.isPending ? "Adding Profile..." : "Add Profile"}</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Top Profiles</Text>
        {topProfiles.map((profile, index) => (
          <View key={profile.id} style={styles.listRow}>
            <Text style={styles.rank}>#{index + 1}</Text>
            <View style={styles.listContent}>
              <Text style={styles.profileName}>{profile.displayName}</Text>
              <Text style={styles.profileMeta}>@{profile.username}</Text>
            </View>
            <Text style={styles.wins}>{profile.wins} wins</Text>
          </View>
        ))}
      </View>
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
  heroCard: {
    backgroundColor: "#FDFEFF",
    borderColor: "#DDE4F1",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  title: {
    color: "#2D3E63",
    fontSize: isSmallScreen ? 22 : 24,
    fontWeight: "800",
  },
  subtitle: {
    color: "#7283A5",
    fontSize: 13,
  },
  gridRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FDFEFF",
    borderColor: "#DDE4F1",
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  statLabel: {
    color: "#7283A5",
    fontSize: 12,
  },
  statValue: {
    color: "#2D3E63",
    fontSize: 18,
    fontWeight: "800",
  },
  card: {
    backgroundColor: "#FDFEFF",
    borderColor: "#DDE4F1",
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  sectionTitle: {
    color: "#2D3E63",
    fontWeight: "800",
    fontSize: 15,
  },
  actionButton: {
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: "#2C6FDF",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  actionButtonSecondary: {
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: "#F2F5FB",
    borderColor: "#D6DFF1",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  actionTextSecondary: {
    color: "#2D3E63",
    fontWeight: "800",
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F2F5FB",
    borderColor: "#D6DFF1",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  rank: {
    width: 28,
    color: "#2C6FDF",
    fontWeight: "800",
  },
  listContent: {
    flex: 1,
  },
  profileName: {
    color: "#2D3E63",
    fontWeight: "700",
  },
  profileMeta: {
    color: "#7283A5",
    fontSize: 12,
  },
  wins: {
    color: "#7C38FF",
    fontWeight: "700",
    fontSize: 12,
  },
});
