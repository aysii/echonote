import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAiFrmStG7APTdtmDOXj5p-39sb3amlugM",
  authDomain: "echonote-bd51e.firebaseapp.com",
  projectId: "echonote-bd51e",
  storageBucket: "echonote-bd51e.firebasestorage.app",
  messagingSenderId: "420797877017",
  appId: "1:420797877017:web:166331e7800d047813d388",
  measurementId: "G-H2X5MBF3CC",
};

const app = initializeApp(firebaseConfig);

export const analytics = getAnalytics(app);

export const auth = getAuth(app);

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});