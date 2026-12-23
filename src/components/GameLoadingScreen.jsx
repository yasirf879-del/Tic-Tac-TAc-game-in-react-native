
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";

export default function GameLoadingScreen({ message }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // X and O pulsing animation
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );

    // Decorative rotating animation
    const rotate = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    pulse.start();
rotate.start();

// Progress bar animation
const progress = Animated.loop(
  Animated.sequence([
    Animated.timing(progressAnim, {
      toValue: 0.7,
      duration: 1200,
      useNativeDriver: false,
    }),
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: false,
    }),
    Animated.timing(progressAnim, {
      toValue: 0.7,
      duration: 500,
      useNativeDriver: false,
    }),
  ])
);

progress.start();
    return () => {
      pulse.stop();
      rotate.stop();
      progress.stop();
    };
  }, [pulseAnim, rotateAnim]);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={styles.container}>
      <Text style={styles.gameTitle}>TIC TAC TOE</Text>

      <View style={styles.centerContent}>
        <Text style={styles.heading}>Preparing Your Game</Text>

        <View style={styles.symbolContainer}>
          <Animated.Text
            style={[
              styles.xSymbol,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            X
          </Animated.Text>

          <Animated.View
            style={{ transform: [{ rotate: rotation }] }}
          >
            <Text style={styles.vsText}>VS</Text>
          </Animated.View>

          <Animated.Text
            style={[
              styles.oSymbol,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            O
          </Animated.Text>
        </View>

        <Text style={styles.message}>
          {message || "Connecting to Firebase..."}
        </Text>

        <View style={styles.progressBackground}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
              },
            ]}
          />
        </View>

        <Text style={styles.footer}>
          Please wait while we prepare your experience
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:"#7C4DFF",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  gameTitle: {
    position: "absolute",
    top: 70,
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    letterSpacing: 3,
  },
  centerContent: {
    width: "100%",
    alignItems: "center",
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    marginBottom: 45,
  },
  symbolContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 30,
    marginBottom: 45,
  },
  xSymbol: {
    color: "#38BDF8",
    fontSize: 75,
    fontWeight: "bold",
  },
  oSymbol: {
    color: "#FBBF24",
    fontSize: 75,
    fontWeight: "bold",
  },
  vsText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
  },
  message: {
    color: "#CBD5E1",
    fontSize: 15,
    marginBottom: 20,
  },
  progressBackground: {
    width: "100%",
    height: 9,
    backgroundColor: "#263449",
    borderRadius: 10,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#ebeaf0",
    borderRadius: 10,
  },
  footer: {
    color: "#94A3B8",
    fontSize: 12,
    textAlign: "center",
    marginTop: 25,
  },
});
