let chats = JSON.parse(localStorage.getItem("chats")) || {};
let currentChat = "chat1";
let chatCount = Object.keys(chats).length || 1;

if (!chats[currentChat]) {
   chats[currentChat] = {
    title: "New Chat",
    messages: []
};
}

// ---------- RENDER SIDEBAR ----------
function renderChats() {
    let sidebar = document.querySelector(".sidebar");

    let html = `<div class="logo">⚡ AI CORE</div>
    <button class="new-chat" onclick="newChat()">+ New Chat</button><br><br>`;

    for (let chat in chats) {
        html += `<div onclick="switchChat('${chat}')" style="cursor:pointer;margin:5px 0;">${chats[chat].title}</div>`;
    }

    sidebar.innerHTML = html;
}

// ---------- CHAT SWITCH ----------
function newChat() {
    chatCount++;
    currentChat = "chat" + chatCount;
   chats[currentChat] = {
    title: "New Chat",
    messages: []
};
    localStorage.setItem("chats", JSON.stringify(chats));
    renderChats();
    renderMessages();
    
}


function switchChat(chat) {
    currentChat = chat;
    renderMessages();
}

// ---------- RENDER MESSAGES ----------
function renderMessages() {
    let messagesDiv = document.getElementById("messages");
    messagesDiv.innerHTML = "";

   chats[currentChat].messages.forEach(msg => {
        messagesDiv.innerHTML += `
        <div class="msg ${msg.type}">
            <div class="avatar">${msg.type === "user" ? "🙂" : "🤖"}</div>
            <div>
                <div class="meta">${msg.type === "user" ? "You" : "AI"} • ${msg.time}</div>
                <div class="text">${msg.text}</div>
            </div>
        </div>`;
    });
    let chatArea = document.querySelector(".chat-area");
chatArea.scrollTop = chatArea.scrollHeight;
}

// ---------- SEND MESSAGE ----------
function sendMessage() {
    let input = document.getElementById("userInput");
    let message = input.value;

    if (message.trim() === "") return;

    // SAVE USER
 chats[currentChat].messages.push({
    type: "user",
    text: message,
    time: getTime()
});
if (chats[currentChat].title === "New Chat") {
    chats[currentChat].title = message.substring(0, 25);
}
localStorage.setItem("chats", JSON.stringify(chats));
renderMessages();
    // 🔥 SHOW TYPING DOTS
let messages = document.getElementById("messages");

let typingDiv = document.createElement("div");
typingDiv.className = "msg bot typing";

typingDiv.innerHTML = `
  <div class="avatar">🤖</div>
  <div class="text">
    <span class="dot"></span>
    <span class="dot"></span>
    <span class="dot"></span>
  </div>
`;

messages.appendChild(typingDiv);

// ⏳ DELAY
setTimeout(() => {

    typingDiv.remove();

   fetch("/chat", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({ message: message })
})
.then(res => res.json())
.then(data => {

    let reply = data.reply;

   chats[currentChat].messages.push({
        type: "bot",
        text: reply,
        time: getTime()
    });

    localStorage.setItem("chats", JSON.stringify(chats));
  

    let botMsg = document.createElement("div");
    botMsg.className = "msg bot";

    botMsg.innerHTML = `
      <div class="avatar">🤖</div>
      <div>
        <div class="meta">AI • ${getTime()}</div>
        <div class="text">${reply}</div>
      </div>
    `;

    messages.appendChild(botMsg);

   let chatArea = document.querySelector(".chat-area");
   chatArea.scrollTop = chatArea.scrollHeight;
    });

}, 800);

 

    // CLEAR INPUT
    input.value = "";
}
// ---------- HELPERS ----------
function getTime() {
    let now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ---------- EVENTS ----------
window.onload = function () {
    const input = document.getElementById("userInput");
    const sendBtn = document.getElementById("sendBtn");

    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") sendMessage();
    });

    sendBtn.addEventListener("click", function () {
        sendMessage();
    });
};

window.newChat = newChat;
window.switchChat = switchChat;


const micBtn = document.getElementById("micBtn");

if (micBtn) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = "en-US";

        micBtn.addEventListener("click", () => {
            recognition.start();
            micBtn.innerText = "🎙️ Listening...";
        });

     recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    document.getElementById("userInput").value = transcript;
};
        recognition.onend = () => {
            micBtn.innerText = "🎤";
        };

    } else {
        alert("Mic not supported in this browser");
    }
}
