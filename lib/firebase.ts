// lib/firebase.ts
import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getDatabase, Database } from "firebase/database";
import { getFirestore } from "firebase/firestore"; // ✅ Add Firestore
import { getStorage } from "firebase/storage"; // ✅ Add Storage

// Import the functions you need from the SDKs you need
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// Only initialize database if URL is provided and valid
let database: Database | null = null;
if (process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL) {
  try {
    database = getDatabase(app);
  } catch (error) {
    console.warn("Firebase Realtime Database initialization failed:", error);
  }
}

const db = getFirestore(app); // ✅ Firestore
const storage = getStorage(app);

export { app, auth, provider, database, db, storage };
