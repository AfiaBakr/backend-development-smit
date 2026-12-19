const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

const users = new Map();

function updateUsers() {
    io.emit("onlineUsers",
        [...users.values()]);
}

io.on("connection", (socket) => {

    console.log("Connected:", socket.id);

    // Join Room
    socket.on("joinRoom", (data) => {

        if (!data || typeof data.username !== "string") return;

        const username = data.username.trim().slice(0, 30);
        const room = data.room;

        if (!username) return;
        if (!["Class A", "Class B"].includes(room)) return;

        const oldUser = users.get(socket.id);

        if (oldUser) {
            socket.leave(oldUser.room);

            socket.to(oldUser.room).emit(
                "notification",
                `${oldUser.username} left the room`
            );
        }

        socket.join(room);

        users.set(socket.id, {
            username,
            room
        });

        socket.emit("joined", room);

        io.to(room).emit(
            "notification",
            `${username} joined the room`
        );

        updateUsers();
    });

    // Live Chat
    socket.on("chatMessage", (message) => {

        const user = users.get(socket.id);

        if (!user || typeof message !== "string") return;

        message = message.trim().slice(0, 500);

        if (!message) return;

        io.to(user.room).emit("chatMessage", {
            username: user.username,
            message: message
        });
    });

    // Disconnect
    socket.on("disconnect", () => {

        const user = users.get(socket.id);

        if (user) {
            users.delete(socket.id);

            io.to(user.room).emit(
                "notification",
                `${user.username} went offline`
            );

            updateUsers();
        }

        console.log("Disconnected:", socket.id);
    });
});

server.listen(3000, () => {
    console.log("http://localhost:3000");
});
