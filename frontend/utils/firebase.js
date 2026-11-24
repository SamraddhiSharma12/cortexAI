// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "cotexai-af371.firebaseapp.com",
  projectId: "cotexai-af371",
  storageBucket: "cotexai-af371.firebasestorage.app",
  messagingSenderId: "1042675077854",
  appId: "1:1042675077854:web:e8efc9e3d6a034d139284f",
  measurementId: "G-MSDJE456Q7"
};
console.log("API key loaded:", !!firebaseConfig.apiKey);
console.log("API key length:", firebaseConfig.apiKey?.length);
// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);
export const auth=getAuth(app);
export const googleProvider= new GoogleAuthProvider()