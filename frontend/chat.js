const BASE_URL = "http://localhost:3000/api";
const token = localStorage.getItem("token");

console.log("TOKEN:", token);

// ================= AUTH =================

async function checkAuth() {
  if (!token) return window.location.href = "login.html";

  try {
    const res = await fetch(`${BASE_URL}/users`, {
      headers: { Authorization: token }
    });

    if (!res.ok) throw new Error();
  } catch {
    localStorage.removeItem("token");
    window.location.href = "login.html";
  }
}

// ================= JWT =================

function parseJwt(t) {
  return JSON.parse(atob(t.split(".")[1]));
}

let myId, myName;

try {
  const decoded = parseJwt(token);
  myId = decoded.id;
  myName = decoded.name;
} catch {
  localStorage.removeItem("token");
  window.location.href = "login.html";
}

// ================= DOM =================

const messagesDiv = document.getElementById("messages");
const userListDiv = document.getElementById("userList");
const groupListDiv = document.getElementById("groupList");
const chatTitle = document.getElementById("chatTitle");

const addUsersBox = document.getElementById("addUsersBox");
const groupMembersBox = document.getElementById("groupMembersBox");
const addUsersList = document.getElementById("addUsersList");
const groupMembersList = document.getElementById("groupMembersList");

// ================= STATE =================

let chatType = null;
let currentRoom = null;
let currentReceiverId = null;
let currentGroupId = null;

const renderedMessages = new Set();

// ================= SOCKET =================

const socket = io("http://localhost:3000", {
  auth: { token }
});

socket.on("connect", () => {
  console.log("Socket connected:", socket.id);
});

// ================= RECEIVE =================



socket.on("new_group_message", (msg) => {
  addMessage(
    msg.message,
    msg.UserId === myId ? "sent" : "received",
    msg.id,
    msg.User?.name,
    msg.createdAt,
    msg.mediaUrl,
    msg.mediaType
  );
});

// ================= USERS =================

async function loadUsers() {
  const res = await fetch(`${BASE_URL}/users`, {
    headers: { Authorization: token }
  });

  const users = await res.json();
  userListDiv.innerHTML = "";

  users.forEach(u => {
    if (u.id === myId) return;

    const div = document.createElement("div");
    div.className = "user";
    div.innerText = u.name;

    div.onclick = () => startPersonalChat(u);
    userListDiv.appendChild(div);
  });
}

// FIXED: USERS FOR CREATE GROUP

async function loadUsersForGroup() {
  const res = await fetch(`${BASE_URL}/users`, {
    headers: { Authorization: token }
  });

  const users = await res.json();

  const container = document.getElementById("groupUsers");
  if (!container) return;

  container.innerHTML = "";

  users.forEach(u => {
    if (u.id === myId) return;

    const label = document.createElement("label");

    label.innerHTML = `
      <input type="checkbox" value="${u.id}" />
      ${u.name}
    `;

    container.appendChild(label);
  });
}

// ================= GROUPS =================

async function loadGroups() {
  const res = await fetch(`${BASE_URL}/groups`, {
    headers: { Authorization: token }
  });

  const groups = await res.json();
  groupListDiv.innerHTML = "";

  groups.forEach(g => {
    const div = document.createElement("div");
    div.className = "user";

    div.innerHTML = `
      <span>${g.name}</span>
      <div>
        <button onclick="openManage(${g.id})">Manage</button>
        <button onclick="deleteGroup(${g.id})">Delete</button>
      </div>
    `;

    div.onclick = (e) => {
      if (e.target.tagName === "BUTTON") return;
      startGroupChat(g);
    };

    groupListDiv.appendChild(div);
  });
}

// ================= CREATE GROUP =================

