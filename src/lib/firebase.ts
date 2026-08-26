import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Static fallback config (populated during provisioning)
import configJson from '../../firebase-applet-config.json';

const firebaseConfig = {
  projectId: configJson.projectId || 'pacific-ethos-431510-g4',
  appId: configJson.appId || '1:277486297579:web:b5a7dc485373e6c23779ae',
  apiKey: configJson.apiKey || 'AIzaSyBQC3npt5UkGG0ORcvxS0cPxknNUOhihbg',
  authDomain: configJson.authDomain || 'pacific-ethos-431510-g4.firebaseapp.com',
  storageBucket: configJson.storageBucket || 'pacific-ethos-431510-g4.firebasestorage.app',
  messagingSenderId: configJson.messagingSenderId || '277486297579',
};

// Initialize Firebase App singleton
export const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth: Auth = getAuth(app);

// Configure Google Auth Provider with standard profile & email scopes
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Initialize Firestore
// If custom firestoreDatabaseId is provided in config, initialize with database ID
const databaseId = configJson.firestoreDatabaseId && configJson.firestoreDatabaseId !== '(default)'
  ? configJson.firestoreDatabaseId
  : undefined;

export const db: Firestore = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
