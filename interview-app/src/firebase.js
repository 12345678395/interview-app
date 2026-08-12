// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDDAXefjNOZawJ9SVkkHn-W9sFCzyctOWM",
  authDomain: "interview-app-37e61.firebaseapp.com",
  projectId: "interview-app-37e61",
  storageBucket: "interview-app-37e61.firebasestorage.app",
  messagingSenderId: "607893465566",
  appId: "1:607893465566:web:f7a24724d966863521954f"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
