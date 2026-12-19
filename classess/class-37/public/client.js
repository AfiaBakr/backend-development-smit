const socket = io();

const messages = document.getElementById("messages");
const status = document.getElementById("status");

let currentUser = null;

// Join Room
function joinRoom() {

    const username = document
        .getElementById("username").value.trim();

    const room = document
        .getElementById("room").value;

    if (!username) {
        alert("Enter your name");
        return;
    }

    currentUser = { username, room };

    socket.emit("joinRoom", currentUser);
}

// Connection
socket.on("connect", () => {
    status.textContent = "Connected";

    if (currentUser) {
        socket.emit("joinRoom", currentUser);
    }
});

socket.on("disconnect", () => {
    status.textContent = "Disconnected";
});

// Room joined
socket.on("joined", (room) => {
    messages.replaceChildren();
    status.textContent = "Joined: " + room;
});

// Send Message
document.getElementById("chatForm")
    .addEventListener("submit", (event) => {

        event.preventDefault();

        const input = document.getElementById("message");
        const message = input.value.trim();

        if (!currentUser || !socket.connected) {
            alert("Connect and join a room first");
            return;
        }

        if (message) {
            socket.emit("chatMessage", message);
            input.value = "";
        }
    });

// Clear Chat History
document.getElementById("chatClear")
    .addEventListener("click", (event) => {

        event.preventDefault();

        if (!currentUser || !socket.connected) {
            alert("Connect and join a room first");
            return;
        }

        const confirmClear = confirm(
            "Are you sure you want to clear all chat history?"
        );

        if (confirmClear) {
            socket.emit("clearChat");
        }
    });
// Clear Chat History
socket.on("clearChat", () => {

    if (!currentUser) return;

    // Clear messages for everyone in the current room
    io.to(currentRoom).emit("clearChat");

});
// Receive Clear Chat Event
socket.on("clearChat", () => {

    const chatMessages = document.getElementById("chatMessages");

    chatMessages.innerHTML = "";

});

// Receive Message
socket.on("chatMessage", (data) => {

    const p = document.createElement("p");

    p.textContent =
        `${data.username}: ${data.message}`;

    messages.appendChild(p);
    messages.scrollTop = messages.scrollHeight;
});

// Notifications
socket.on("notification", (message) => {

    const p = document.createElement("p");

    p.className = "notification";
    p.textContent = message;

    messages.appendChild(p);
    messages.scrollTop = messages.scrollHeight;
});

// Online Users
socket.on("onlineUsers", (users) => {

    const list = document.getElementById("users");

    list.replaceChildren();

    users.forEach((user) => {

        const li = document.createElement("li");

        li.textContent =
            `🟢 ${user.username} (${user.room})`;

        list.appendChild(li);
    });
});
