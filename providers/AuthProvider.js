import React, { useEffect } from "react";
import { Alert, Platform } from "react-native";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";
import dynamicLinks from "@react-native-firebase/dynamic-links";
import messaging from "@react-native-firebase/messaging";
import { appleAuth } from "@invertase/react-native-apple-authentication";
import { requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { Settings } from "react-native-fbsdk-next";
import { useDispatch, useSelector } from "react-redux";

import {
  setLoading,
  setAuthSession,
  fetchUser,
  setDbUser,
  setDbUserFirstName,
  setDbUserLastName,
  setDbUserMiddleName,
  setPaymentStatus,
  setDbUserDateJoined,
  setDbUserExempted,
  setUserEmail,
  setUserId,
  setEmailVerified,
  setRunAppUseEffect,
  setOpenGroupList,
  setShowAdvert,
  setCurrentGroupName,
  setCurrentGroupCadre,
} from "../redux/userSlice";

import { AuthContext } from "../contexts/AuthContext";

/**
 * Helper: join group logic
 */
async function joinGroupByPasskey(passKey, dbUserFirstName, dispatch, userId) {
  try {
    const key = passKey.substring(passKey.indexOf("~") + 1).trim();
    const groupToJoin = passKey
      .substring(passKey.indexOf("?") + 1, passKey.indexOf("~"))
      .replace(/\+/g, " ");
    const groupToJoinId = groupToJoin.substring(0, groupToJoin.indexOf("-"));
    const invitedCadre = passKey
      .substring(0, passKey.indexOf("?"))
      .replace(/\+/g, " ");

    dispatch(setLoading(true));
    const arg = await firestore().collection("users").doc(groupToJoinId).get();
    const pass = arg?.data()?.[groupToJoin]?.examinerPass;
    const passFiltered = pass?.filter((item) => item.passKey === key && item.cadre === invitedCadre);
    if (!["Candidate", "Examiner", "Chief Examiner"].includes(invitedCadre)) {
      throw new Error("Invalid invitation role");
    }

    if (passFiltered?.length > 0) {
      pass.splice(pass.findIndex((item) => item.passKey === key), 1);
      await firestore()
        .collection("users")
        .doc(groupToJoinId)
        .update({ [`${groupToJoin}.examinerPass`]: pass });

      const docRef = firestore().collection("users").doc(userId);
      const doc = await docRef.get();
      let groupMembership = doc.data().groupMembership || [];
      let updatedGroupMemberships = groupMembership.filter(
        (ele) => ele.name !== groupToJoin || ele.cadre === "Admin"
      );

      const ownGroupMemberships = updatedGroupMemberships.findIndex(
        (ele) => ele.name === groupToJoin
      );
      if (ownGroupMemberships === -1) {
        await docRef.update({
          groupMembership: [
            ...updatedGroupMemberships,
            { cadre: invitedCadre, name: groupToJoin },
          ],
        });
      } else {
        await docRef.update({ groupMembership: updatedGroupMemberships });
      }

      const docRef2 = firestore().collection("users").doc(groupToJoinId);
      let members = arg.data()[groupToJoin].members || [];
      const updatedMembers = [
        ...members.filter((m) => m.userId !== userId),
        {
          dateJoin: Date.now(),
          cadre: invitedCadre,
          userId,
          firstName: dbUserFirstName,
        },
      ];
      await docRef2.update({ [`${groupToJoin}.members`]: updatedMembers });

      dispatch(setOpenGroupList(true));
      Alert.alert(`You successfully joined ${groupToJoin}`);
      dispatch(setLoading(false));
      dispatch(setRunAppUseEffect());
    } else {
      Alert.alert("pass key not authorized");
      dispatch(setLoading(false));
    }
  } catch (err) {
    Alert.alert("An error has occurred: " + err.message);
    dispatch(setLoading(false));
  }
}

export default function AuthProvider({ children }) {
  const dispatch = useDispatch();
  const dbUserFirstName = useSelector((s) => s.user.dbUserFirstName);
  const userId = useSelector((s) => s.user.userId);
  const verified = useSelector((s) => s.user.emailVerified);
  const refresh = useSelector((s) => s.user.runAppUseEffect);

  /**
   * Log out current user
   */
  async function logOut() {
    try {
      await auth().signOut();
      dispatch(setAuthSession({ userId: null, email: null, verified: false }));
    } catch (err) {
      Alert.alert(err.message);
    }
  }

  /**
   * Delete account
   */
  async function deleteAccount() {
    try {
      await firestore().collection("users").doc(userId).delete();
    } catch (err) {
      console.log("delete user doc error", err.message);
    }
    const user = auth().currentUser;
    if (!user) return;
    try {
      await user.delete();
      logOut();
      Alert.alert("Your account has been deleted.");
    } catch (err) {
      if (err.code === "auth/requires-recent-login") {
        Alert.alert("Re-authentication required. Please log in again.");
      } else {
        Alert.alert(err.message);
      }
    }
  }

  // keep existing useEffects for tracking, FCM, dynamic links, Apple/Facebook, etc.
  useEffect(() => {
    if (Platform.OS === "ios") {
      requestTrackingPermissionsAsync()
        .then(({ status }) => Settings.setAdvertiserTrackingEnabled(status === "granted"))
        .catch(() => Settings.setAdvertiserTrackingEnabled(false));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((user) => {
      dispatch(setAuthSession({ userId: user?.uid || null, email: user?.email || null, verified: user?.emailVerified === true }));
    });
    return unsubscribe;
  }, [dispatch]);

  useEffect(() => {
    if (userId && verified) dispatch(fetchUser(userId));
  }, [dispatch, userId, verified, refresh]);

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async () => {});
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = dynamicLinks().onLink((link) => {
      console.log("Dynamic Link received:", link.url);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        deleteAccount,
        logOut,
        joinGroupByPasskey: (passKey) =>
          joinGroupByPasskey(passKey, dbUserFirstName, dispatch, userId),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
