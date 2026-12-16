// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// saved the api keys in the .env.local file and imported them here to keep them secure and not expose them in the codebase
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Checks whether Vite has loaded the API key
// without displaying the actual key
console.log("API key loaded:", Boolean(import.meta.env.VITE_FIREBASE_API_KEY));
//Intiialize firebase
const app = initializeApp(firebaseConfig);

// set up autehntication 
export const auth = getAuth(app);

//storing data in firestore database
export const db = getFirestore(app);
