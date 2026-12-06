import React from "react";
import "react-native-gesture-handler";
import { Provider, useSelector, useDispatch } from "react-redux";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerItem } from "@react-navigation/drawer";
import { ActivityIndicator, Button, Text, View, StyleSheet } from "react-native";
import { PaperProvider } from "react-native-paper";
import store from "./redux/store";
import AuthProvider from "./providers/AuthProvider";
import { useAuth } from "./contexts/AuthContext";
import { fetchUser } from "./redux/userSlice";
import SignInPage from "./signinPage";
import RegisterPage from "./register";
import AboutPage from "./About";
import StackProfilePage from "./profiles/stackProfilePage";
import StackQuizPage from "./quiz/stackQuizPage";
import StackQuestionPage from "./question/stackQuestionPage";
import FlashCardStack from "./flashCards/flashCardStack";

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: "#165D9C", background: "#F3F6FA" } };

function AppDrawer(props) {
  const { logOut } = useAuth();
  return (
    <DrawerContentScrollView {...props}>
      <View style={{ padding: 20 }}><Text style={{ fontSize: 23, fontWeight: "700", color: "#165D9C" }}>QuizAp</Text><Text>Learning & assessment</Text></View>
      <DrawerItemList {...props} />
      <DrawerItem label="Switch group" onPress={() => props.navigation.navigate("ProfileStack", { screen: "User Mode" })} />
      <DrawerItem label="Sign out" onPress={logOut} />
    </DrawerContentScrollView>
  );
}

function Dashboard() {
  const { currentGroupCadre: role, currentGroupName: group } = useSelector(s => s.user);
  return (
    <Drawer.Navigator key={group || "no-group"} drawerContent={props => <AppDrawer {...props} />} screenOptions={{ headerShown: false, drawerActiveTintColor: "#165D9C" }}>
      <Drawer.Screen name="ProfileStack" component={StackProfilePage} options={{ title: "Home", headerShown: true }} />
      {role && role !== "Candidate" && <Drawer.Screen name="QuestionStack" component={StackQuestionPage} options={{ title: "Question bank", headerShown: true }} />}
      {(role === "Admin" || role === "Chief Examiner") && <Drawer.Screen name="QuizStack" component={StackQuizPage} options={{ title: "Quizzes", headerShown: true }} />}
      {role && <Drawer.Screen name="FlashCardStack" component={FlashCardStack} options={{ title: "Flashcards", headerShown: true }} />}
      <Drawer.Screen name="About" component={AboutPage} options={{ title: "About", headerShown: true }} />
    </Drawer.Navigator>
  );
}

function RootNavigation() {
  const { authReady, userId, emailVerified, DbUser, errorMessage } = useSelector(s => s.user);
  const dispatch = useDispatch();
  const { logOut } = useAuth();
  if (!authReady || (userId && emailVerified && !DbUser)) {
    return (
      <View style={styles.container}>
        {errorMessage ? <><Text accessibilityRole="alert">Could not load your profile. {errorMessage}</Text><Button title="Retry" onPress={() => dispatch(fetchUser(userId))} /><Button title="Sign out" onPress={logOut} /></> : <><ActivityIndicator size="large" color="#165D9C" /><Text>Loading your workspace…</Text></>}
      </View>
    );
  }
  return (
    <NavigationContainer theme={theme}>
      {userId && emailVerified && DbUser ? <Dashboard /> :
        <Stack.Navigator>
          <Stack.Screen name="SignIn" component={SignInPage} options={{ title: "QuizAp", headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterPage} />
          <Stack.Screen name="About" component={AboutPage} />
        </Stack.Navigator>}
    </NavigationContainer>
  );
}
export default function App() {
  return <Provider store={store}><PaperProvider><AuthProvider><RootNavigation /></AuthProvider></PaperProvider></Provider>;
}
export const styles = StyleSheet.create({
  input: { borderWidth: 2, width: "90%", margin: 4, paddingHorizontal: 16, fontSize: 16 },
  container: { flex: 1, backgroundColor: "#F3F6FA", alignItems: "center", justifyContent: "center", padding: 20 },
});