async function createGroup() {
  const name = document.getElementById("groupName").value;

  const selected = [
    ...document.querySelectorAll("#groupUsers input:checked")
  ].map(i => Number(i.value));

  if (!name || !selected.length) {
    return alert("Enter name & select users");
  }

  await fetch(`${BASE_URL}/group`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token
    },
    body: JSON.stringify({ name, userIds: selected })
  });

  alert("Group created");

  //  RESET INPUT
  document.getElementById("groupName").value = "";

  //  UNCHECK ALL CHECKBOXES
  document.querySelectorAll("#groupUsers input").forEach(cb => cb.checked = false);

  //  RELOAD GROUPS
  await loadGroups();

  //  (IMPORTANT) RELOAD USERS LIST AGAIN
  await loadUsersForGroup();
}
// ================= MANAGE =================

function openManage(groupId) {
  currentGroupId = groupId;

  addUsersBox.style.display = "block";
  groupMembersBox.style.display = "block";

  loadGroupMembers(groupId);
  loadUsersToAdd(groupId);
}

function closeManageBoxes() {
  addUsersBox.style.display = "none";
  groupMembersBox.style.display = "none";
}

// ================= MEMBERS =================

async function loadGroupMembers(groupId) {
  const res = await fetch(`${BASE_URL}/group/${groupId}/members`, {
    headers: { Authorization: token }
  });

  let users = await res.json();
  groupMembersList.innerHTML = "";

  //  SORT: Put current user first
  users.sort((a, b) => {
    if (a.id === myId) return -1;
    if (b.id === myId) return 1;
    return 0;
  });

  users.forEach(u => {
    const div = document.createElement("div");

    div.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span>${u.name}</span>
          ${u.id === myId ? `<span class="you-label">You</span>` : ""}
        </div>
        ${
          u.id !== myId
            ? `<button onclick="removeUserFromGroup(${groupId}, ${u.id})">Remove</button>`
            : ""
        }
      </div>
    `;

    groupMembersList.appendChild(div);
  });
}

// ================= ADD USERS LIST =================

async function loadUsersToAdd(groupId) {
  const [allRes, memberRes] = await Promise.all([
    fetch(`${BASE_URL}/users`, { headers: { Authorization: token } }),
    fetch(`${BASE_URL}/group/${groupId}/members`, { headers: { Authorization: token } })
  ]);

  const allUsers = await allRes.json();
  const members = await memberRes.json();

  const memberIds = members.map(u => u.id);

  addUsersList.innerHTML = "";

  allUsers.forEach(u => {
    if (u.id === myId) return;
    if (memberIds.includes(u.id)) return;

    const label = document.createElement("label");

    label.innerHTML = `
      <input type="checkbox" value="${u.id}" />
      ${u.name}
    `;

    addUsersList.appendChild(label);
  });
}

// ================= ADD USERS =================

async function submitAddUsers() {
  const selected = [
    ...addUsersList.querySelectorAll("input:checked")
  ].map(i => Number(i.value));
  //
  console.log("Selected users:", selected);

  if (!selected.length) return alert("Select users");

  await fetch(`${BASE_URL}/group/${currentGroupId}/add-users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token
    },
    body: JSON.stringify({ userIds: selected })
  });

  alert("Users added");

  loadGroupMembers(currentGroupId);
  loadUsersToAdd(currentGroupId);
}

// ================= REMOVE =================

async function removeUserFromGroup(groupId, userId) {
  await fetch(`${BASE_URL}/group/${groupId}/remove-user/${userId}`, {
    method: "DELETE",
    headers: { Authorization: token }
  });

  alert("Removed");

  loadGroupMembers(groupId);
  loadUsersToAdd(groupId);
}

// ================= DELETE GROUP =================

async function deleteGroup(groupId) {
  if (!confirm("Delete group?")) return;

  await fetch(`${BASE_URL}/group/${groupId}`, {
    method: "DELETE",
    headers: { Authorization: token }
  });

  alert("Deleted");
  loadGroups();
}

// ================= CHAT =================

function createRoomId(a, b) {
  return [a, b].sort().join("_");
}

