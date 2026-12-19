require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const db = require("./db");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

const ROOMS = ["Class A", "Class B"];
const MAX_NAME = 30;
const MAX_MESSAGE = 500;
const HISTORY_PAGE = 50;

// socket.id -> { username, room, clientId }
const users = new Map();

// ---------- helpers ----------

// Unique usernames currently in a room.
function usersInRoom(room) {
    const names = new Set();
    for (const u of users.values()) {
        if (u.room === room) names.add(u.username);
    }
    return [...names].sort((a, b) => a.localeCompare(b));
}

function roomCounts() {
    const counts = {};
    for (const room of ROOMS) counts[room] = usersInRoom(room).length;
    return counts;
}

// Tell each room who is in it, and tell everyone how busy each room is.
function broadcastPresence() {
    for (const room of ROOMS) {
        io.to(room).emit("roomUsers", { room, users: usersInRoom(room) });
    }
    io.emit("roomCounts", roomCounts());
}

function isNameTaken(username, room, clientId) {
    const wanted = username.toLowerCase();
    for (const u of users.values()) {
        if (
            u.room === room &&
            u.username.toLowerCase() === wanted &&
            u.clientId !== clientId
        ) {
            return true;
        }
    }
    return false;
}

// ---------- REST API (handy for checking data in Postman) ----------

// GET /api/health
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", database: "connected", rooms: ROOMS });
});

// GET /api/messages?room=Class A&limit=50   (room optional; omit it to see every room)
app.get("/api/messages", async (req, res) => {
    const { room } = req.query;
    if (room && !ROOMS.includes(room)) {
        return res.status(400).json({ error: `room must be one of: ${ROOMS.join(", ")}` });
    }
    const { messages, hasMore } = await db.getHistory(room || null, {
        limit: req.query.limit,
        beforeId: req.query.beforeId,
        beforeAt: req.query.beforeAt
    });
    res.json({ room: room || "all", count: messages.length, hasMore, messages });
});

// POST /api/messages   body: { "username": "Postman", "room": "Class A", "message": "Hi" }
// Saves the message and delivers it live to everyone in that room.
app.post("/api/messages", async (req, res) => {
    const { username, room, message } = req.body || {};
    if (typeof username !== "string" || typeof message !== "string" || !username.trim() || !message.trim()) {
        return res.status(400).json({ error: "username and message are required" });
    }
    if (!ROOMS.includes(room)) {
        return res.status(400).json({ error: `room must be one of: ${ROOMS.join(", ")}` });
    }
    const saved = await db.saveMessage({
        username: username.trim().slice(0, MAX_NAME),
        message: message.trim().slice(0, MAX_MESSAGE),
        room
    });
    io.to(room).emit("chatMessage", saved);
    res.status(201).json(saved);
});

// DELETE /api/messages?room=Class A   (clears one room's saved history)
app.delete("/api/messages", async (req, res) => {
    const { room } = req.query;
    if (!ROOMS.includes(room)) {
        return res.status(400).json({ error: `room must be one of: ${ROOMS.join(", ")}` });
    }
    const deleted = await db.clearRoom(room);
    io.to(room).emit("chatCleared", { by: "API" });
    res.json({ room, deleted });
});

// GET /api/online   -> who is online right now, per room
app.get("/api/online", (req, res) => {
    const online = {};
    for (const room of ROOMS) online[room] = usersInRoom(room);
    res.json(online);
});

// Error handler for the API (keeps responses as JSON)
app.use((err, req, res, next) => {
    console.error("API error:", err.message);
    res.status(500).json({ error: "Server error" });
});

