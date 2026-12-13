import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAqxInlCb5S4JJZS9HCfvA3Jxh1KV3kyhw",
  authDomain: "echo-chat-91b41.firebaseapp.com",
  projectId: "echo-chat-91b41",
  storageBucket: "echo-chat-91b41.firebasestorage.app",
  messagingSenderId: "110505862232",
  appId: "1:110505862232:web:561682ff851751ecdd162d"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app); // <--- THIS IS THE MAGIC LINE