/**
 * Firebase Configuration & Service Initialization
 * Includes automatic Mock DB fallback so the website is immediately usable!
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Local storage key for Firebase configuration
const LOCAL_STORAGE_FB_CONFIG_KEY = 'classroom_fb_config';

// User provided Firebase config
const defaultConfig = {
  apiKey: "AIzaSyAOqDc28ormwl1xRsLWJE8U0U_7uDGXwUU",
  authDomain: "pagetest-3bb0f.firebaseapp.com",
  projectId: "pagetest-3bb0f",
  storageBucket: "pagetest-3bb0f.firebasestorage.app",
  messagingSenderId: "586155388873",
  appId: "1:586155388873:web:dfac673d435134750e4218",
  measurementId: "G-B59BLYCKJV"
};

/**
 * Get active Firebase Config from localStorage or default
 */
export function getFirebaseConfig() {
  const saved = localStorage.getItem(LOCAL_STORAGE_FB_CONFIG_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.apiKey && parsed.apiKey.trim() !== '') {
        return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse saved Firebase config', e);
    }
  }
  return defaultConfig;
}

/**
 * Check if active config has real Firebase keys
 */
export function isFirebaseConfigured() {
  const config = getFirebaseConfig();
  return Boolean(config.apiKey && config.projectId && config.apiKey.trim() !== "");
}

/**
 * Save custom Firebase Config to localStorage
 */
export function saveFirebaseConfig(config) {
  localStorage.setItem(LOCAL_STORAGE_FB_CONFIG_KEY, JSON.stringify(config));
  window.location.reload();
}

/**
 * Reset Firebase Config back to default mode
 */
export function resetFirebaseConfig() {
  localStorage.removeItem(LOCAL_STORAGE_FB_CONFIG_KEY);
  window.location.reload();
}

// Initialize Firebase App & Services
let app = null;
let db = null;
let auth = null;

const currentConfig = getFirebaseConfig();
if (currentConfig && currentConfig.apiKey) {
  try {
    app = getApps().length === 0 ? initializeApp(currentConfig) : getApp();
    db = getFirestore(app);
    auth = getAuth(app);
    console.log("Firebase successfully initialized with project:", currentConfig.projectId);
  } catch (err) {
    console.error("Firebase initialization error:", err);
  }
}

export { app, db, auth };

