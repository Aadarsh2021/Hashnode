import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyB9FhxVVHXmn8Vr8A20kF_ZxGU_7qTHMHI",
  authDomain: "hashnode-a13a9.firebaseapp.com",
  projectId: "hashnode-a13a9",
  storageBucket: "hashnode-a13a9.firebasestorage.app",
  messagingSenderId: "980876574440",
  appId: "1:980876574440:web:bed71a3b6981a72ea4d35d",
  measurementId: "G-W66YC3638F",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics conditionally (only in browser environments where supported)
let analytics = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, analytics };
