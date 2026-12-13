import { auth } from './firebase.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

let isSignUp = false;
const form = document.getElementById('authForm');
const title = document.getElementById('authTitle');
const toggleBtn = document.getElementById('toggleBtn');
const toggleText = document.getElementById('toggleText');
const submitBtn = document.getElementById('submitBtn');
const errorEl = document.getElementById('authError');
const usernameField = document.getElementById('username').parentElement;

onAuthStateChanged(auth, (user) => { if (user) window.location.href = 'rooms.html'; });

toggleBtn.addEventListener('click', (e) => {
  e.preventDefault();
  isSignUp = !isSignUp;
  title.textContent = isSignUp ? 'Create an account' : 'Welcome back';
  submitBtn.textContent = isSignUp ? 'Sign Up' : 'Sign In';
  toggleText.textContent = isSignUp ? 'Already have an account?' : "Don't have an account?";
  toggleBtn.textContent = isSignUp ? 'Sign in' : 'Sign up';
  usernameField.style.display = isSignUp ? 'block' : 'none';
  errorEl.textContent = '';
});
usernameField.style.display = 'none';

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorEl.textContent = '';
  submitBtn.disabled = true;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const username = document.getElementById('username').value;

  try {
    if (isSignUp) {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (username.trim()) await updateProfile(userCredential.user, { displayName: username.trim() });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    window.location.href = 'rooms.html';
  } catch (error) {
    errorEl.textContent = error.message.replace('Firebase: ', '');
  } finally {
    submitBtn.disabled = false;
  }
});