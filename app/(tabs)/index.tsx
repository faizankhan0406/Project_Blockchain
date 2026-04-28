import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { CircleCheck, LoaderCircle, Trophy, Wallet } from "lucide-react-native";
import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import Colors from "@/constants/colors";
import { enterLottery, fetchPlayers, triggerWinnerSelection } from "@/lib/api";
import { connectBrowserWallet } from "@/lib/wallet";

type TxStatus = "idle" | "pending" | "success" | "error";

const truncateAddress = (address: string): string => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

function ActionButton({
  title,
  onPress,
  disabled,
  loading,
  variant = "primary",
  testID,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary";
  testID: string;
}) {
  const scaleValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[styles.actionButtonWrap, { transform: [{ scale: scaleValue }] }]}>
      <Pressable
        testID={testID}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[
          styles.actionButton,
          variant === "secondary" && styles.actionButtonSecondary,
          (disabled || loading) && styles.actionButtonDisabled,
        ]}
      >
        {variant === "primary" && <LinearGradient colors={["#17B3E8", "#7C38FF"]} style={styles.primaryButtonGradient} />}
        {loading ? (
          <ActivityIndicator color={variant === "primary" ? "#FFFFFF" : "#38507A"} />
        ) : (
          <Text
            style={[
              styles.actionButtonText,
              variant === "secondary" && styles.actionButtonTextSecondary,
            ]}
          >
            {title}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

export default function LotteryDashboardScreen() {
  const queryClient = useQueryClient();

  const [walletAddress, setWalletAddress] = useState("");
  const [amount, setAmount] = useState("0.01");
  const [txHash, setTxHash] = useState("");
  const [txStatus, setTxStatus] = useState<TxStatus>("idle");
  const [statusMessage, setStatusMessage] = useState(
    "Ready to join the lottery."
  );

  const playersQuery = useQuery({
    queryKey: ["lottery", "players"],
    queryFn: fetchPlayers,
  });

  const enterMutation = useMutation({
    mutationFn: enterLottery,
    onMutate: () => {
      setTxStatus("pending");
      setStatusMessage("Transaction submitted. Waiting for confirmation...");
      setTxHash("");
    },
    onSuccess: (data: any) => {
      setTxHash(data.hash);
      setTxStatus("success");
      setStatusMessage("You are in the lottery.");
      queryClient.invalidateQueries({ queryKey: ["lottery", "players"] });
    },
    onError: (error: any) => {
      setTxStatus("error");
      setStatusMessage(error?.message ?? "Transaction failed");
    },
  });

  const winnerMutation = useMutation({
    mutationFn: triggerWinnerSelection,
    onMutate: () => {
      setTxStatus("pending");
      setStatusMessage("Picking winner on-chain...");
      setTxHash("");
    },
    onSuccess: (data: any) => {
      setTxHash(data.hash);
      setTxStatus("success");
      setStatusMessage(`Winner selected: ${truncateAddress(data.winner)}`);
      queryClient.invalidateQueries({ queryKey: ["lottery", "players"] });
    },
    onError: (error: any) => {
      setTxStatus("error");
      setStatusMessage(error?.message ?? "Winner selection failed");
    },
  });

  const currentWinner = useMemo(
    () => playersQuery.data?.winner ?? "",
    [playersQuery.data?.winner]
  );

  const connectWallet = async () => {
    try {
      const connection = await connectBrowserWallet();
      setWalletAddress(connection.address);
      setStatusMessage("Wallet connected.");
    } catch (error: any) {
      const message = error?.message ?? "Wallet connection failed.";
      Alert.alert("Wallet error", message);
      setStatusMessage(message);
      setTxStatus("error");
    }
  };

  const handleEnterLottery = () => {
    if (!walletAddress) {
      Alert.alert("Wallet required", "Connect or enter a wallet address first.");
      return;
    }

    const amountNumber = Number(amount);

    if (!Number.isFinite(amountNumber) || amountNumber < 0.01) {
      Alert.alert("Invalid amount", "Minimum entry fee is 0.01 ETH.");
      return;
    }

    enterMutation.mutate({
      playerAddress: walletAddress,
      amountEth: amount,
    });
  };

  const showPhoneFrame = Platform.OS === "web" && width >= 860;

  const content = (
    <View style={styles.contentShell}>

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Blockchain Lottery DApp</Text>
        <Text style={styles.heroSubtitle}>
          Frontend → REST API → Smart Contract → Ethereum Testnet
        </Text>
      </View>

      <View style={styles.grid}>
        <View style={styles.column}>
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Wallet</Text>

              <Pressable onPress={connectWallet}>
                <View style={styles.connectBadge}>
                  <Wallet size={14} color={Colors.lottery.accent} />
                  <Text style={styles.connectText}>Connect</Text>
                </View>
              </Pressable>
            </View>

            <TextInput
              value={walletAddress}
              onChangeText={setWalletAddress}
              placeholder="0x..."
              placeholderTextColor="#6C748B"
              style={styles.input}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Entry Amount (ETH)</Text>

            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.01"
              placeholderTextColor="#6C748B"
              style={styles.input}
            />

            <Text style={styles.helperText}>Minimum: 0.01 ETH</Text>
          </View>

          <View style={styles.actionsRow}>
            <ActionButton
              title="Enter Lottery"
              onPress={handleEnterLottery}
              loading={enterMutation.isPending}
              variant="primary"
              testID="enter-lottery-button"
            />

            <ActionButton
              title="Pick Winner"
              onPress={() => winnerMutation.mutate()}
              loading={winnerMutation.isPending}
              disabled={(playersQuery.data?.count ?? 0) < 1}
              variant="secondary"
              testID="pick-winner-button"
            />
          </View>

          <Pressable
            onPress={() => playersQuery.refetch()}
            style={styles.refreshButton}
          >
            {playersQuery.isFetching ? (
              <LoaderCircle color={Colors.lottery.accent} size={16} />
            ) : (
              <Text style={styles.refreshText}>View Players</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.column}>
          <View style={styles.statusCard}>
            <Text style={styles.sectionTitle}>Transaction Status</Text>

            <Text
              style={[
                styles.statusText,
                txStatus === "error" && styles.errorText,
                txStatus === "success" && styles.successText,
              ]}
            >
              {statusMessage}
            </Text>

            {!!txHash && (
              <Pressable
                onPress={() =>
                  Linking.openURL(`https://sepolia.etherscan.io/tx/${txHash}`)
                }
              >
                <Text style={styles.hashText}>{txHash}</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Current Pool</Text>
              <Text style={styles.poolCount}>{playersQuery.data?.count ?? 0} players</Text>
            </View>
            <Text style={styles.helperText}>
              Participants are stored in static mode or API depending on your runtime setup.
            </Text>
          </View>

          <View style={styles.winnerCard}>
            <Trophy color={Colors.lottery.accent} size={22} />

            <View>
              <Text style={styles.winnerTitle}>Latest Winner</Text>
              <Text style={styles.winnerValue}>
                {currentWinner
                  ? truncateAddress(currentWinner)
                  : "No winner selected"}
              </Text>
            </View>

            <CircleCheck color={Colors.lottery.success} size={18} />
          </View>

          <Link href={"/hub" as const} style={styles.docsLink}>
            Open Feature Hub
          </Link>
        </View>
      </View>
    </View>
  );

  return (
    <LinearGradient colors={["#ECEFF6", "#F8F9FD"]} style={styles.root}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.stageWrap}>
          {showPhoneFrame ? (
            <View style={styles.phoneFrame}>
              <View style={styles.phoneNotch} />
              <View style={styles.phoneInner}>{content}</View>
            </View>
          ) : (
            content
          )}
        </View>

      </ScrollView>
    </LinearGradient>
  );
}

const { width } = Dimensions.get("window");
const isSmallScreen = width < 380;
const isMediumScreen = width < 480;

const styles = StyleSheet.create({
  root: { flex: 1 },

  container: {
    paddingVertical: isSmallScreen ? 12 : 18,
    paddingHorizontal: isSmallScreen ? 10 : 14,
    paddingBottom: 36,
    alignItems: "center",
  },

  stageWrap: {
    width: "100%",
    alignItems: "center",
  },

  phoneFrame: {
    width: 470,
    maxWidth: "96%",
    borderRadius: 52,
    backgroundColor: "#1D2A40",
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 12,
    borderWidth: 2,
    borderColor: "#293A58",
    shadowColor: "#0E1B2E",
    shadowOpacity: 0.28,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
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
    borderRadius: 38,
    overflow: "hidden",
    backgroundColor: "#ECEFF6",
    paddingHorizontal: 8,
    paddingVertical: 8,
  },

  contentShell: {
    width: "100%",
    maxWidth: 430,
    gap: 12,
  },

  grid: {
    flexDirection: "column",
    gap: 12,
  },

  column: {
    flex: 1,
    gap: 12,
  },

  heroCard: {
    backgroundColor: "#FDFEFF",
    borderWidth: 1,
    borderColor: "#DDE3F2",
    borderRadius: 20,
    padding: isSmallScreen ? 12 : 16,
    gap: 8,
    shadowColor: "#223355",
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },

  heroTitle: {
    color: "#1E2B4A",
    fontSize: isSmallScreen ? 28 : 32,
    fontWeight: "800",
  },

  heroSubtitle: {
    color: "#6D7892",
    fontSize: isSmallScreen ? 12 : 14,
    lineHeight: 20,
  },

  card: {
    backgroundColor: "#FDFEFF",
    borderWidth: 1,
    borderColor: "#DDE3F2",
    borderRadius: 18,
    padding: isSmallScreen ? 12 : 14,
    gap: 8,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },

  sectionTitle: {
    color: "#2A3A60",
    fontSize: isSmallScreen ? 15 : 17,
    fontWeight: "700",
  },

  connectBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: "#8BCFF155",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: "#ECF7FD",
  },

  connectText: {
    color: "#1699D6",
    fontSize: isSmallScreen ? 10 : 12,
    fontWeight: "700",
  },

  input: {
    borderWidth: 1,
    borderColor: "#D8DEED",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: isSmallScreen ? 10 : 12,
    color: "#243252",
    backgroundColor: "#F6F8FD",
    fontSize: isSmallScreen ? 15 : 16,
  },

  helperText: {
    color: "#7A88A8",
    fontSize: isSmallScreen ? 12 : 13,
  },

  actionsRow: {
    gap: 10,
    flexDirection: "row",
    flexWrap: "wrap",
  },

  actionButtonWrap: {
    flex: 1,
    minWidth: isSmallScreen ? "100%" : 140,
  },

  actionButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#CED7EA",
    overflow: "hidden",
    position: "relative",
  },

  primaryButtonGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 14,
  },

  actionButtonSecondary: {
    backgroundColor: "#F2F5FB",
    borderColor: "#D0D9EC",
  },

  actionButtonDisabled: {
    opacity: 0.4,
  },

  actionButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: isSmallScreen ? 14 : 15,
  },

  actionButtonTextSecondary: {
    color: "#31466F",
  },

  poolCount: {
    color: "#1D9DD8",
    fontWeight: "700",
    fontSize: isSmallScreen ? 12 : 13,
  },

  refreshButton: {
    borderWidth: 1,
    borderColor: "#CDD7EB",
    borderRadius: 12,
    paddingVertical: isSmallScreen ? 10 : 12,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },

  refreshText: {
    color: "#3A507C",
    fontWeight: "700",
    fontSize: isSmallScreen ? 13 : 14,
  },

  statusCard: {
    backgroundColor: "#FDFEFF",
    borderWidth: 1,
    borderColor: "#DDE3F2",
    borderRadius: 18,
    padding: isSmallScreen ? 12 : 14,
    gap: 8,
  },

  statusText: {
    color: "#516287",
    fontSize: isSmallScreen ? 13 : 14,
  },

  errorText: {
    color: "#F31260",
  },

  successText: {
    color: "#17C964",
  },

  hashText: {
    color: "#2368D9",
    fontSize: isSmallScreen ? 11 : 12,
    textDecorationLine: "underline",
  },

  winnerCard: {
    backgroundColor: "#FDFEFF",
    borderWidth: 1,
    borderColor: "#DDE3F2",
    borderRadius: 18,
    padding: isSmallScreen ? 12 : 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },

  winnerTitle: {
    color: "#7A89A9",
    fontSize: isSmallScreen ? 11 : 12,
  },

  winnerValue: {
    color: "#273A61",
    fontSize: isSmallScreen ? 13 : 14,
    fontWeight: "700",
  },

  docsLink: {
    color: "#2C6FDF",
    textAlign: "center",
    fontWeight: "700",
    marginTop: 8,
    fontSize: isSmallScreen ? 12 : 14,
  },
});