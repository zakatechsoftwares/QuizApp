// redux/userSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";
import { hasActiveSubscription } from "../utils/quizLogic";

const initialState = {
  userId: null,
  authReady: false,
  profileRequestId: null,
  userEmail: null,
  DbUser: null,
  loading: false,
  errorMessage: null,
  paymentStatus: false,
  currentGroupName: null,
  currentGroupCadre: null,
  runAppUseEffect: false,
  emailVerified: false,
  dbUserFirstName: null,
  dbUserLastName: null,
  dbUserMiddleName: null,
  dbUserDateJoined: null,
  dbUserExempted: null,
  openGroupList: false,
  questionCategory: null,
  showAdvert: false,
};

export const fetchUser = createAsyncThunk(
  "DbUser/fetchUser",
  async (userId, { rejectWithValue }) => {
    try {
      const account = auth().currentUser;
      if (!account || account.uid !== userId || !account.emailVerified) {
        return rejectWithValue("Please sign in with a verified account.");
      }
      const ref = firestore().collection("users").doc(userId);
      const user = await firestore().runTransaction(async transaction => {
        const snapshot = await transaction.get(ref);
        if (snapshot.exists) return snapshot.data();
        const profile = {
          userId, email: account.email || "", firstName: account.displayName || "",
          dateJoined: Date.now(), exempted: false, groupMembership: [], payments: [],
        };
        transaction.set(ref, profile);
        return profile;
      });
      return { user: JSON.stringify(user), paid: hasActiveSubscription(user),
        firstName: user.firstName || "", lastName: user.lastName || "",
        middleName: user.middleName || user.middleNameName || "",
        dateJoined: user.dateJoined || null, exempted: user.exempted === true };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const userSlice = createSlice({
  name: "DbUser",
  initialState,
  reducers: {
    setAuthSession: (state, action) => {
      const { userId, email, verified } = action.payload;
      if (state.userId !== userId || !verified) {
        return { ...initialState, authReady: true, userId, userEmail: email, emailVerified: verified };
      }
      state.authReady = true;
      state.userEmail = email;
      state.emailVerified = verified;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setUserId: (state, action) => {
      state.userId = action.payload;
    },
    setUserEmail: (state, action) => {
      state.userEmail = action.payload;
    },
    setEmailVerified: (state, action) => {
      state.emailVerified = action.payload;
    },
    setRunAppUseEffect: (state) => {
      state.runAppUseEffect = !state.runAppUseEffect;
    },
    setDbUser: (state, action) => {
      state.DbUser = action.payload;
    },
    setPaymentStatus: (state, action) => {
      state.paymentStatus = action.payload;
    },
    setCurrentGroupName: (state, action) => {
      state.currentGroupName = action.payload;
    },
    setCurrentGroupCadre: (state, action) => {
      state.currentGroupCadre = action.payload;
    },
    setDbUserFirstName: (state, action) => {
      state.dbUserFirstName = action.payload;
    },
    setDbUserLastName: (state, action) => {
      state.dbUserLastName = action.payload;
    },
    setDbUserMiddleName: (state, action) => {
      state.dbUserMiddleName = action.payload;
    },
    setDbUserDateJoined: (state, action) => {
      state.dbUserDateJoined = action.payload;
    },
    setDbUserExempted: (state, action) => { state.dbUserExempted = action.payload; }
,
    setOpenGroupList: (state, action) => {
      state.openGroupList = action.payload;
    },
    setQuestionCategory: (state, action) => {
      state.questionCategory = action.payload;
    },
    setShowAdvert: (state, action) => {
      state.showAdvert = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state, action) => {
        if (state.userId !== action.meta.arg) return;
        state.profileRequestId = action.meta.requestId;
        state.loading = true;
        state.errorMessage = null;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        if (state.userId !== action.meta.arg || state.profileRequestId !== action.meta.requestId) return;
        const profile = action.payload;
        state.paymentStatus = profile.paid;
        state.DbUser = profile.user;
        state.dbUserFirstName = profile.firstName;
        state.dbUserLastName = profile.lastName;
        state.dbUserMiddleName = profile.middleName;
        state.dbUserDateJoined = profile.dateJoined;
        state.dbUserExempted = profile.exempted;
        state.showAdvert = !profile.paid;
        const groups = JSON.parse(profile.user).groupMembership || [];
        const selected = groups.find(g => g.name === state.currentGroupName && g.cadre === state.currentGroupCadre);
        if (!selected) { state.currentGroupName = null; state.currentGroupCadre = null; state.questionCategory = null; }
        state.loading = false;
        state.profileRequestId = null;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        if (state.userId !== action.meta.arg || state.profileRequestId !== action.meta.requestId) return;
        state.errorMessage = action.payload || action.error.message;
        state.loading = false;
        state.profileRequestId = null;
      });
  },
});

export const {
  setAuthSession,
  setLoading,
  setCurrentGroupCadre,
  setCurrentGroupName,
  setRunAppUseEffect,
  setDbUser,
  setPaymentStatus,
  setEmailVerified,
  setUserEmail,
  setUserId,
  setDbUserFirstName,
  setDbUserLastName,
  setDbUserMiddleName,
  setOpenGroupList,
  setDbUserExempted,
  setDbUserDateJoined,
  setQuestionCategory,
  setShowAdvert,
} = userSlice.actions;

export default userSlice.reducer;
