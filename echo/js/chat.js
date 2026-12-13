import { auth, db } from './firebase.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { collection, addDoc, query, orderBy, onSnapshot, doc, getDoc, serverTimestamp, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const roomId = localStorage.getItem('currentRoomId');
if (!roomId) window.location.assign('/rooms.html');

let currentUser = null;
let myGhostName = 'Phantom' + Math.floor(Math.random() * 99);
const messagesDiv = document.getElementById('messages');
const typingIndicator = document.getElementById('typingIndicator');
let typingTimeout;

// Play a subtle pop sound when a message arrives
const popSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');

onAuthStateChanged(auth, async (user) => {
  if (!user) window.location.assign('/login.html');
  currentUser = user;

  try {
    const roomSnap = await getDoc(doc(db, 'rooms', roomId));
    if (!roomSnap.exists()) {
      alert("Room not found.");
      window.location.assign('/rooms.html');
      return;
    }
    document.getElementById('roomTitle').textContent = `# ${roomSnap.data().name}`;
    document.getElementById('statusText').textContent = "Connected 🟢";

    // 1. Setup Presence (Who is online)
    setupPresence();

    // 2. Listen for typing status
    listenForTyping();

    // 3. Listen for messages
    listenForMessages();

  } catch (error) {
    console.error(error);
  }
});

// --- MESSAGES ---
function listenForMessages() {
  const q = query(collection(db, 'rooms', roomId, 'messages'), orderBy('createdAt', 'asc'));
  let initialLoad = true;

  onSnapshot(q, (snapshot) => {
    messagesDiv.innerHTML = '';
    let msgCount = 0;
    
    snapshot.forEach((doc) => {
      const msg = doc.data();
      const isMine = msg.userId === currentUser.uid;
      
      const msgDiv = document.createElement('div');
      msgDiv.className = `msg ${isMine ? 'mine' : ''} ${msg.isAnon ? 'anon' : ''}`;
      msgDiv.innerHTML = `
        <div class="msg-name">${msg.isAnon ? '🎭 ' + msg.username : msg.username}</div>
        <div class="msg-text">${escapeHtml(msg.text)}</div>
      `;
      messagesDiv.appendChild(msgDiv);
      msgCount++;
    });

    // Scroll to bottom
    messagesDiv.scrollTop = messagesDiv.scrollHeight;

    // Play sound on new messages (skip the initial load)
    if (!initialLoad && snapshot.docChanges().some(change => change.type === 'added')) {
      popSound.volume = 0.5;
      popSound.play().catch(()=>{});
    }
    initialLoad = false;
  });
}

// --- SEND MESSAGE & TYPING ---
const chatInput = document.getElementById('chatInput');
chatInput.addEventListener('input', () => {
  // Broadcast that we are typing
  setDoc(doc(db, 'rooms', roomId, 'typing', currentUser.uid), { isTyping: true });
  
  // Clear previous timeout
  clearTimeout(typingTimeout);
  // Stop typing after 2 seconds of inactivity
  typingTimeout = setTimeout(() => {
    setDoc(doc(db, 'rooms', roomId, 'typing', currentUser.uid), { isTyping: false });
  }, 2000);
});

document.getElementById('chatForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  const isAnon = document.getElementById('anonToggle').checked;
  if (!text) return;
  
  chatInput.value = '';
  // Turn off typing status immediately
  setDoc(doc(db, 'rooms', roomId, 'typing', currentUser.uid), { isTyping: false });
  clearTimeout(typingTimeout);

  await addDoc(collection(db, 'rooms', roomId, 'messages'), {
    text: text,
    userId: currentUser.uid,
    username: isAnon ? myGhostName : (currentUser.displayName || 'User'),
    isAnon: isAnon,
    createdAt: serverTimestamp()
  });
});

// --- TYPING INDICATOR ---
function listenForTyping() {
  onSnapshot(collection(db, 'rooms', roomId, 'typing'), (snapshot) => {
    let someoneTyping = false;
    snapshot.forEach(doc => {
      if (doc.id !== currentUser.uid && doc.data().isTyping) {
        someoneTyping = true;
      }
    });
    
    typingIndicator.style.display = someoneTyping ? 'block' : 'none';
  });
}

// --- PRESENCE (ONLINE USERS) ---
function setupPresence() {
  const userRef = doc(db, 'rooms', roomId, 'users', currentUser.uid);
  
  // Add user to the database when they join
  setDoc(userRef, { 
    name: currentUser.displayName || 'Anonymous',
    joinedAt: serverTimestamp()
  });

  // Listen to who is online
  onSnapshot(collection(db, 'rooms', roomId, 'users'), (snapshot) => {
    const list = document.getElementById('onlineUsersList');
    list.innerHTML = '';
    document.getElementById('onlineCount').textContent = snapshot.size;
    
    snapshot.forEach(doc => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="online-dot"></span> ${doc.data().name}`;
      list.appendChild(li);
    });
  });

  // Remove user when they close the tab
  window.addEventListener('beforeunload', () => {
    deleteDoc(userRef);
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}