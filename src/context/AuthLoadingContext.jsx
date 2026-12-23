
import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
} from "react";
import { View, StyleSheet } from "react-native";
import GameLoadingScreen from "../components/GameLoadingScreen";

const AuthLoadingContext = createContext(null);

export function AuthLoadingProvider({ children }) {
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [message, setMessage] = useState("");

  
    const loadingStartedAt = useRef(0);
    const hideTimer = useRef(null);
    const startAuthLoading = (loadingMessage) => {
  if (hideTimer.current) {
    clearTimeout(hideTimer.current);
    hideTimer.current = null;
  }

  loadingStartedAt.current = Date.now();

  setMessage(loadingMessage || "Preparing your game...");
  setIsAuthLoading(true);
};

const stopAuthLoading = () => {
  const elapsed = Date.now() - loadingStartedAt.current;
  const remaining = Math.max(0, 1000 - elapsed);

  hideTimer.current = setTimeout(() => {
    setIsAuthLoading(false);
    setMessage("");
    hideTimer.current = null;
  }, remaining);
};

useEffect(() => {
  return () => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
    }
  };
}, []);
  

  return (
    <AuthLoadingContext.Provider
      value={{
        isAuthLoading,
        message,
        startAuthLoading,
        stopAuthLoading,
      }}
    >
      <View style={styles.container}>
        {children}

        {isAuthLoading && (
          <View style={styles.loadingOverlay}>
            <GameLoadingScreen message={message} />
          </View>
        )}
      </View>
    </AuthLoadingContext.Provider>
  );
}

export function useAuthLoading() {
  const context = useContext(AuthLoadingContext);

  if (!context) {
    throw new Error(
      "useAuthLoading must be used inside AuthLoadingProvider"
    );
  }

  return context;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    elevation: 999,
  },
});