function startPersonalChat(user) {
  chatType = "personal";
  currentReceiverId = user.id;
  currentRoom = createRoomId(myId, user.id);

  // SAVE
  localStorage.setItem("lastChat", JSON.stringify({
    type: "personal",
    user
  }));

  socket.emit("join_room", currentRoom);

  chatTitle.innerText = user.name;
  messagesDiv.innerHTML = "";
  renderedMessages.clear();

  loadMessages();
}

function startGroupChat(group) {
  chatType = "group";
  currentGroupId = group.id;

  //  SAVE
  localStorage.setItem("lastChat", JSON.stringify({
    type: "group",
    group
  }));

  socket.emit("join_group", group.id);

  chatTitle.innerText = group.name;
  messagesDiv.innerHTML = "";
  renderedMessages.clear();

  loadGroupMessages();
}
// ================= LOAD MESSAGES =================

async function loadMessages() {
  const res = await fetch(`${BASE_URL}/messages/${currentReceiverId}`, {
    headers: { Authorization: token }
  });

  const msgs = await res.json();

 msgs.forEach(m =>
  addMessage(
    m.message,
    m.UserId === myId ? "sent" : "received",
    m.id,
    m.User?.name,
    m.createdAt,
    m.mediaUrl,
    m.mediaType
  )
);
}

async function loadGroupMessages() {
  const res = await fetch(`${BASE_URL}/group-messages/${currentGroupId}`, {
    headers: { Authorization: token }
  });

  const msgs = await res.json();

  msgs.forEach(m =>
  addMessage(
    m.message,
    m.UserId === myId ? "sent" : "received",
    m.id,
    m.User?.name,
    m.createdAt,
    m.mediaUrl,
    m.mediaType
  )
);
}

// ================= UI =================

// ================= UI =================

function addMessage(text, type, id, senderName, time, mediaUrl, mediaType) {
  if (renderedMessages.has(id)) return;
  renderedMessages.add(id);

  let mediaHTML = "";

  if (mediaUrl) {
    if (mediaType?.startsWith("image")) {
      mediaHTML = `
        <img src="${mediaUrl}" width="150" />
        <br/>
        <button onclick="downloadFile('${mediaUrl}')" class="download-link">
           Download Image
        </button>
      `;
    } else if (mediaType?.startsWith("video")) {
      mediaHTML = `
        <video src="${mediaUrl}" controls width="200"></video>
        <br/>
        <button onclick="downloadFile('${mediaUrl}')" class="download-link">
          Download Video
        </button>
      `;
    } else {
      mediaHTML = `
        <button onclick="downloadFile('${mediaUrl}')" class="download-link">
           Download File
        </button>
      `;
    }
  }

  const div = document.createElement("div");
  div.className = `message ${type}`;

  div.innerHTML = `
<div class="username" style="color:${type === "sent" ? '#ffffff' : getUserColor(senderName)}">
  ${type === "sent" ? "You" : senderName}
</div>
   <div>${text || ""}</div>
    ${mediaHTML}
    <div>${new Date(time).toLocaleTimeString()}</div>
  `;

  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// ================= INIT =================

window.onload = async () => {
  await checkAuth();
  if (myName) document.getElementById("welcomeUser").innerText = `Welcome, ${myName}`;
  await loadUsers();
  await loadGroups();
  await loadUsersForGroup();

  //  RESTORE LAST CHAT
  const lastChat = JSON.parse(localStorage.getItem("lastChat"));

  if (lastChat) {
    if (lastChat.type === "personal") {
      startPersonalChat(lastChat.user);
    } else if (lastChat.type === "group") {
      startGroupChat(lastChat.group);
    }
  }
};


// ================= SEND MESSAGE =================

function sendMessage() {
  const input = document.getElementById("messageInput");
  const text = input.value.trim();

  if (!text || !chatType) return;

  if (chatType === "personal") {
    socket.emit("send_message", {
      roomId: currentRoom,
      message: text,
      receiverId: currentReceiverId
    });
  } else if (chatType === "group") {
    socket.emit("send_group_message", {
      groupId: currentGroupId,
      message: text
    });
  }

  input.value = "";
}

// ================= SEND MEDIA =================

async function sendMedia() {
  const fileInput = document.getElementById("fileInput");
  const file = fileInput.files[0];

  if (!file) return alert("Select file");

  console.log("Uploading file:", file.name);

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    body: formData
  });

  const data = await res.json();

  //  IMPORTANT LOG
  console.log("Cloudinary response:", data);

  if (!data.url) {
    console.error("Upload failed");
    return alert("Upload failed");
  }

  console.log("File URL:", data.url);
  console.log("File type:", data.type);

  if (chatType === "personal") {
    socket.emit("send_message", {
      roomId: currentRoom,
      receiverId: currentReceiverId,
      message: "File",
      mediaUrl: data.url,
      mediaType: data.type
    });
  } else {
    socket.emit("send_group_message", {
      groupId: currentGroupId,
      message: "File",
      mediaUrl: data.url,
      mediaType: data.type
    });
  }

  fileInput.value = "";
}

