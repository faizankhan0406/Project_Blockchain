import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo } from "react";
import { Dimensions, FlatList, Platform, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import Colors from "../../constants/colors";
import { addFakeParticipant, fetchPlayers } from "@/lib/api";

const { width } = Dimensions.get("window");
const isSmallScreen = width < 380;
const showPhoneFrame = Platform.OS === "web" && width >= 860;

const truncateAddress = (address: string): string =>
  `${address.slice(0, 6)}...${address.slice(-4)}`;

export default function PlayersScreen() {
  const queryClient = useQueryClient();

  const playersQuery = useQuery({
    queryKey: ["lottery", "players"],
    queryFn: fetchPlayers,
  });

  const addParticipantMutation = useMutation({
    mutationFn: addFakeParticipant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lottery", "players"] });
    },
  });

  const players = useMemo(() => playersQuery.data?.players ?? [], [playersQuery.data?.players]);

  const content = (
    <>
      <View style={styles.header}>
        <Text style={styles.title}>Participants</Text>
        <Text style={styles.subtitle} testID="players-count-text">
          {players.length} players in the lottery
        </Text>
        <Pressable
          onPress={() => addParticipantMutation.mutate()}
          style={[styles.addButton, addParticipantMutation.isPending && styles.addButtonDisabled]}
          disabled={addParticipantMutation.isPending}
          testID="add-fake-participant-button"
        >
          <Text style={styles.addButtonText}>
            {addParticipantMutation.isPending ? "Adding..." : "Add Participant"}
          </Text>
        </Pressable>
      </View>

      <FlatList
        testID="players-list"
        data={players}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={playersQuery.isRefetching}
            onRefresh={() => playersQuery.refetch()}
            tintColor={Colors.lottery.accent}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No entries yet</Text>
            <Text style={styles.emptySubtitle}>Use the Dashboard tab to enter the lottery.</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={styles.row} testID={`player-row-${index}`}>
            <Text style={styles.index}>#{index + 1}</Text>
            <Text style={styles.address}>{truncateAddress(item)}</Text>
          </View>
        )}
      />
    </>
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
  root: {
    flex: 1,
  },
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
  header: {
    paddingHorizontal: isSmallScreen ? 12 : 16,
    paddingTop: isSmallScreen ? 12 : 16,
    paddingBottom: 8,
    gap: 4,
  },
  title: {
    color: "#2D3E63",
    fontSize: isSmallScreen ? 20 : 24,
    fontWeight: "800",
  },
  subtitle: {
    color: "#7181A3",
    fontSize: isSmallScreen ? 12 : 13,
  },
  addButton: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: "#F5B301",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonText: {
    color: "#10131C",
    fontWeight: "800",
    fontSize: 12,
  },
  listContainer: {
    padding: isSmallScreen ? 12 : 16,
    paddingBottom: 96,
    gap: 10,
  },
  row: {
    backgroundColor: "#FDFEFF",
    borderWidth: 1,
    borderColor: "#DDE4F1",
    borderRadius: 14,
    padding: isSmallScreen ? 12 : 14,
    flexDirection: "row",
    alignItems: "center",
    gap: isSmallScreen ? 8 : 12,
    flexWrap: "wrap",
  },
  index: {
    color: "#F5B301",
    width: isSmallScreen ? 35 : 42,
    fontWeight: "700",
    fontSize: isSmallScreen ? 13 : 14,
  },
  address: {
    color: "#32486F",
    fontSize: isSmallScreen ? 13 : 15,
    fontWeight: "600",
    flex: 1,
  },
  emptyCard: {
    backgroundColor: "#FDFEFF",
    borderWidth: 1,
    borderColor: "#DDE4F1",
    borderRadius: 14,
    padding: isSmallScreen ? 14 : 18,
    marginTop: isSmallScreen ? 12 : 18,
    marginHorizontal: isSmallScreen ? 12 : 0,
  },
  emptyTitle: {
    color: "#2D3E63",
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: "700",
  },
  emptySubtitle: {
    color: "#7181A3",
    marginTop: 6,
    fontSize: isSmallScreen ? 12 : 13,
  },
});
