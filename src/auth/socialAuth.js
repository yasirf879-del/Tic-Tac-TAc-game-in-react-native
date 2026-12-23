
import { useState } from "react";
import { Alert } from "react-native";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import {
  GoogleAuthProvider,
  signInWithCredential,
} from "firebase/auth";
import { auth } from "../../firebase.config";
import { createSocialUserIfNeeded } from "../manager/authManager";
GoogleSignin.configure({
  webClientId: "419516806367-cf0bfdcdlih8d7crde7t6ug4ch04djkl.apps.googleusercontent.com",
});
export function useGoogleLogin() {
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    try {
      setLoading(true);

      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      const response = await GoogleSignin.signIn();

      const idToken = response?.data?.idToken;

      if (!idToken) {
        throw new Error("Google did not return an ID token.");
      }

      const credential = GoogleAuthProvider.credential(idToken);

      // Authenticate with Firebase only once.
      const result = await signInWithCredential(auth, credential);

      // Create or retrieve the application user profile.
      await createSocialUserIfNeeded(result.user);

      Alert.alert("Success", "You are now logged in!");
    } catch (error) {
      // Handle cancellation without displaying an error.
      if (error?.code === "SIGN_IN_CANCELLED") {
        return;
      }

      // Alert requires a string, not an error object.
      Alert.alert(
        "Google Sign-in Error",
        error?.message || "Something went wrong."
      );

      console.error("Google Sign-in Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return { signIn, loading };
}
