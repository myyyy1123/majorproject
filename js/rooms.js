import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { collection, getDocs, addDoc, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

let currentUser = null;

onAuthStateChanged(auth, (user) => {
  if (!user) window.location.href = 'login.html';
  else {
    currentUser = user;
    document.getElementById('userDisplay').textContent = `Logged in as: ${user.displayName || 'Anonymous'}`;
    loadRooms();
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  signOut(auth).then(() => window.location.href = 'index.html');
});

async function loadRooms() {
  const roomGrid = document.getElementById('roomGrid');
  const snapshot = await getDocs(collection(db, 'rooms'));
  roomGrid.innerHTML = '';
  
  if (snapshot.empty) {
    roomGrid.innerHTML = '<p style="color: var(--text-muted);">No rooms yet. Create the first one!</p>';
    return;
  }

  snapshot.forEach((roomDoc) => { // <-- Changed 'doc' to 'roomDoc'
    const room = roomDoc.data();
    const isCreator = room.createdBy === currentUser.uid;
    
    const div = document.createElement('div');
    div.className = 'room-card';
    
    const deleteBtnHTML = isCreator ? `<button class="delete-room-btn" data-id="${roomDoc.id}" title="Delete Room">🗑️</button>` : '';

    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start;">
        <div class="room-name"># ${room.name}</div>
        ${deleteBtnHTML}
      </div>
      <span class="room-badge">${room.isPrivate ? '🔒 Private' : 'Public'}</span>
    `;
    
    div.onclick = (e) => {
      if (e.target.closest('.delete-room-btn')) return; 

      if (room.isPrivate) {
        const pass = prompt(`Enter password for #${room.name}:`);
        if (pass === room.password) {
          localStorage.setItem('currentRoomId', roomDoc.id); // <-- Changed here
          window.location.assign('/room.html');
        } else if (pass !== null) {
          alert("Incorrect password!");
        }
      } else {
        localStorage.setItem('currentRoomId', roomDoc.id); // <-- Changed here
        window.location.assign('/room.html');
      }
    };

    const delBtn = div.querySelector('.delete-room-btn');
    if (delBtn) {
      delBtn.onclick = async (e) => {
        e.stopPropagation(); 
        if (confirm(`Are you sure you want to delete #${room.name}? This will delete all messages inside.`)) {
          try {
            // THIS IS THE LINE THAT WAS FAILING. Now 'doc' refers to Firebase, and 'roomDoc' refers to your data.
            await deleteDoc(doc(db, 'rooms', roomDoc.id)); 
            loadRooms(); 
          } catch (error) {
            console.error("Error deleting room:", error);
            alert("Failed to delete room.");
          }
        }
      };
    }
    
    roomGrid.appendChild(div); 
  });
}


const modal = document.getElementById('createModal');
document.getElementById('openCreateModal').onclick = () => modal.style.display = 'flex';
document.getElementById('closeModal').onclick = () => modal.style.display = 'none';

document.getElementById('createRoomBtn').addEventListener('click', async () => {
  const name = document.getElementById('newRoomName').value.trim();
  const pass = document.getElementById('newRoomPass').value.trim();
  const btn = document.getElementById('createRoomBtn');
  if (!name) return alert("Room needs a name!");

  btn.disabled = true; btn.textContent = "Creating...";

  try {
    const docRef = await addDoc(collection(db, 'rooms'), {
      name: name,
      isPrivate: pass.length > 0,
      password: pass,
      createdBy: currentUser.uid
    });
    window.location.href = `room.html?id=${docRef.id}`;
  } catch (error) {
    alert("Error creating room: " + error.message);
    btn.disabled = false; btn.textContent = "Create";
  }
});