
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// NEW: Import Auth modules
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAvwJYMdfGkEuoXBvK_GnlzUrcpQc-qdhg",
  authDomain: "resume-iq-ats.firebaseapp.com",
  projectId: "resume-iq-ats",
  storageBucket: "resume-iq-ats.firebasestorage.app",
  messagingSenderId: "257243732984",
  appId: "1:257243732984:web:ef04a9fc486fed0aa2540d",
  measurementId: "G-XBCCRQ7EFJ"
};


const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// NEW: Initialize Auth and the Google Provider
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();