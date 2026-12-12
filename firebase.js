
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getDatabase,
  ref,
  set,
  get,
  update,
  remove,
  push,
  onValue,
  runTransaction,
  serverTimestamp,
  query,
  orderByChild,
  limitToLast
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

// ==========================================
// WORLDLY FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyCgjCYqXPeiJz-0tqcfu1suG6iOxSED44A",
  authDomain: "worldly-99c07.firebaseapp.com",
  databaseURL: "https://worldly-99c07-default-rtdb.firebaseio.com",
  projectId: "worldly-99c07",
  storageBucket: "worldly-99c07.firebasestorage.app",
  messagingSenderId: "1090340345412",
  appId: "1:0340340345412:web:7a7b75d863178ff7c5ce11",
  measurementId: "G-BJEM0YR7MC"
};

// ==========================================
// INITIALIZE FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const database = getDatabase(app);

const googleProvider = new GoogleAuthProvider();

// ==========================================
// WORLDLY DATABASE REFERENCES
// ==========================================

const bottlesRef = ref(database, "bottles");

const usersRef = ref(database, "users");

const chatsRef = ref(database, "chats");

// ==========================================
// EXPORT FIREBASE FUNCTIONS
// ==========================================

export {
  app,
  auth,
  database,
  googleProvider,

  // Authentication
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  onAuthStateChanged,
  updateProfile,

  // Database references
  ref,
  bottlesRef,
  usersRef,
  chatsRef,

  // Database operations
  set,
  get,
  update,
  remove,
  push,
  onValue,
  runTransaction,
  serverTimestamp,
  query,
  orderByChild,
  limitToLast
};

console.log("Worldly Firebase Realtime System Connected!");
