import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { CircleHelp } from "lucide-react-native";
import {
  Dimensions,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");
const isSmallScreen = width < 380;

export default function ModalScreen() {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={true}
      onRequestClose={() => router.back()}
    >
      <Pressable style={styles.overlay} onPress={() => router.back()}>
        <View style={styles.modalContent}>
          <CircleHelp color="#F5B301" size={24} />
          <Text style={styles.title}>Lottery Help</Text>
          <Text style={styles.description}>
            Enter at least 0.01 ETH, then use Pick Winner to execute the manager draw.
          </Text>

          <TouchableOpacity
            testID="modal-close-button"
            style={styles.closeButton}
            onPress={() => router.back()}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Pressable>

      <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(2, 4, 11, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  modalContent: {
    backgroundColor: "#11131A",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#2A3350",
    padding: isSmallScreen ? 16 : 24,
    margin: 0,
    alignItems: "center",
    minWidth: isSmallScreen ? "100%" : 300,
    maxWidth: isSmallScreen ? "100%" : 400,
    gap: 10,
  },
  title: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: "700",
    color: "#F5F7FF",
  },
  description: {
    textAlign: "center",
    color: "#98A0B3",
    lineHeight: 20,
    fontSize: isSmallScreen ? 13 : 14,
  },
  closeButton: {
    backgroundColor: "#F5B301",
    paddingHorizontal: isSmallScreen ? 20 : 24,
    paddingVertical: isSmallScreen ? 12 : 12,
    borderRadius: 10,
    minWidth: isSmallScreen ? "100%" : 100,
    marginTop: 8,
  },
  closeButtonText: {
    color: "#121212",
    fontWeight: "700",
    textAlign: "center",
    fontSize: isSmallScreen ? 14 : 15,
  },
});
