import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAX1SW8-zdoWwGdGXiZKH8my18kJwbt3XI",
  authDomain: "ceo-67cdb.firebaseapp.com",
  databaseURL: "https://ceo-67cdb-default-rtdb.firebaseio.com",
  projectId: "ceo-67cdb",
  storageBucket: "ceo-67cdb.firebasestorage.app",
  messagingSenderId: "540342837642",
  appId: "1:540342837642:web:43adbfd5c5ff61f7d1a873",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);