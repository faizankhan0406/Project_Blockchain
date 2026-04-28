import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type ErrorBoundaryState = {
  hasError: boolean;
  message: string;
};

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren,
  ErrorBoundaryState
> {
  public constructor(props: React.PropsWithChildren) {
    super(props);
    this.state = {
      hasError: false,
      message: "",
    };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message,
    };
  }

  public componentDidCatch(error: Error): void {
    console.error("[error-boundary] Unhandled UI error", error);
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, message: "" });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>{this.state.message}</Text>
          <Pressable
            testID="error-boundary-retry"
            onPress={this.handleRetry}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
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
    fontSize: 22,
    fontWeight: "700",
  },
  message: {
    color: "#98A0B3",
    fontSize: 14,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#F5B301",
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginTop: 8,
  },
  buttonText: {
    color: "#121212",
    fontWeight: "700",
  },
});
