const mongoose = require("mongoose");

// One document = one chat message.
// Collection name in MongoDB: "messages"
const messageSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, trim: true, maxlength: 30 },
        message:  { type: String, required: true, trim: true, maxlength: 500 },
        room:     { type: String, required: true, enum: ["Class A", "Class B"] },
        createdAt: { type: Date, required: true, default: Date.now }   // date + time
    },
    { versionKey: false }
);

// Fast "this room's messages, newest first" lookups for chat history
messageSchema.index({ room: 1, createdAt: -1, _id: -1 });

module.exports = mongoose.model("Message", messageSchema);
