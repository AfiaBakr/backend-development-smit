const mongoose = require("mongoose");
const Message = require("./models/Message");

async function init() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error("MONGODB_URI is missing. Add your Atlas connection string to the .env file.");
    }

    await mongoose.connect(uri, {
        dbName: process.env.DB_NAME || "chat_app",   // Atlas URIs usually don't include a database name
        serverSelectionTimeoutMS: 10000
    });
    await Message.init(); // make sure the index exists
}

const toClient = (doc) => ({
    id: String(doc._id),
    username: doc.username,
    message: doc.message,
    room: doc.room,
    createdAt: doc.createdAt.toISOString()
});

async function saveMessage({ username, message, room }) {
    const doc = await Message.create({ username, message, room, createdAt: new Date() });
    return toClient(doc);
}

// Up to `limit` messages, oldest first. `room` is optional (omit = all rooms, used by the REST API).
// To page backwards pass the oldest message you already have as { beforeId, beforeAt }.
async function getHistory(room, { beforeId = null, beforeAt = null, limit = 50 } = {}) {
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const filter = {};
    if (room) filter.room = room;

    if (beforeId && beforeAt && mongoose.isValidObjectId(beforeId) && !isNaN(new Date(beforeAt))) {
        const at = new Date(beforeAt);
        filter.$or = [
            { createdAt: { $lt: at } },
            { createdAt: at, _id: { $lt: beforeId } }
        ];
    }

    const docs = await Message.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .limit(safeLimit + 1)
        .lean();

    const hasMore = docs.length > safeLimit;
    const messages = docs.slice(0, safeLimit).reverse().map(toClient); // chronological
    return { messages, hasMore };
}

async function clearRoom(room) {
    const result = await Message.deleteMany({ room });
    return result.deletedCount;
}

async function close() {
    await mongoose.disconnect();
}

module.exports = { init, saveMessage, getHistory, clearRoom, close };