document.getElementById("messageInput")
  .addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  // ================= AI ELEMENTS =================

const suggestionBox = document.getElementById("suggestions");
const smartReplyBox = document.getElementById("smartReplies");

// ================= SMART + RECEIVE =================

socket.on("new_message", async (msg) => {

  // show message
  addMessage(
    msg.message,
    msg.UserId === myId ? "sent" : "received",
    msg.id,
    msg.User?.name,
    msg.createdAt,
    msg.mediaUrl,
    msg.mediaType
  );

  // don't generate replies for your own message
  if (msg.UserId === myId) return;

  // SMART REPLIES
  try {
    const res = await fetch(`${BASE_URL}/ai/smart-replies`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token
      },
      body: JSON.stringify({ message: msg.message })
    });
console.log("Incoming message:", msg.message);

    const data = await res.json();
    console.log("Smart replies:", data);

    smartReplyBox.innerHTML = "";

    data.replies.forEach(r => {
      const btn = document.createElement("button");
      btn.innerText = r;

      btn.onclick = () => {
        document.getElementById("messageInput").value = r;
      };

      smartReplyBox.appendChild(btn);
    });

  } catch (err) {
    console.error("Smart reply error:", err);
  }
});
let typingTimer;

document.getElementById("messageInput")
  .addEventListener("input", (e) => {

    clearTimeout(typingTimer);

    typingTimer = setTimeout(async () => {

      const text = e.target.value;

      if (text.length < 3) {
        suggestionBox.innerHTML = "";
        return;
      }

      try {
        const res = await fetch(`${BASE_URL}/ai/predict`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token
          },
          body: JSON.stringify({ text })
          
        });
        console.log("Sending text to AI:", text);


        const data = await res.json();
console.log("AI suggestions:", data);
        suggestionBox.innerHTML = "";

        data.suggestions.forEach(s => {
          const btn = document.createElement("button");
          btn.innerText = s;

          btn.onclick = () => {
            document.getElementById("messageInput").value = s;
          };

          suggestionBox.appendChild(btn);
        });

      } catch (err) {
        console.error("Predict error:", err);
      }

    }, 400); // debounce
});

//logout
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("lastChat");
  window.location.href = "login.html";
}
function getUserColor(name) {
  const colors = [
    "#ef4444", // red
    "#22c55e", // green
    "#3b82f6", // blue
    "#f59e0b", // orange
    "#a855f7", // purple
    "#14b8a6", // teal
    "#e11d48"  // pink
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
}
async function downloadFile(url) {
  try {
    const link = document.createElement("a");
    link.href = url;

    // force download
    link.setAttribute("download", "");

    // open in new tab if browser blocks download
    link.target = "_blank";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error("Download failed:", err);
    alert("Download failed");
  }
}