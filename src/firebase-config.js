/**
 * Firebase Configuration & Service Initialization
 * Firebase is directly connected using the pre-configured project credentials.
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Permanent Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyAOqDc28ormwl1xRsLWJE8U0U_7uDGXwUU",
  authDomain: "pagetest-3bb0f.firebaseapp.com",
  projectId: "pagetest-3bb0f",
  storageBucket: "pagetest-3bb0f.firebasestorage.app",
  messagingSenderId: "586155388873",
  appId: "1:586155388873:web:dfac673d435134750e4218",
  measurementId: "G-B59BLYCKJV"
};

/**
 * Get active Firebase Config (Directly returns hardcoded project config)
 */
export function getFirebaseConfig() {
  return firebaseConfig;
}

/**
 * Check if active config has real Firebase keys (Always true)
 */
export function isFirebaseConfigured() {
  return true;
}

// Initialize Firebase App & Services
let app = null;
let db = null;
let auth = null;

try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  db = getFirestore(app);
  auth = getAuth(app);
  console.log("Firebase successfully connected:", firebaseConfig.projectId);
} catch (err) {
  console.error("Firebase initialization error:", err);
}

export { app, db, auth };


