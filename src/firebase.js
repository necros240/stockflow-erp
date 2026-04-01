import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Replace these values with your group's Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyDwghvb8KB8AEDkFDK7t2Ml-drt1V849yI",
  authDomain: "blog-application-d0dea.firebaseapp.com",
  projectId: "blog-application-d0dea",
  storageBucket: "blog-application-d0dea.firebasestorage.app",
  messagingSenderId: "678873437469",
  appId: "1:678873437469:web:3ee1b0e5253a5ba49afdf4"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