io.on("connection", (socket) => {
    console.log("Connected:", socket.id);
    socket.emit("roomCounts", roomCounts());

    // ---------- join / switch room ----------
    socket.on("joinRoom", async (data) => {
        if (!data || typeof data.username !== "string") return;

        const username = data.username.trim().replace(/\s+/g, " ").slice(0, MAX_NAME);
        const room = data.room;
        const clientId = typeof data.clientId === "string" ? data.clientId.slice(0, 64) : socket.id;

        if (!username) {
            return socket.emit("joinError", "Enter your name to continue.");
        }
        if (!ROOMS.includes(room)) {
            return socket.emit("joinError", "Choose Class A or Class B.");
        }
        if (isNameTaken(username, room, clientId)) {
            return socket.emit(
                "joinError",
                `"${username}" is already online in ${room}. Pick a different name.`
            );
        }

        // Drop any older connection of the same browser tab (e.g. after a network blip)
        let reconnecting = false;
        for (const [id, u] of users) {
            if (id !== socket.id && u.clientId === clientId) {
                users.delete(id);
                if (u.room === room) reconnecting = true;
            }
        }

        // Leaving a previous room (room switch)
        const previous = users.get(socket.id);
        if (previous) {
            if (previous.room === room && previous.username === username) {
                reconnecting = true; // joining the room we are already in
            } else {
                socket.leave(previous.room);
                socket.to(previous.room).emit("notification", `${previous.username} left the room`);
            }
        }

        socket.join(room);
        users.set(socket.id, { username, room, clientId });

        socket.emit("joined", { room, username });

        // Load this room's saved history (chronological)
        try {
            const { messages, hasMore } = await db.getHistory(room, { limit: HISTORY_PAGE });
            socket.emit("history", { room, messages, hasMore });
        } catch (err) {
            console.error("History error:", err.message);
            socket.emit("history", { room, messages: [], hasMore: false });
            socket.emit("serverError", "Could not load chat history right now.");
        }

        if (!reconnecting) {
            socket.to(room).emit("notification", `${username} joined the room`);
        }

        broadcastPresence();
    });

    // ---------- older messages (infinite scroll / "load earlier") ----------
    socket.on("loadOlder", async (data) => {
        const user = users.get(socket.id);
        if (!user || !data) return;

        try {
            const { messages, hasMore } = await db.getHistory(user.room, {
                beforeId: data.beforeId,
                beforeAt: data.beforeAt,
                limit: HISTORY_PAGE
            });
            socket.emit("olderMessages", { room: user.room, messages, hasMore });
        } catch (err) {
            console.error("Older history error:", err.message);
            socket.emit("serverError", "Could not load earlier messages.");
        }
    });

    // ---------- live chat (saved to the database) ----------
    socket.on("chatMessage", async (message) => {
        const user = users.get(socket.id);
        if (!user || typeof message !== "string") return;

        message = message.trim().slice(0, MAX_MESSAGE);
        if (!message) return;

        try {
            const saved = await db.saveMessage({
                username: user.username,
                message,
                room: user.room
            });
            io.to(user.room).emit("chatMessage", saved);
        } catch (err) {
            console.error("Save error:", err.message);
            socket.emit("serverError", "Your message could not be saved. Please try again.");
        }
    });

    // ---------- typing indicator ----------
    socket.on("typing", (isTyping) => {
        const user = users.get(socket.id);
        if (!user) return;
        socket.to(user.room).emit("typing", {
            username: user.username,
            isTyping: Boolean(isTyping)
        });
    });

    // ---------- clear this room's history ----------
    socket.on("clearChat", async () => {
        const user = users.get(socket.id);
        if (!user) return;

        try {
            await db.clearRoom(user.room);
            io.to(user.room).emit("chatCleared", { by: user.username });
        } catch (err) {
            console.error("Clear error:", err.message);
            socket.emit("serverError", "Could not clear the chat history.");
        }
    });

    // ---------- leave chat (back to the join screen) ----------
    socket.on("leaveRoom", () => {
        const user = users.get(socket.id);
        if (!user) return;

        users.delete(socket.id);
        socket.leave(user.room);
        socket.to(user.room).emit("typing", { username: user.username, isTyping: false });
        socket.to(user.room).emit("notification", `${user.username} left the room`);
        broadcastPresence();
    });

    // ---------- disconnect ----------
    socket.on("disconnect", () => {
        const user = users.get(socket.id);

        if (user) {
            users.delete(socket.id);
            io.to(user.room).emit("typing", { username: user.username, isTyping: false });
            io.to(user.room).emit("notification", `${user.username} went offline`);
            broadcastPresence();
        }

        console.log("Disconnected:", socket.id);
    });
});

// ---------- start ----------
const PORT = Number(process.env.PORT) || 3000;

db.init()
    .then(() => {
        server.listen(PORT, () => {
            console.log("Database connected");
            console.log(`Chat running at http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("\nCould not connect to MongoDB:", err.message);
        console.error("1. Copy .env.example to .env and paste your Atlas connection string into MONGODB_URI.");
        console.error("2. In Atlas: Network Access -> add your current IP address (or 0.0.0.0/0 for testing).");
        console.error("3. Check the database user's username/password (URL-encode special characters).\n");
        process.exit(1);
    });

async function shutdown() {
    io.close();
    await db.close().catch(() => {});
    process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
