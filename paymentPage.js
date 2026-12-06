import React, { useRef, useState } from "react";
import { ActivityIndicator, Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import auth from "@react-native-firebase/auth";
import { useDispatch } from "react-redux";
import { fetchUser } from "./redux/userSlice";

// The backend must create a user-bound checkout session, independently verify payment,
// and write the entitlement using a privileged server identity. Never trust client redirects.
const checkoutEndpoint = process.env.EXPO_PUBLIC_CHECKOUT_ENDPOINT;

export default function PaymentPage() {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const configured = typeof checkoutEndpoint === "string" && checkoutEndpoint.startsWith("https://");
  async function checkout(currency) {
    if (!configured || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const account = auth().currentUser;
      if (!account) throw new Error("Please sign in first.");
      const token = await account.getIdToken();
      const response = await fetch(checkoutEndpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ currency }),
      });
      if (!response.ok) throw new Error("Checkout is unavailable. Please try again.");
      const { checkoutUrl } = await response.json();
      if (typeof checkoutUrl !== "string" || !checkoutUrl.startsWith("https://")) throw new Error("Invalid checkout response.");
      await Linking.openURL(checkoutUrl);
    } catch (error) { Alert.alert("Payment unavailable", error.message); }
    finally { setBusy(false); inFlight.current = false; }
  }
  function refresh() {
    const uid = auth().currentUser?.uid;
    if (uid) dispatch(fetchUser(uid));
  }
  return (
    <View style={styles.container}>
      <Text style={styles.title}>QuizAp subscription</Text>
      <Text style={styles.description}>Renew your subscription to continue attempting quizzes and remove advertisements.</Text>
      {!configured && <Text accessibilityRole="alert" style={styles.notice}>Online renewal is temporarily unavailable. No payment will be collected until secure payment verification is configured.</Text>}
      {configured && ["NGN", "USD"].map(currency => <TouchableOpacity key={currency} accessibilityRole="button" style={styles.button} disabled={busy} onPress={() => checkout(currency)}><Text style={styles.buttonText}>Continue in {currency}</Text></TouchableOpacity>)}
      {busy && <ActivityIndicator />}
      <TouchableOpacity accessibilityRole="button" onPress={refresh}><Text style={styles.link}>Refresh subscription status</Text></TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "center", backgroundColor: "#F3F6FA" },
  title: { fontSize: 26, fontWeight: "700", color: "#10243A", marginBottom: 12 },
  description: { fontSize: 16, color: "#526579", lineHeight: 24, marginBottom: 20 },
  notice: { padding: 16, backgroundColor: "#FFF", borderRadius: 12, color: "#334155", lineHeight: 22 },
  button: { backgroundColor: "#165D9C", padding: 16, marginVertical: 6, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "#FFF", fontWeight: "700" },
  link: { color: "#165D9C", textAlign: "center", padding: 16, fontWeight: "600" },
});
