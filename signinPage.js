import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import auth from "@react-native-firebase/auth";
import { GoogleSignin, GoogleSigninButton } from "@react-native-google-signin/google-signin";
import { AppleButton, appleAuth } from "@invertase/react-native-apple-authentication";
import Register from "./register";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showRegister, setShowRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  useEffect(() => {
    GoogleSignin.configure({ webClientId: "505311216624-aa9fn3b0830tub61h4iort30qqr8pib6.apps.googleusercontent.com", offlineAccess: true });
  }, []);
  async function run(action) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try { await action(); }
    catch (error) { Alert.alert("Unable to continue", error.message || "Please try again."); }
    finally { inFlight.current = false; setBusy(false); }
  }
  async function login() {
    if (!email.trim() || !password) { Alert.alert("Enter your email and password"); return; }
    const result = await auth().signInWithEmailAndPassword(email.trim(), password);
    if (!result.user.emailVerified) {
      await auth().signOut();
      Alert.alert("Verify your email", "Open the verification email, then sign in again.");
    }
  }
  async function resetPassword() {
    if (!email.trim()) { Alert.alert("Enter your email address"); return; }
    await auth().sendPasswordResetEmail(email.trim());
    Alert.alert("Check your email", "If an account exists, follow the password reset instructions.");
  }
  async function googleLogin() {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const { idToken } = await GoogleSignin.signIn();
    if (!idToken) throw new Error("Google sign-in did not return a token.");
    await auth().signInWithCredential(auth.GoogleAuthProvider.credential(idToken));
  }
  async function appleLogin() {
    const result = await appleAuth.performRequest({ requestedOperation: appleAuth.Operation.LOGIN, requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL] });
    if (!result.identityToken) throw new Error("Apple sign-in did not return a token.");
    await auth().signInWithCredential(auth.AppleAuthProvider.credential(result.identityToken, result.nonce));
  }
  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.brand}>QuizAp</Text>
          <Text style={styles.title}>{showRegister ? "Create your account" : "Welcome back"}</Text>
          <Text style={styles.subtitle}>Prepare, practise and assess with confidence.</Text>
          {showRegister ? <Register /> : <>
            <Text style={styles.label}>Email address</Text>
            <TextInput accessibilityLabel="Email address" style={styles.input} value={email} onChangeText={setEmail} editable={!busy} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" placeholder="you@example.com" placeholderTextColor="#64748B" />
            <Text style={styles.label}>Password</Text>
            <TextInput accessibilityLabel="Password" style={styles.input} value={password} onChangeText={setPassword} editable={!busy} secureTextEntry autoComplete="current-password" placeholder="Your password" placeholderTextColor="#64748B" />
            <TouchableOpacity accessibilityRole="button" disabled={busy} style={[styles.primary, busy && { opacity: 0.6 }]} onPress={() => run(login)}>
              {busy ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryText}>Sign in</Text>}
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={() => run(resetPassword)}><Text style={styles.link}>Forgot password?</Text></TouchableOpacity>
            <Text style={styles.divider}>or continue with</Text>
            <GoogleSigninButton disabled={busy} style={styles.social} size={GoogleSigninButton.Size.Wide} color={GoogleSigninButton.Color.Dark} onPress={() => run(googleLogin)} />
            {Platform.OS === "ios" && appleAuth.isSupported && <AppleButton buttonStyle={AppleButton.Style.BLACK} buttonType={AppleButton.Type.SIGN_IN} style={styles.social} onPress={() => run(appleLogin)} />}
          </>}
          <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={() => setShowRegister(!showRegister)}><Text style={styles.link}>{showRegister ? "Already registered? Sign in" : "New to QuizAp? Create an account"}</Text></TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F3F6FA" },
  content: { flexGrow: 1, justifyContent: "center", padding: 24 },
  card: { backgroundColor: "#FFF", borderRadius: 24, padding: 24, width: "100%", maxWidth: 460, alignSelf: "center", borderWidth: 1, borderColor: "#DCE5EF" },
  brand: { color: "#165D9C", fontWeight: "800", fontSize: 27, marginBottom: 24 },
  title: { color: "#10243A", fontSize: 28, fontWeight: "700" },
  subtitle: { color: "#526579", marginTop: 8, marginBottom: 24, lineHeight: 21 },
  label: { color: "#10243A", fontWeight: "600", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 10, padding: 12, minHeight: 50, marginBottom: 16, fontSize: 16, color: "#10243A" },
  primary: { backgroundColor: "#165D9C", minHeight: 50, alignItems: "center", justifyContent: "center", borderRadius: 10 },
  primaryText: { color: "#FFF", fontWeight: "700", fontSize: 16 },
  link: { color: "#165D9C", textAlign: "center", paddingVertical: 15, fontWeight: "600" },
  divider: { textAlign: "center", color: "#526579", marginVertical: 8 },
  social: { width: 220, height: 48, alignSelf: "center", marginVertical: 5 },
});
