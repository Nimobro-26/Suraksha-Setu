import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAuH9KQNBGtxcwcqoVmx3bY2fEn8GRPM90",
  authDomain: "surakshasetu-33d7d.firebaseapp.com",
  projectId: "surakshasetu-33d7d",
  storageBucket: "surakshasetu-33d7d.firebasestorage.app",
  messagingSenderId: "193850349282",
  appId: "1:193850349282:web:45fbf2dfd85dc65c93b0bb",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
