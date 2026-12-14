import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDStgIaB7ISAjx3rRK-BpShLNOkzsMVSNc",
  authDomain: "haji-ramlah-fb.firebaseapp.com",
  projectId: "haji-ramlah-fb",
  storageBucket: "haji-ramlah-fb.firebasestorage.app",
  messagingSenderId: "553430456549",
  appId: "1:553430456549:web:9108340a1aa4076e5edc0c",
  measurementId: "G-51M96NH10Y"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export {
  db,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp
};
