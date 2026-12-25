import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const ADMIN_EMAIL = 'bhandarisandip882@gmail.com';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAhyk995dHHlpQCEO5CkLo9N9lrReXM5BY',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'sandip-bhandari-portfolio-07.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'sandip-bhandari-portfolio-07',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'sandip-bhandari-portfolio-07.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '291174836983',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:291174836983:web:e8dd24e92785d7ac3ec1f2',
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  login_hint: ADMIN_EMAIL,
  prompt: 'select_account',
});
