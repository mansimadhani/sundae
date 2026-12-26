
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAZximgRP34EWOzM2SJ4Hiugh6gSJTDImo",
  authDomain: "sundae-112d0.firebaseapp.com",
  projectId: "sundae-112d0",
  storageBucket: "sundae-112d0.firebasestorage.app",
  messagingSenderId: "430146670022",
  appId: "1:430146670022:web:9e3159954e3edcaafeb6c7",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
